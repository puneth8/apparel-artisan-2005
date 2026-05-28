import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';

// Context wrappers
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';

// Components
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import ChatbotWidget from './components/ChatbotWidget';

// Pages
import Catalog from './pages/Catalog';
import ProductDetails from './pages/ProductDetails';
import Cart from './pages/Cart';
import Login from './pages/Login';
import Profile from './pages/Profile';
import Admin from './pages/Admin';
import CheckoutSuccess from './pages/CheckoutSuccess';
import Artist from './pages/Artist';
import OrderHistoryPage from './pages/OrderHistoryPage';

function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <Router>
          <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
            {/* Header Navigation */}
            <Navbar />

            {/* Main Application Body Content */}
            <main style={{ flexGrow: 1, paddingTop: '30px' }}>
              <Routes>
                {/* Public Catalog Routes */}
                <Route path="/" element={<Catalog />} />
                <Route path="/product/:id" element={<ProductDetails />} />
                <Route path="/cart" element={<Cart />} />
                <Route path="/login" element={<Login />} />
                <Route path="/artist/:name" element={<Artist />} />

                {/* Secured Customer Routes */}
                <Route 
                  path="/checkout-success" 
                  element={
                    <ProtectedRoute>
                      <CheckoutSuccess />
                    </ProtectedRoute>
                  } 
                />
                
                <Route 
                  path="/profile" 
                  element={
                    <ProtectedRoute>
                      <Profile />
                    </ProtectedRoute>
                  } 
                />

                <Route 
                  path="/order-history" 
                  element={
                    <ProtectedRoute>
                      <OrderHistoryPage />
                    </ProtectedRoute>
                  } 
                />

                <Route 
                  path="/orders" 
                  element={
                    <ProtectedRoute>
                      <OrderHistoryPage />
                    </ProtectedRoute>
                  } 
                />

                {/* Secured Admin Routes */}
                <Route 
                  path="/admin" 
                  element={
                    <ProtectedRoute adminOnly={true}>
                      <Admin />
                    </ProtectedRoute>
                  } 
                />

                {/* Fallback to Catalog */}
                <Route path="*" element={<Catalog />} />
              </Routes>
            </main>

            {/* Premium Footer - Flipkart Inspired Multi-Column Grid */}
            <footer style={{
              marginTop: 'auto',
              borderTop: '1px solid var(--border-light)',
              padding: '60px 0 30px',
              fontSize: '0.8rem',
              color: 'var(--text-muted)',
              background: 'rgba(9, 6, 14, 0.85)',
              backdropFilter: 'var(--glass-blur)',
              fontFamily: 'var(--font-body)'
            }}>
              <div className="container">
                {/* 6-column Grid */}
                <div style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
                  gap: '30px',
                  marginBottom: '40px',
                  textAlign: 'left'
                }}>
                  {/* ABOUT Column */}
                  <div>
                    <h5 style={{ color: 'var(--text-silver)', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '16px', fontWeight: 700, fontSize: '0.85rem' }}>About</h5>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                      <a href="#" className="footer-hover-link">Contact Us</a>
                      <a href="#" className="footer-hover-link">About Us</a>
                      <a href="#" className="footer-hover-link">Careers</a>
                      <a href="#" className="footer-hover-link">Artisan Stories</a>
                      <a href="#" className="footer-hover-link">Press Kit</a>
                      <a href="#" className="footer-hover-link">Corporate Details</a>
                    </div>
                  </div>

                  {/* ARTISTS Column */}
                  <div>
                    <h5 style={{ color: 'var(--text-silver)', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '16px', fontWeight: 700, fontSize: '0.85rem' }}>Our Artists</h5>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                      <a href="/artist/Dexter Vance" className="footer-hover-link">Dexter Vance</a>
                      <a href="/artist/Luna Shade" className="footer-hover-link">Luna Shade</a>
                      <a href="/artist/Nova Stardust" className="footer-hover-link">Nova Stardust</a>
                      <a href="#" className="footer-hover-link">Koji K.</a>
                    </div>
                  </div>

                  {/* HELP Column */}
                  <div>
                    <h5 style={{ color: 'var(--text-silver)', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '16px', fontWeight: 700, fontSize: '0.85rem' }}>Help</h5>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                      <a href="#" className="footer-hover-link">Payments</a>
                      <a href="#" className="footer-hover-link">Shipping Info</a>
                      <a href="#" className="footer-hover-link">Returns & Refunds</a>
                      <a href="#" className="footer-hover-link">FAQ Guide</a>
                    </div>
                  </div>

                  {/* CONSUMER POLICY Column */}
                  <div>
                    <h5 style={{ color: 'var(--text-silver)', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '16px', fontWeight: 700, fontSize: '0.85rem' }}>Policy</h5>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                      <a href="#" className="footer-hover-link">Cancellation</a>
                      <a href="#" className="footer-hover-link">Terms Of Use</a>
                      <a href="#" className="footer-hover-link">Security Protocols</a>
                      <a href="#" className="footer-hover-link">Privacy Policy</a>
                      <a href="#" className="footer-hover-link">Sitemap Registry</a>
                    </div>
                  </div>

                  {/* Mail Us Column */}
                  <div style={{ borderLeft: '1px solid rgba(255,255,255,0.06)', paddingLeft: '20px' }}>
                    <h5 style={{ color: 'var(--text-silver)', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '16px', fontWeight: 700, fontSize: '0.85rem' }}>Mail Us:</h5>
                    <p style={{ lineHeight: '1.6', color: 'var(--text-muted)', marginBottom: '16px' }}>
                      Apparel Artisan Private Ltd,<br />
                      Buildings Alyssa & Begonia,<br />
                      Clove Embassy Tech Village,<br />
                      Outer Ring Road, Devarabeesanahalli,<br />
                      Bengaluru, 560103, Karnataka, India.
                    </p>
                    {/* Social links */}
                    <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                      <span className="social-icon" title="Facebook">f</span>
                      <span className="social-icon" title="Twitter/X">𝕏</span>
                      <span className="social-icon" title="YouTube">▶</span>
                      <span className="social-icon" title="Instagram">📸</span>
                    </div>
                  </div>

                  {/* Registered Office Address Column */}
                  <div style={{ paddingLeft: '10px' }}>
                    <h5 style={{ color: 'var(--text-silver)', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '16px', fontWeight: 700, fontSize: '0.85rem' }}>Registered Office:</h5>
                    <p style={{ lineHeight: '1.6', color: 'var(--text-muted)', marginBottom: '12px' }}>
                      Apparel Artisan Private Ltd,<br />
                      Outer Ring Road, Devarabeesanahalli,<br />
                      Bengaluru, 560103, Karnataka, India.<br />
                      CIN : U51109KA2026PTC066107
                    </p>
                    <p style={{ color: 'var(--text-silver)', marginBottom: '6px', fontSize: '0.78rem' }}>
                      Telephone: <a href="tel:+918045614700" style={{ color: 'var(--accent-cyan)', fontWeight: 600 }}>+91 80 4561 4700</a> / <a href="tel:+918067415800" style={{ color: 'var(--accent-cyan)', fontWeight: 600 }}>+91 80 6741 5800</a>
                    </p>
                    <p style={{ color: 'var(--text-silver)', fontSize: '0.78rem' }}>
                      Email: <a href="mailto:support@apparelartisan.in" style={{ color: 'var(--accent-purple)', fontWeight: 600 }}>support@apparelartisan.in</a>
                    </p>
                  </div>
                </div>

                {/* Footer Bottom Bar */}
                <div style={{
                  borderTop: '1px solid rgba(255, 255, 255, 0.05)',
                  paddingTop: '20px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '16px',
                  fontSize: '0.75rem'
                }}>
                  <div>
                    <span>© 2007-2026 <strong style={{ color: 'var(--text-silver)' }}>ApparelArtisan.com</strong>. All rights reserved.</span>
                  </div>
                  <div style={{ display: 'flex', gap: '20px', alignItems: 'center' }}>
                    <span style={{ cursor: 'pointer' }} className="footer-hover-link">Become a Seller</span>
                    <span style={{ cursor: 'pointer' }} className="footer-hover-link">Advertise</span>
                    <span style={{ cursor: 'pointer' }} className="footer-hover-link">Gift Cards</span>
                    <span style={{ cursor: 'pointer' }} className="footer-hover-link">Help Center</span>
                  </div>
                  <div style={{ display: 'flex', gap: '8px', opacity: 0.7 }}>
                    <span style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid var(--border-light)', padding: '2px 8px', borderRadius: '4px', fontWeight: 'bold', fontSize: '0.65rem', color: 'var(--text-silver)' }}>VISA</span>
                    <span style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid var(--border-light)', padding: '2px 8px', borderRadius: '4px', fontWeight: 'bold', fontSize: '0.65rem', color: 'var(--text-silver)' }}>MC</span>
                    <span style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid var(--border-light)', padding: '2px 8px', borderRadius: '4px', fontWeight: 'bold', fontSize: '0.65rem', color: 'var(--text-silver)' }}>RUPAY</span>
                  </div>
                </div>
              </div>
            </footer>

            {/* Floating AI Chatbot Widget - globally available on all pages */}
            <ChatbotWidget />
          </div>
        </Router>
      </CartProvider>
    </AuthProvider>
  );
}

export default App;
