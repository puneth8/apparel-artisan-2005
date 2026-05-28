const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');

let isMongoConnected = false;

// Standard Mongoose models
const MongoUser = require('../models/User');
const MongoProduct = require('../models/Product');
const MongoOrder = require('../models/Order');
const MongoCartItem = require('../models/CartItem');
const MongoCart = require('../models/Cart');

// Paths for JSON file fallback
const localDbDir = path.join(__dirname, '../data');
const localDbPath = path.join(localDbDir, 'local_db.json');

// Ensure local directory and JSON database exist
function initLocalDb() {
  if (!fs.existsSync(localDbDir)) {
    fs.mkdirSync(localDbDir, { recursive: true });
  }
  if (!fs.existsSync(localDbPath)) {
    const defaultDb = {
      users: [],
      products: [],
      orders: [],
      cartItems: [],
      carts: []
    };
    fs.writeFileSync(localDbPath, JSON.stringify(defaultDb, null, 2), 'utf-8');
  }
}

// Helpers to read/write JSON DB
function readLocalDb() {
  initLocalDb();
  const data = fs.readFileSync(localDbPath, 'utf-8');
  return JSON.parse(data);
}

function writeLocalDb(data) {
  fs.writeFileSync(localDbPath, JSON.stringify(data, null, 2), 'utf-8');
}

// Generate unique 24-character hexadecimal MongoDB-like ID
function generateId() {
  return Array.from({ length: 24 }, () => Math.floor(Math.random() * 16).toString(16)).join('');
}

