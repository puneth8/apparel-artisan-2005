const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });
const db = require('../config/db');

const initialProducts = [
  {
    name: 'Neon Cyber Synth Tee',
    description: 'A heavyweight, premium cotton tee featuring a custom, vibrant retro-synth graphic. Screen-printed in-house using premium eco-solvent inks for maximum longevity. The artwork captures the vibrant, neon-lit grid aesthetics of digital cyberspace.',
    price: 29.99,
    category: 't-shirt',
    imageUrl: 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=600&auto=format&fit=crop&q=80',
    images: [
      'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?w=600&auto=format&fit=crop&q=80'
    ],
    sizes: ['S', 'M', 'L', 'XL'],
    colors: ['#0f051d', '#fe019a', '#00f0ff'],
    artist: {
      name: 'Dexter Vance',
      bio: 'Dexter is a digital graphic artist specializing in high-contrast cyberpunk grids, retrowave illustration, and neon retrofuturism.',
      image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300&auto=format&fit=crop&q=80'
    },
    featured: true,
    sizesStock: { S: 8, M: 0, L: 12, XL: 3 }, // M is out of stock for testing!
    ratingsAverage: 4.5,
    reviews: [
      {
        username: 'AestheticGuru',
        rating: 5,
        comment: 'Hands down my favorite tee! The screen printing ink is super high quality and does not fade in the wash.',
        createdAt: new Date('2026-05-10T12:00:00Z')
      },
      {
        username: 'SynthFan99',
        rating: 4,
        comment: 'Awesome retro grid graphic. Fabric is nice and heavyweight, fits slightly oversized.',
        createdAt: new Date('2026-05-15T15:30:00Z')
      }
    ]
  },
  {
    name: 'Retro Future Wave Tee',
    description: 'Crafted from ultra-soft combed ringspun cotton, this graphic tee showcases a nostalgic sunset grid created by independent illustrator Luna Shade. Features structured shoulders and a classic crewneck fit.',
    price: 27.50,
    category: 't-shirt',
    imageUrl: 'https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?w=600&auto=format&fit=crop&q=80',
    images: [
      'https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1562157873-818bc0726f68?w=600&auto=format&fit=crop&q=80'
    ],
    sizes: ['S', 'M', 'L', 'XL'],
    colors: ['#000000', '#f5b041', '#a569bd'],
    artist: {
      name: 'Luna Shade',
      bio: 'Luna Shade brings low-poly dreamscapes and synthwave aesthetics to life through digital collage and apparel designs.',
      image: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=300&auto=format&fit=crop&q=80'
    },
    featured: false,
    sizesStock: { S: 10, M: 15, L: 5, XL: 8 },
    ratingsAverage: 5,
    reviews: [
      {
        username: 'ArtLover',
        rating: 5,
        comment: 'Stunning print. The colors are even more vibrant in person!',
        createdAt: new Date('2026-05-20T09:15:00Z')
      }
    ]
  },
  {
    name: 'Astral Horizon Hoodie',
    description: 'Constructed from heavy 400gsm French Terry cotton, this premium pullover hoodie features a double-layered hood and drop-shoulder design. The chest exhibits an embroidered stellar cosmic eye piece by Nova Stardust.',
    price: 59.99,
    category: 'hoodie',
    imageUrl: 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=600&auto=format&fit=crop&q=80',
    images: [
      'https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1543163521-1bf539c55dd2?w=600&auto=format&fit=crop&q=80'
    ],
    sizes: ['M', 'L', 'XL'],
    colors: ['#120924', '#0d0d0d', '#2c3e50'],
    artist: {
      name: 'Nova Stardust',
      bio: 'Nova is a psychedelic digital painter who is inspired by deep space nebulas, astronomy, and surrealism.',
      image: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=300&auto=format&fit=crop&q=80'
    },
    featured: true,
    sizesStock: { M: 5, L: 8, XL: 4 },
    ratingsAverage: 4.67,
    reviews: [
      {
        username: 'CosmicExplorer',
        rating: 5,
        comment: 'Unbelievably soft material. The embroidery on the chest is thick, detailed, and feels highly premium.',
        createdAt: new Date('2026-05-12T10:45:00Z')
      },
      {
        username: 'ComfyWanderer',
        rating: 5,
        comment: 'French Terry weight is perfect. Perfect drop shoulders. Worth every penny.',
        createdAt: new Date('2026-05-18T18:22:00Z')
      },
      {
        username: 'SizeCritic',
        rating: 4,
        comment: 'Runs slightly large, but super cozy. Grabbed an L and it fits great.',
        createdAt: new Date('2026-05-24T14:10:00Z')
      }
    ]
  },
  {
    name: 'Cyberpunk Grid Hoodie',
    description: 'A futuristic techwear-inspired hoodie with ribbed side panels, deep hand-warmer pockets, and a dynamic holographic neon wireframe back print by Dexter Vance. Comfortable, durable, and highly breathable.',
    price: 64.90,
    category: 'hoodie',
    imageUrl: 'https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?w=600&auto=format&fit=crop&q=80',
    images: [
      'https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1512436991641-6745cdb1723f?w=600&auto=format&fit=crop&q=80'
    ],
    sizes: ['S', 'M', 'L', 'XL'],
    colors: ['#000000', '#1abc9c'],
    artist: {
      name: 'Dexter Vance',
      bio: 'Dexter is a digital graphic artist specializing in high-contrast cyberpunk grids, retrowave illustration, and neon retrofuturism.',
      image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300&auto=format&fit=crop&q=80'
    },
    featured: false,
    sizesStock: { S: 6, M: 4, L: 10, XL: 1 }
  },
  {
    name: 'Metropolis Dad Hat',
    description: 'A 6-panel unconstructed cotton twill cap featuring brass buckle adjustments and custom embroidered minimalist structural patterns by street artist Koji K. Includes a curved visor and ventilating metal eyelets.',
    price: 22.00,
    category: 'hat',
    imageUrl: 'https://images.unsplash.com/photo-1588850561407-ed78c282e89b?w=600&auto=format&fit=crop&q=80',
    images: [
      'https://images.unsplash.com/photo-1588850561407-ed78c282e89b?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1534215754734-18e55d13ce35?w=600&auto=format&fit=crop&q=80'
    ],
    sizes: ['One Size'],
    colors: ['#2c3e50', '#1abc9c', '#95a5a6'],
    artist: {
      name: 'Koji K.',
      bio: 'Koji is a Tokyo-raised street muralist famous for translating urban geometry and architecture into wearable graphic products.',
      image: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=300&auto=format&fit=crop&q=80'
    },
    featured: false,
    sizesStock: { 'One Size': 15 }
  },
  {
    name: 'Solar Eclipse Beanie',
    description: 'A dual-layer, tight-knit acrylic beanie that is both highly stretchable and exceptionally warm. Showcases an organic eclipse symbol patch created by Luna Shade stitched onto the front fold.',
    price: 18.99,
    category: 'hat',
    imageUrl: 'https://images.unsplash.com/photo-1576871337632-b9aef4c17ab9?w=600&auto=format&fit=crop&q=80',
    images: [
      'https://images.unsplash.com/photo-1576871337632-b9aef4c17ab9?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1608256246200-53e635b5b65f?w=600&auto=format&fit=crop&q=80'
    ],
    sizes: ['One Size'],
    colors: ['#0d0d0d', '#7f8c8d'],
    artist: {
      name: 'Luna Shade',
      bio: 'Luna Shade brings low-poly dreamscapes and synthwave aesthetics to life through digital collage and apparel designs.',
      image: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=300&auto=format&fit=crop&q=80'
    },
    featured: true,
    sizesStock: { 'One Size': 22 },
    ratingsAverage: 4,
    reviews: [
      {
        username: 'WarmTraveler',
        rating: 4,
        comment: 'Incredibly warm and snug. The eclipse patch looks really neat and unique.',
        createdAt: new Date('2026-05-22T11:55:00Z')
      }
    ]
  }
];

