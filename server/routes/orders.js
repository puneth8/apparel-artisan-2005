const express = require('express');
const router = express.Router();
const db = require('../config/db');
const { protect, authorize } = require('../middleware/auth');

// @desc    Create a new order from the user's database cart collection
// @route   POST /api/orders
// @access  Private
router.post('/', protect, async (req, res) => {
  try {
    const { shippingAddress } = req.body;

    if (!shippingAddress || !shippingAddress.street || !shippingAddress.city || !shippingAddress.state || !shippingAddress.zipCode || !shippingAddress.country) {
      return res.status(400).json({ success: false, message: 'Please provide a complete shipping address (street, city, state, zipCode, country)' });
    }

    // Retrieve active items directly from the database Cart collection
    const cartItems = await db.CartItem.find({ user: req.user._id });
    if (!cartItems || cartItems.length === 0) {
      return res.status(400).json({ success: false, message: 'Your shopping cart is empty.' });
    }

    let subtotal = 0;
    const verifiedItems = [];

    // 1. First Pass: Validate inventory stock map size-by-size
    for (const cartItem of cartItems) {
      const product = await db.Product.findById(cartItem.product);
      if (!product) {
        return res.status(404).json({ success: false, message: `Catalog item no longer available.` });
      }

      const selectedSize = cartItem.size;
      const stockMap = product.sizesStock || { S: 10, M: 10, L: 10, XL: 10, 'One Size': 20 };
      const currentStock = stockMap[selectedSize] !== undefined ? stockMap[selectedSize] : 10;

      if (currentStock < cartItem.quantity) {
        return res.status(400).json({
          success: false,
          message: `Insufficient inventory for ${product.name} (Size: ${selectedSize}). Only ${currentStock} left in stock.`
        });
      }
    }

    // 2. Second Pass: Subtract balances, compile order pricing
    for (const cartItem of cartItems) {
      const product = await db.Product.findById(cartItem.product);
      
      const itemCost = product.price * cartItem.quantity;
      subtotal += itemCost;

      verifiedItems.push({
        product: product._id,
        quantity: cartItem.quantity,
        priceAtPurchase: product.price,
        // Visual mappings fallbacks for catalog cards
        title: product.name,
        size: cartItem.size,
        color: cartItem.color,
        image: product.imageUrl
      });

      // Update size-by-size stock count
      const selectedSize = cartItem.size;
      const stockMap = product.sizesStock || { S: 10, M: 10, L: 10, XL: 10, 'One Size': 20 };
      const updatedStock = { ...stockMap };
      updatedStock[selectedSize] = Math.max(0, updatedStock[selectedSize] - cartItem.quantity);

      await db.Product.findByIdAndUpdate(product._id, { sizesStock: updatedStock });
    }

    // Calculate dynamic shipping cost
    const shippingPrice = subtotal > 100 ? 0 : 7.99; // Free shipping over $100
    const totalAmount = parseFloat((subtotal + shippingPrice).toFixed(2));

    // Create Order document
    const order = await db.Order.create({
      user: req.user._id,
      items: verifiedItems,
      subtotal: parseFloat(subtotal.toFixed(2)),
      shippingPrice,
      totalAmount,
      shippingAddress: {
        street: shippingAddress.street,
        city: shippingAddress.city,
        state: shippingAddress.state,
        zipCode: shippingAddress.zipCode,
        country: shippingAddress.country
      },
      status: 'Pending' // Initial curriculum state enum
    });

    // 3. Clear customer's database CartItems collection
    await db.CartItem.deleteMany({ user: req.user._id });

    // Populate order properties for frontend receipt view
    const orderObj = db.isMongo && typeof order.toObject === 'function' ? order.toObject() : order;
    const orderData = {
      ...orderObj,
      total: orderObj.totalAmount
    };

    res.status(201).json({ success: true, order: orderData });
  } catch (error) {
    console.error('Create order error:', error.message);
    res.status(500).json({ success: false, message: 'Failed to place order: ' + error.message });
  }
});

// @desc    Get logged in user orders
// @route   GET /api/orders/myorders
// @access  Private
router.get('/myorders', protect, async (req, res) => {
  try {
    const orders = await db.Order.find({ user: req.user._id });
    
    // Support mapping totalAmount to total for backward compatibility on UI
    const mappedOrders = orders.map(o => {
      const oObj = db.isMongo && typeof o.toObject === 'function' ? o.toObject() : o;
      return {
        ...oObj,
        total: oObj.totalAmount
      };
    });

    res.json({ success: true, count: mappedOrders.length, orders: mappedOrders });
  } catch (error) {
    console.error('Get my orders error:', error.message);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// @desc    Get all orders across platform
// @route   GET /api/orders/all
// @access  Private/Admin
router.get('/all', protect, authorize('admin'), async (req, res) => {
  try {
    const orders = await db.Order.find({});
    
    if (!db.isMongo) {
      orders.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    }

    const mappedOrders = orders.map(o => {
      const oObj = db.isMongo && typeof o.toObject === 'function' ? o.toObject() : o;
      return {
        ...oObj,
        total: oObj.totalAmount
      };
    });
    
    res.json({ success: true, count: mappedOrders.length, orders: mappedOrders });
  } catch (error) {
    console.error('Get all orders error:', error.message);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// @desc    Update order status
// @route   PUT /api/orders/:id/status
// @access  Private/Admin
router.put('/:id/status', protect, authorize('admin'), async (req, res) => {
  try {
    const { status } = req.body;
    const validStatuses = ['Pending', 'Processing', 'Shipped', 'Out for Delivery', 'Delivered', 'Cancelled'];

    if (!validStatuses.includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status value.' });
    }

    const order = await db.Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found.' });
    }

    const updated = await db.Order.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );

    const oObj = db.isMongo && typeof updated.toObject === 'function' ? updated.toObject() : updated;
    const resultOrder = {
      ...oObj,
      total: oObj.totalAmount
    };

    res.json({ success: true, order: resultOrder });
  } catch (error) {
    console.error('Update order status error:', error.message);
    res.status(500).json({ success: false, message: 'Server error: ' + error.message });
  }
});

module.exports = router;
