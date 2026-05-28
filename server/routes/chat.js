const express = require('express');
const router = express.Router();

// ─── Smart Rule-Based AI Response Engine ────────────────────────────────────
const STORE_KNOWLEDGE = {
  greetings: {
    patterns: ['hello', 'hi', 'hey', 'greetings', 'good morning', 'good evening', 'good afternoon', 'howdy', 'sup'],
    responses: [
      "Hey there! 👋 Welcome to **Apparel Artisan** — where art meets fashion! I'm Aria, your style assistant. I can help you find the perfect outfit, track orders, or answer any questions. What can I do for you today?",
      "Hello! ✨ So glad you're here! I'm Aria, your personal shopping guide at Apparel Artisan. Whether you're hunting for a statement tee or need sizing advice, I'm all yours!",
      "Hi! 🎨 Welcome! I'm Aria — Apparel Artisan's AI assistant. Ready to help you discover some amazing artist-designed fashion. What brings you here today?"
    ]
  },
  products: {
    patterns: ['product', 'item', 'clothing', 'apparel', 'collection', 'catalog', 'browse', 'show me', 'what do you sell', 'tshirt', 't-shirt', 'hoodie', 'jacket', 'wear', 'fashion'],
    responses: [
      "We carry an exclusive collection of **artist-designed apparel** including:\n\n🎨 **T-Shirts** — Premium cotton with original artwork\n🧥 **Hoodies** — Oversized & slim fit styles\n🧣 **Accessories** — Hats, bags, and more\n\nEvery piece is unique, created by our featured artists. Browse the full catalog on our home page!",
      "Our catalog features hand-curated pieces from top artists like **Dexter Vance**, **Luna Shade**, and **Nova Stardust**! Each design tells a story. Check out our Catalog page to see all available pieces!",
      "We specialize in **limited-edition artist collaborations** — so every item is truly one of a kind. Head to our catalog to see what's currently available! 🌟"
    ]
  },
  artists: {
    patterns: ['artist', 'creator', 'designer', 'dexter', 'luna', 'nova', 'koji', 'who made', 'collaboration'],
    responses: [
      "Our amazing artists include:\n\n🎭 **Dexter Vance** — Dark surrealism & urban grunge\n🌙 **Luna Shade** — Ethereal minimalism & celestial themes\n⭐ **Nova Stardust** — Vibrant pop-art with cosmic flair\n🎌 **Koji K.** — Japanese-inspired street art\n\nClick any artist's name to explore their full collection!",
      "Apparel Artisan works with some incredible independent artists! Each one has their own unique style and story. Visit an artist's profile page to learn more about them and shop their exclusive pieces.",
      "We're proud to support independent artists! 🎨 Our featured creators — **Dexter Vance**, **Luna Shade**, **Nova Stardust**, and **Koji K.** — all design limited-run pieces you won't find anywhere else."
    ]
  },
  shipping: {
    patterns: ['shipping', 'delivery', 'ship', 'deliver', 'when will', 'how long', 'dispatch', 'arrive', 'arrival'],
    responses: [
      "Here's our shipping info:\n\n🚚 **Standard Delivery** — 5-7 business days\n⚡ **Express Delivery** — 2-3 business days\n🌍 **International** — 10-14 business days\n\nAll orders are dispatched within 1-2 days of placement. You'll get a tracking link via email!",
      "We ship across India and internationally! Standard delivery takes **5-7 business days**, and express options are available at checkout. Track your order in real-time from your Profile page!",
      "Your order will be carefully packaged and dispatched within **1-2 business days**. Standard shipping takes 5-7 days. Need it sooner? Choose Express at checkout! 📦"
    ]
  },
  returns: {
    patterns: ['return', 'refund', 'exchange', 'cancel', 'wrong size', 'defective', 'damaged', 'money back'],
    responses: [
      "We have a **hassle-free return policy**:\n\n✅ **30-day returns** on unworn items\n✅ Free return shipping on defective items\n✅ Exchange for a different size\n✅ Full refund within 7 business days\n\nJust contact us at support@apparelartisan.in to initiate a return!",
      "Not happy with your order? No worries! We accept returns within **30 days** of delivery for unworn, unwashed items with tags intact. Reach out to our support team and we'll sort it out quickly!",
      "Our return process is simple — contact us within 30 days, send the item back, and we'll process your refund or exchange within 7 business days. Customer satisfaction is our priority! 💜"
    ]
  },
  sizing: {
    patterns: ['size', 'sizing', 'fit', 'measurement', 'small', 'medium', 'large', 'xl', 'xxl', 'chart', 'how to measure'],
    responses: [
      "Our general size guide:\n\n| Size | Chest | Length |\n|------|-------|--------|\n| S | 36-38\" | 27\" |\n| M | 39-41\" | 28\" |\n| L | 42-44\" | 29\" |\n| XL | 45-47\" | 30\" |\n| XXL | 48-50\" | 31\" |\n\nFor the best fit, check the specific size chart on each product page!",
      "Sizing can vary by style, so always check the **product-specific size chart** on each item's page. Generally, we recommend sizing up if you prefer an oversized look. Still unsure? Our support team can help!",
      "We offer **XS through 3XL** on most items! Each product page has a detailed size chart. When in doubt, go a size up — most of our designs look great with a relaxed fit! 😊"
    ]
  },
  payment: {
    patterns: ['payment', 'pay', 'checkout', 'visa', 'mastercard', 'upi', 'rupay', 'card', 'cod', 'cash', 'price'],
    responses: [
      "We accept a variety of payment methods:\n\n💳 **Credit/Debit Cards** — Visa, Mastercard, RuPay\n📱 **UPI** — PhonePe, Google Pay, Paytm\n🏦 **Net Banking** — All major banks\n💰 **Cash on Delivery** — Available in select areas\n\nAll payments are 100% secure and encrypted!",
      "Checkout is quick and easy! We support **Visa, Mastercard, RuPay, UPI, Net Banking**, and Cash on Delivery in eligible locations. All transactions are SSL encrypted for your safety. 🔒",
      "We've made paying as simple as possible! Cards, UPI, Net Banking, or COD — your choice. Just add items to your cart and hit checkout! 🛒"
    ]
  },
  orders: {
    patterns: ['order', 'track', 'where is my', 'order status', 'order history', 'my orders', 'placed order'],
    responses: [
      "To track your order:\n\n1. 🔐 **Log in** to your account\n2. 📋 Go to **Order History** in your profile\n3. 🔍 Click on any order to see its real-time status\n\nYou'll also receive email updates at every stage of delivery!",
      "You can track all your orders from the **Order History** page (accessible via your profile once logged in). Each order shows its current status — Placed, Dispatched, In Transit, or Delivered.",
      "Log into your account and head to the **Order History** section to see all your past and current orders, along with tracking information. Need help? Email us at support@apparelartisan.in!"
    ]
  },
  account: {
    patterns: ['account', 'login', 'register', 'sign up', 'sign in', 'password', 'forgot password', 'profile'],
    responses: [
      "Managing your account is easy!\n\n👤 **Sign Up** — Create a free account in seconds\n🔑 **Log In** — Access your orders and wishlist\n✏️ **Profile** — Update your details anytime\n\nClick the user icon in the top navigation to get started!",
      "Your Apparel Artisan account gives you access to:\n- Full order history & tracking\n- Saved addresses for faster checkout\n- Exclusive member-only deals\n\nSign up or log in via the navbar! It only takes 30 seconds. ⚡",
      "You can create an account or log in using the navigation bar at the top. Once logged in, you'll have access to your full order history, profile settings, and faster checkout!"
    ]
  },
  contact: {
    patterns: ['contact', 'support', 'help', 'email', 'phone', 'customer service', 'reach', 'talk to'],
    responses: [
      "You can reach our support team through:\n\n📧 **Email** — support@apparelartisan.in\n📞 **Phone** — +91 80 4561 4700\n🕐 **Hours** — Mon-Sat, 9 AM to 6 PM IST\n\nWe typically respond to emails within 24 hours!",
      "Our customer support is here to help! Drop us an email at **support@apparelartisan.in** or call **+91 80 4561 4700** during business hours (Mon-Sat, 9AM-6PM IST).",
      "Need to speak with a human? 😊 Our support team is available via email (support@apparelartisan.in) or phone (+91 80 4561 4700). We're friendly and ready to help!"
    ]
  },
  discount: {
    patterns: ['discount', 'coupon', 'promo', 'offer', 'sale', 'deal', 'voucher', 'code', 'off'],
    responses: [
      "🎉 Great news! Here are current ways to save:\n\n- **First Order** — Use code `ARTISAN10` for 10% off!\n- **Newsletter** — Subscribe for exclusive deals\n- **Festive Sales** — Watch for seasonal discounts\n- **Bundle Deals** — Buy 3+ items for free shipping!\n\nCheck our homepage for the latest offers!",
      "We run regular sales and promotions! Sign up for our newsletter to be the first to know. New customers can use **ARTISAN10** for 10% off their first order. 🎁",
      "Keep an eye on our catalog page for featured deals and limited-time offers! We also send exclusive coupon codes to our newsletter subscribers. Subscribe via the footer!"
    ]
  },
  bye: {
    patterns: ['bye', 'goodbye', 'see you', 'take care', 'thanks', 'thank you', 'cheers', 'done', 'that is all', "that's all"],
    responses: [
      "Thanks for chatting! Happy shopping at Apparel Artisan! 🎨 If you ever need help again, I'm just one click away. Have a wonderful day! ✨",
      "You're welcome! Hope I could help. Don't forget to check out our latest drops in the catalog! Come back anytime 😊👋",
      "Take care! Remember — your next favorite outfit is just a click away at Apparel Artisan. See you soon! 💜"
    ]
  }
};

