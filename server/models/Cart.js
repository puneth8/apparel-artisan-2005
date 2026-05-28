const mongoose = require('mongoose');

const cartItemSchema = new mongoose.Schema({
  product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product', // Reference to the Product model
    required: true,
  },
  name: { // Denormalized for easier access, should match product name
    type: String,
    required: true,
  },
  qty: {
    type: Number,
    required: true,
    min: 1,
    default: 1,
  },
  price: { // Denormalized for easier access, should match product price at time of addition
    type: Number,
    required: true,
  },
  image: { // Denormalized for easier access
    type: String,
    required: false,
  },
  size: {
    type: String,
    default: 'One Size'
  },
  color: {
    type: String,
    default: '#000000'
  }
});

// Cart schema for the user's cart
const cartSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User', // Reference to the User model
    required: true,
    unique: true, // Each user has only one cart
    index: true, // Add an index for quicker lookups
  },
  items: [cartItemSchema], // Array of cart items
  createdAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
});

// Update 'updatedAt' field whenever the cart is updated
cartSchema.pre('save', function(next) {
  if (this.isModified('items')) {
    this.updatedAt = Date.now(); // Update 'updatedAt' when cart items change
  }
  next();
});

// Create Cart model
const Cart = mongoose.model('Cart', cartSchema);

module.exports = Cart;