const seedData = async () => {
  try {
    await db.connectDB();

    console.log('Seeding process started...');

    if (db.isMongo) {
      // Clear Mongo Collections
      const collections = Object.values(db.Product.db.collections);
      for (const collection of collections) {
        await collection.deleteMany({});
      }
      console.log('Mongo database collections cleared.');
    } else {
      // Clear local JSON DB lists
      const fs = require('fs');
      const localDbPath = path.join(__dirname, '../data/local_db.json');
      const localData = {
        users: [],
        products: [],
        orders: [],
        cartItems: []
      };
      fs.writeFileSync(localDbPath, JSON.stringify(localData, null, 2), 'utf-8');
      console.log('Local JSON file database lists cleared.');
    }

    // Seed default Users
    console.log('Seeding user profiles...');
    const adminUser = await db.User.create({
      username: 'admin_artisan',
      firstName: 'Admin',
      lastName: 'Artisan',
      email: 'admin@apparelartisan.com',
      password: 'admin123',
      role: 'admin'
    });
    console.log(`- Created Admin account: ${adminUser.email}`);

    const customerUser = await db.User.create({
      username: 'jane_doe',
      firstName: 'Jane',
      lastName: 'Doe',
      email: 'customer@apparelartisan.com',
      password: 'customer123',
      role: 'customer'
    });
    console.log(`- Created Customer account: ${customerUser.email}`);

    // Seed Products
    console.log('Seeding products catalog...');
    for (const prod of initialProducts) {
      const created = await db.Product.create(prod);
      console.log(`- Added Product: ${created.name} by ${created.artist.name}`);
    }

    console.log('\x1b[32m✔ Seeding successfully completed with aligned curriculum fields!\x1b[0m');
    process.exit(0);
  } catch (error) {
    console.error('\x1b[31m❌ Seeding failed with error:\x1b[0m', error);
    process.exit(1);
  }
};

seedData();