const FALLBACK_RESPONSES = [
  "Hmm, I'm not sure about that one! 🤔 But I can definitely help with:\n\n- 🛍️ **Products & Catalog**\n- 🎨 **Our Artists**\n- 📦 **Shipping & Delivery**\n- ↩️ **Returns & Refunds**\n- 👗 **Sizing Guide**\n- 💳 **Payment Methods**\n- 📋 **Order Tracking**\n\nWhat would you like to know?",
  "I'm still learning! 😊 For that specific query, please email us at **support@apparelartisan.in** or call **+91 80 4561 4700**. Meanwhile, can I help with anything else?",
  "Great question! For detailed answers on that, our support team at **support@apparelartisan.in** would be best placed to help. Anything else I can assist with today? 💜"
];

function findBestResponse(userMessage) {
  const msg = userMessage.toLowerCase().trim();

  // Find matching category
  for (const [category, data] of Object.entries(STORE_KNOWLEDGE)) {
    for (const pattern of data.patterns) {
      if (msg.includes(pattern)) {
        const responses = data.responses;
        return responses[Math.floor(Math.random() * responses.length)];
      }
    }
  }

  // Fallback
  return FALLBACK_RESPONSES[Math.floor(Math.random() * FALLBACK_RESPONSES.length)];
}

// POST /api/chat
router.post('/', async (req, res) => {
  try {
    const { message } = req.body;

    if (!message || typeof message !== 'string' || message.trim().length === 0) {
      return res.status(400).json({ error: 'Message is required.' });
    }

    if (message.trim().length > 500) {
      return res.status(400).json({ error: 'Message too long. Please keep it under 500 characters.' });
    }

    // Simulate a small processing delay for realism
    await new Promise(resolve => setTimeout(resolve, 400 + Math.random() * 500));

    const reply = findBestResponse(message);

    res.json({
      reply,
      timestamp: new Date().toISOString()
    });

  } catch (err) {
    console.error('[Chat Error]', err);
    res.status(500).json({ error: 'Something went wrong. Please try again!' });
  }
});

module.exports = router;