// Local JSON DB Models (imitate Mongoose APIs)
const LocalUser = {
  findOne: async function (query) {
    const db = readLocalDb();
    const user = db.users.find(u => u.email === query.email || u.username === query.username);
    if (!user) return null;
    
    // Attach matchPassword method to mimic Mongoose schema
    return {
      ...user,
      matchPassword: async function (enteredPassword) {
        return bcrypt.compareSync(enteredPassword, this.password);
      }
    };
  },
  findById: async function (id) {
    const db = readLocalDb();
    const user = db.users.find(u => u._id === id);
    if (!user) return null;
    return user;
  },
  findByIdAndUpdate: async function (id, updateData, options = {}) {
    const db = readLocalDb();
    const index = db.users.findIndex(u => u._id === id);
    if (index === -1) return null;

    db.users[index] = {
      ...db.users[index],
      ...updateData,
      updatedAt: new Date().toISOString()
    };
    // Keep name synced
    const u = db.users[index];
    db.users[index].name = `${u.firstName || ''} ${u.lastName || ''}`.trim();

    writeLocalDb(db);
    return db.users[index];
  },
  create: async function (userData) {
    const db = readLocalDb();
    if (db.users.some(u => u.email === userData.email)) {
      throw new Error('User already exists with this email');
    }
    if (db.users.some(u => u.username === userData.username)) {
      throw new Error('User already exists with this username');
    }
    
    // Hashing password
    const salt = bcrypt.genSaltSync(10);
    const hashedPassword = bcrypt.hashSync(userData.password, salt);

    const firstName = userData.firstName || '';
    const lastName = userData.lastName || '';
    const name = userData.name || `${firstName} ${lastName}`.trim();

    const newUser = {
      _id: generateId(),
      username: userData.username,
      email: userData.email,
      password: hashedPassword,
      firstName,
      lastName,
      name,
      role: userData.role || 'customer',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    db.users.push(newUser);
    writeLocalDb(db);

    return {
      ...newUser,
      matchPassword: async function (enteredPassword) {
        return bcrypt.compareSync(enteredPassword, this.password);
      }
    };
  }
};

const LocalProduct = {
  find: async function (query = {}) {
    const db = readLocalDb();
    let results = [...db.products];

    // Simple filters
    if (query.category) {
      results = results.filter(p => p.category === query.category);
    }
    
    return results;
  },
  findById: async function (id) {
    const db = readLocalDb();
    const product = db.products.find(p => p._id === id);
    if (!product) return null;
    return product;
  },
  findByIdAndUpdate: async function (id, updateData, options = {}) {
    const db = readLocalDb();
    const index = db.products.findIndex(p => p._id === id);
    if (index === -1) return null;

    db.products[index] = {
      ...db.products[index],
      ...updateData,
      updatedAt: new Date().toISOString()
    };

    // Keep name and title aligned
    if (updateData.name) {
      db.products[index].title = updateData.name;
    }
    // Keep stockQuantity aligned
    if (db.products[index].sizesStock) {
      db.products[index].stockQuantity = Object.values(db.products[index].sizesStock).reduce((acc, val) => acc + (val || 0), 0);
    }

    writeLocalDb(db);
    return db.products[index];
  },
  findByIdAndDelete: async function (id) {
    const db = readLocalDb();
    const index = db.products.findIndex(p => p._id === id);
    if (index === -1) return null;

    const [deletedProduct] = db.products.splice(index, 1);
    writeLocalDb(db);
    return deletedProduct;
  },
  create: async function (productData) {
    const db = readLocalDb();
    
    const sizesStock = productData.sizesStock || { S: 10, M: 10, L: 10, XL: 10, 'One Size': 20 };
    const stockQuantity = Object.values(sizesStock).reduce((acc, val) => acc + (val || 0), 0);

    const newProduct = {
      _id: generateId(),
      name: productData.name,
      title: productData.name,
      description: productData.description,
      price: Number(productData.price),
      imageUrl: productData.imageUrl,
      images: productData.images || [productData.imageUrl],
      category: productData.category,
      stockQuantity,
      sizes: productData.sizes || ['S', 'M', 'L', 'XL'],
      colors: productData.colors || ['#000000', '#FFFFFF'],
      artist: {
        name: productData.artist?.name || 'Unknown Artist',
        bio: productData.artist?.bio || '',
        image: productData.artist?.image || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=300'
      },
      featured: productData.featured || false,
      reviews: productData.reviews || [],
      ratingsAverage: Number(productData.ratingsAverage || 0),
      sizesStock,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    db.products.push(newProduct);
    writeLocalDb(db);
    return newProduct;
  }
};

const LocalOrder = {
  find: async function (query = {}) {
    const db = readLocalDb();
    let results = [...db.orders];

    if (query.user) {
      results = results.filter(o => o.user === query.user);
    }
    
    // Sort by Date descending
    results.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    return results;
  },
  findById: async function (id) {
    const db = readLocalDb();
    const order = db.orders.find(o => o._id === id);
    if (!order) return null;
    return order;
  },
  findByIdAndUpdate: async function (id, updateData, options = {}) {
    const db = readLocalDb();
    const index = db.orders.findIndex(o => o._id === id);
    if (index === -1) return null;

    db.orders[index] = {
      ...db.orders[index],
      ...updateData,
      updatedAt: new Date().toISOString()
    };

    writeLocalDb(db);
    return db.orders[index];
  },
  create: async function (orderData) {
    const db = readLocalDb();
    const newOrder = {
      _id: generateId(),
      user: orderData.user,
      orderDate: new Date().toISOString(),
      totalAmount: Number(orderData.totalAmount),
      subtotal: Number(orderData.subtotal),
      shippingPrice: Number(orderData.shippingPrice || 0),
      status: orderData.status || 'Pending',
      shippingAddress: orderData.shippingAddress,
      items: orderData.items.map(item => ({
        product: item.product,
        quantity: Number(item.quantity),
        priceAtPurchase: Number(item.priceAtPurchase),
        title: item.title,
        size: item.size,
        color: item.color,
        image: item.image
      })),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    db.orders.push(newOrder);
    writeLocalDb(db);
    return newOrder;
  }
};

// Mock CartItem for Fallback JSON DB
const LocalCartItem = {
  find: async function (query = {}) {
    const db = readLocalDb();
    let results = [...(db.cartItems || [])];

    if (query.user) {
      results = results.filter(c => c.user === query.user);
    }
    return results;
  },
  findOne: async function (query = {}) {
    const db = readLocalDb();
    const item = (db.cartItems || []).find(
      c => c.user === query.user && 
           c.product === query.product && 
           c.size === query.size && 
           c.color === query.color
    );
    return item || null;
  },
  findByIdAndUpdate: async function (id, updateData, options = {}) {
    const db = readLocalDb();
    const idx = (db.cartItems || []).findIndex(c => c._id === id);
    if (idx === -1) return null;

    db.cartItems[idx] = {
      ...db.cartItems[idx],
      ...updateData,
      updatedAt: new Date().toISOString()
    };
    writeLocalDb(db);
    return db.cartItems[idx];
  },
  findByIdAndDelete: async function (id) {
    const db = readLocalDb();
    const idx = (db.cartItems || []).findIndex(c => c._id === id);
    if (idx === -1) return null;

    const [deleted] = db.cartItems.splice(idx, 1);
    writeLocalDb(db);
    return deleted;
  },
  deleteMany: async function (query = {}) {
    const db = readLocalDb();
    if (query.user) {
      db.cartItems = (db.cartItems || []).filter(c => c.user !== query.user);
      writeLocalDb(db);
    }
    return { deletedCount: db.cartItems ? db.cartItems.length : 0 };
  },
  create: async function (cartData) {
    const db = readLocalDb();
    if (!db.cartItems) db.cartItems = [];

    // Compound unique variation check
    const existing = db.cartItems.find(
      c => c.user === cartData.user && 
           c.product === cartData.product && 
           c.size === cartData.size && 
           c.color === cartData.color
    );
    if (existing) {
      throw new Error('Cart Item already exists for this variation');
    }

    const newItem = {
      _id: generateId(),
      user: cartData.user,
      product: cartData.product,
      quantity: Number(cartData.quantity || 1),
      size: cartData.size,
      color: cartData.color,
      addedAt: new Date().toISOString(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    db.cartItems.push(newItem);
    writeLocalDb(db);
    return newItem;
  }
};

function createMockCartInstance(cartData) {
  if (!cartData) return null;
  return {
    ...cartData,
    save: async function () {
      const db = readLocalDb();
      if (!db.carts) db.carts = [];
      const idx = db.carts.findIndex(c => c._id === this._id);
      
      const savedCart = {
        _id: this._id,
        user: this.user,
        items: this.items || [],
        createdAt: this.createdAt,
        updatedAt: new Date().toISOString()
      };
      
      if (idx !== -1) {
        db.carts[idx] = savedCart;
      } else {
        db.carts.push(savedCart);
      }
      
      writeLocalDb(db);
      return createMockCartInstance(savedCart);
    },
    populate: async function (path, select) {
      const db = readLocalDb();
      this.items = await Promise.all((this.items || []).map(async (item) => {
        const product = db.products.find(p => p._id === String(item.product));
        return {
          ...item,
          product: product ? {
            _id: product._id,
            name: product.name,
            title: product.title,
            price: product.price,
            imageUrl: product.imageUrl,
            images: product.images
          } : null
        };
      }));
      return this;
    }
  };
}

const LocalCart = {
  findOne: async function (query = {}) {
    const db = readLocalDb();
    if (!db.carts) db.carts = [];
    
    const cart = db.carts.find(c => String(c.user) === String(query.user));
    if (!cart) return null;
    
    return createMockCartInstance(cart);
  },
  create: async function (cartData) {
    const db = readLocalDb();
    if (!db.carts) db.carts = [];
    
    const newCart = {
      _id: generateId(),
      user: String(cartData.user),
      items: cartData.items || [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    db.carts.push(newCart);
    writeLocalDb(db);
    return createMockCartInstance(newCart);
  }
};

const connectDB = async () => {
  try {
    const mongoUri = process.env.MONGO_URI || 'mongodb://localhost:27017/apparel_artisan';
    mongoose.set('strictQuery', false);
    
    // Attempt Mongoose connection with a 2-second timeout to avoid locking up on startup
    const conn = await mongoose.connect(mongoUri, {
      serverSelectionTimeoutMS: 2000
    });
    
    console.log(`\x1b[32m✔ MongoDB Connected: ${conn.connection.host}\x1b[0m`);
    isMongoConnected = true;
  } catch (err) {
    console.log('\x1b[33m⚠ MongoDB is not running or not configured. Using local JSON database storage fallback!\x1b[0m');
    isMongoConnected = false;
    initLocalDb();
  }
};

// Exporting dynamic database proxy
module.exports = {
  connectDB,
  get isMongo() { return isMongoConnected; },
  get User() { return isMongoConnected ? MongoUser : LocalUser; },
  get Product() { return isMongoConnected ? MongoProduct : LocalProduct; },
  get Order() { return isMongoConnected ? MongoOrder : LocalOrder; },
  get CartItem() { return isMongoConnected ? MongoCartItem : LocalCartItem; },
  get Cart() { return isMongoConnected ? MongoCart : LocalCart; }
};
