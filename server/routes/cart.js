const express = require('express');
const router = express.Router();
const db = require('../config/db');
const { protect } = require('../middleware/auth');

// @desc    Get current user's shopping cart
// @route   GET /api/cart
// @access  Private
router.get('/', protect, async (req, res) => {
  try {
    let cartItems = await db.CartItem.find({ user: req.user._id });

    if (db.isMongo) {
      // populate Product details natively in MongoDB Mongoose
      cartItems = await db.CartItem.find({ user: req.user._id }).populate('product');
    } else {
      // Manually map product details for fallback Local JSON database consistency
      cartItems = await Promise.all(
        cartItems.map(async (item) => {
          const product = await db.Product.findById(item.product);
          return {
            ...item,
            product
          };
        })
      );
    }

    res.json({ success: true, count: cartItems.length, cart: cartItems });
  } catch (error) {
    console.error('Fetch cart error:', error.message);
    res.status(500).json({ success: false, message: 'Server error: ' + error.message });
  }
});

// @desc    Add item to cart or increment variation quantity
// @route   POST /api/cart
// @access  Private
router.post('/', protect, async (req, res) => {
  try {
    const { productId, quantity, size, color } = req.body;

    if (!productId || !size || !color) {
      return res.status(400).json({ success: false, message: 'Please provide productId, size, and color.' });
    }

    const qty = Number(quantity || 1);

    // Verify product exists in catalog
    const product = await db.Product.findById(productId);
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    // Verify stock availability size-by-size
    const stockMap = product.sizesStock || { S: 10, M: 10, L: 10, XL: 10, 'One Size': 20 };
    const currentStock = stockMap[size] !== undefined ? stockMap[size] : 10;
    if (currentStock < qty) {
      return res.status(400).json({ success: false, message: `Insufficient inventory for size ${size}. Only ${currentStock} left.` });
    }

    // Check if exact same item variation is already in user's cart
    let existingItem = await db.CartItem.findOne({
      user: req.user._id,
      product: productId,
      size,
      color
    });

    let cartItem;

    if (existingItem) {
      // Variation exists - Increment quantity
      const newQty = existingItem.quantity + qty;
      
      // Stock check on incremented quantity
      if (currentStock < newQty) {
        return res.status(400).json({ success: false, message: `Cannot add more. Insufficient inventory for size ${size}.` });
      }

      cartItem = await db.CartItem.findByIdAndUpdate(
        existingItem._id,
        { quantity: newQty },
        { new: true }
      );
    } else {
      // Variation does not exist - create a new CartItem document
      cartItem = await db.CartItem.create({
        user: req.user._id,
        product: productId,
        quantity: qty,
        size,
        color
      });
    }

    res.status(201).json({ success: true, message: 'Item added to cart successfully', cartItem });
  } catch (error) {
    console.error('Add to cart error:', error.message);
    res.status(500).json({ success: false, message: 'Failed to add item to cart: ' + error.message });
  }
});

// @desc    Update quantity of a specific item in the cart
// @route   PUT /api/cart/:itemId
// @access  Private
router.put('/:itemId', protect, async (req, res) => {
  try {
    const { quantity } = req.body;
    const qty = Number(quantity);

    if (qty <= 0) {
      // Remove item if quantity drops to 0 or below
      await db.CartItem.findByIdAndDelete(req.params.itemId);
      return res.json({ success: true, message: 'Item removed from cart due to 0 quantity' });
    }

    const item = await db.CartItem.findOne({ _id: req.params.itemId });
    if (!item) {
      return res.status(404).json({ success: false, message: 'Cart item not found' });
    }

    // Verify stock availability in catalog for this size
    const product = await db.Product.findById(item.product);
    const stockMap = product.sizesStock || { S: 10, M: 10, L: 10, XL: 10, 'One Size': 20 };
    const currentStock = stockMap[item.size] !== undefined ? stockMap[item.size] : 10;
    
    if (currentStock < qty) {
      return res.status(400).json({ success: false, message: `Insufficient inventory for size ${item.size}. Only ${currentStock} left.` });
    }

    const updatedItem = await db.CartItem.findByIdAndUpdate(
      req.params.itemId,
      { quantity: qty },
      { new: true }
    );

    res.json({ success: true, message: 'Cart item quantity updated', cartItem: updatedItem });
  } catch (error) {
    console.error('Update cart item error:', error.message);
    res.status(500).json({ success: false, message: 'Server error: ' + error.message });
  }
});

// @desc    Remove an item from the cart
// @route   DELETE /api/cart/:itemId
// @access  Private
router.delete('/:itemId', protect, async (req, res) => {
  try {
    const deleted = await db.CartItem.findByIdAndDelete(req.params.itemId);
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Cart item not found' });
    }
    res.json({ success: true, message: 'Item removed from cart successfully' });
  } catch (error) {
    console.error('Delete cart item error:', error.message);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// @desc    Clear entire shopping cart for current user
// @route   DELETE /api/cart
// @access  Private
router.delete('/', protect, async (req, res) => {
  try {
    await db.CartItem.deleteMany({ user: req.user._id });
    res.json({ success: true, message: 'Shopping cart cleared successfully' });
  } catch (error) {
    console.error('Clear cart error:', error.message);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

module.exports = router;
