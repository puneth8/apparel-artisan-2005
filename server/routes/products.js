const express = require('express');
const router = express.Router();
const db = require('../config/db');
const { protect, authorize } = require('../middleware/auth');

// @desc    Get all products (with search, category filter, sorting)
// @route   GET /api/products
// @access  Public
router.get('/', async (req, res) => {
  try {
    const query = {};

    if (req.query.category) {
      query.category = req.query.category;
    }

    // Handle Mongoose text query if MongoDB is active
    if (db.isMongo && req.query.search) {
      const searchRegex = new RegExp(req.query.search, 'i');
      query.$or = [
        { title: searchRegex },
        { description: searchRegex },
        { 'artist.name': searchRegex }
      ];
    }

    let products = await db.Product.find(query);

    // Manual client search filter for Local JSON DB fallback
    if (!db.isMongo && req.query.search) {
      const searchLower = req.query.search.toLowerCase();
      products = products.filter(p => 
        p.title.toLowerCase().includes(searchLower) ||
        p.description.toLowerCase().includes(searchLower) ||
        p.artist.name.toLowerCase().includes(searchLower)
      );
    }

    // Apply Sorting (Identical behavior for both database modes)
    if (req.query.sortBy) {
      if (req.query.sortBy === 'price-asc') {
        products.sort((a, b) => a.price - b.price);
      } else if (req.query.sortBy === 'price-desc') {
        products.sort((a, b) => b.price - a.price);
      } else if (req.query.sortBy === 'newest') {
        products.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      }
    }

    res.json({ success: true, count: products.length, products });
  } catch (error) {
    console.error('Fetch products error:', error.message);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// @desc    Get all products by a specific artist
// @route   GET /api/products/artist/:name
// @access  Public
router.get('/artist/:name', async (req, res) => {
  try {
    const artistName = decodeURIComponent(req.params.name);
    const query = {};
    
    if (db.isMongo) {
      query['artist.name'] = artistName;
    }

    let products = await db.Product.find(query);

    if (!db.isMongo) {
      // Local fallback filtration
      products = products.filter(p => p.artist.name.toLowerCase() === artistName.toLowerCase());
    }

    res.json({ success: true, count: products.length, products });
  } catch (error) {
    console.error('Fetch products by artist error:', error.message);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// @desc    Get single product details
// @route   GET /api/products/:id
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const product = await db.Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }
    res.json({ success: true, product });
  } catch (error) {
    console.error('Fetch product error:', error.message);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// @desc    Create a product review
// @route   POST /api/products/:id/reviews
// @access  Private
router.post('/:id/reviews', protect, async (req, res) => {
  try {
    const { rating, comment } = req.body;

    if (!rating || !comment) {
      return res.status(400).json({ success: false, message: 'Please provide a rating star (1-5) and comment.' });
    }

    const product = await db.Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    const newReview = {
      username: req.user.name,
      rating: Number(rating),
      comment,
      createdAt: new Date()
    };

    // Calculate rating averages
    let updatedReviews = [...(product.reviews || [])];
    updatedReviews.push(newReview);

    const ratingsAverage = Number(
      (updatedReviews.reduce((acc, r) => acc + r.rating, 0) / updatedReviews.length).toFixed(2)
    );

    // Save using findByIdAndUpdate to support both Mongoose & Fallback JSON databases
    const updatedProduct = await db.Product.findByIdAndUpdate(
      req.params.id,
      { reviews: updatedReviews, ratingsAverage },
      { new: true }
    );

    res.status(201).json({
      success: true,
      message: 'Review submitted successfully',
      reviews: updatedProduct.reviews,
      ratingsAverage: updatedProduct.ratingsAverage
    });
  } catch (error) {
    console.error('Create product review error:', error.message);
    res.status(500).json({ success: false, message: 'Server error: ' + error.message });
  }
});

// @desc    Create a product
// @route   POST /api/products
// @access  Private/Admin
router.post('/', protect, authorize('admin'), async (req, res) => {
  try {
    const { title, description, price, category, sizes, colors, artist, images, featured } = req.body;

    if (!title || !description || !price || !category || !images || images.length === 0) {
      return res.status(400).json({ success: false, message: 'Please provide all required fields' });
    }

    const product = await db.Product.create({
      title,
      description,
      price,
      category,
      sizes,
      colors,
      artist,
      images,
      featured,
      sizesStock: { S: 10, M: 10, L: 10, XL: 10, 'One Size': 20 } // default inventory
    });

    res.status(201).json({ success: true, product });
  } catch (error) {
    console.error('Create product error:', error.message);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// @desc    Update a product
// @route   PUT /api/products/:id
// @access  Private/Admin
router.put('/:id', protect, authorize('admin'), async (req, res) => {
  try {
    const product = await db.Product.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });

    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    res.json({ success: true, product });
  } catch (error) {
    console.error('Update product error:', error.message);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// @desc    Delete a product
// @route   DELETE /api/products/:id
// @access  Private/Admin
router.delete('/:id', protect, authorize('admin'), async (req, res) => {
  try {
    const product = await db.Product.findByIdAndDelete(req.params.id);

    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    res.json({ success: true, data: {}, message: 'Product deleted successfully' });
  } catch (error) {
    console.error('Delete product error:', error.message);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

module.exports = router;
