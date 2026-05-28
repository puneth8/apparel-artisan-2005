const mongoose = require('mongoose');

const ReviewSchema = new mongoose.Schema({
  username: {
    type: String,
    required: true
  },
  rating: {
    type: Number,
    required: true,
    min: 1,
    max: 5
  },
  comment: {
    type: String,
    required: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

const ProductSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please add a product name'],
    trim: true
  },
  title: {
    type: String, // Fallback alias
    trim: true
  },
  description: {
    type: String,
    required: [true, 'Please add a description'],
    trim: true
  },
  price: {
    type: Number,
    required: [true, 'Please add a price'],
    min: [0, 'Price cannot be negative!'],
    validate: {
      validator: function(v) {
        return v >= 0;
      },
      message: 'Price cannot be negative!'
    }
  },
  imageUrl: {
    type: String,
    required: [true, 'Please add a valid image URL'],
    trim: true,
    match: [/^(http|https):\/\//, 'Please use a valid image URL starting with http:// or https://']
  },
  images: {
    type: [String], // Array fallback for slider gallery
    default: []
  },
  category: {
    type: String,
    required: [true, 'Please select a category'],
    trim: true
  },
  stockQuantity: {
    type: Number,
    required: true,
    min: 0,
    default: 0
  },
  countInStock: {
    type: Number,
    required: true,
    min: 0,
    default: 0
  },
  sizes: {
    type: [String],
    default: ['S', 'M', 'L', 'XL']
  },
  colors: {
    type: [String],
    default: ['#000000', '#FFFFFF']
  },
  artist: {
    name: {
      type: String,
      required: [true, "Please add the artist's name"]
    },
    bio: {
      type: String,
      default: ''
    },
    image: {
      type: String,
      default: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=300'
    }
  },
  featured: {
    type: Boolean,
    default: false
  },
  reviews: [ReviewSchema],
  ratingsAverage: {
    type: Number,
    default: 0
  },
  sizesStock: {
    S: { type: Number, default: 10 },
    M: { type: Number, default: 10 },
    L: { type: Number, default: 10 },
    XL: { type: Number, default: 10 },
    'One Size': { type: Number, default: 20 }
  }
}, {
  timestamps: true // Automatically adds createdAt and updatedAt fields
});

// Pre-save validation: align title/name, images/imageUrl, and compute stockQuantity
ProductSchema.pre('save', function (next) {
  if (this.name) {
    this.title = this.name;
  }
  if (this.imageUrl && (!this.images || this.images.length === 0)) {
    this.images = [this.imageUrl];
  }
  
  // Calculate stockQuantity as sum of size stocks
  if (this.sizesStock) {
    const sum = Object.values(this.sizesStock).reduce((acc, val) => acc + (val || 0), 0);
    this.stockQuantity = sum;
    this.countInStock = sum;
  }
  
  next();
});

module.exports = mongoose.model('Product', ProductSchema);
