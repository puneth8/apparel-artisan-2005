import React, { useContext } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { CartContext } from '../context/CartContext';

const Navbar = () => {
  const { user, logout, isAuthenticated } = useContext(AuthContext);
  const { cartItemsCount } = useContext(CartContext);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <>
      {/* Premium Infinite Seamless Announcement Bar */}
      <div className="marquee-infinite-wrapper" style={{ zIndex: 102 }}>
        <div className="marquee-infinite-content" style={{
          fontSize: '0.78rem',
          fontWeight: 800,
          letterSpacing: '1.2px',
          fontFamily: 'var(--font-display)',
          textTransform: 'uppercase'
        }}>
          <span>🔥 LIMITED TIME DEAL: USE CODE <strong style={{ background: '#000', color: '#fff', padding: '2px 8px', borderRadius: '4px', margin: '0 4px', fontSize: '0.72rem' }}>ARTISAN15</strong> FOR 15% DISCOUNT! 🔥</span>
          <span>🚚 FREE SHIPPING WORLDWIDE ON PURCHASES ABOVE $100! 🚚</span>
          <span>✨ SUPPORT INDEPENDENT VISUAL ARTISTS GLOBALLY • UNIQUE GRAPHICS ✨</span>
          
          {/* Duplicate contents for seamless wrapping */}
          <span>🔥 LIMITED TIME DEAL: USE CODE <strong style={{ background: '#000', color: '#fff', padding: '2px 8px', borderRadius: '4px', margin: '0 4px', fontSize: '0.72rem' }}>ARTISAN15</strong> FOR 15% DISCOUNT! 🔥</span>
          <span>🚚 FREE SHIPPING WORLDWIDE ON PURCHASES ABOVE $100! 🚚</span>
          <span>✨ SUPPORT INDEPENDENT VISUAL ARTISTS GLOBALLY • UNIQUE GRAPHICS ✨</span>
        </div>
      </div>

      <header className="navbar-wrapper">
        <div className="navbar-container">
        {/* Brand Logo */}
        <Link to="/" className="navbar-logo">
          <span style={{ 
            background: 'linear-gradient(135deg, var(--accent-cyan) 0%, var(--accent-purple) 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            fontWeight: 800
          }}>Apparel Artisan</span>
          <span style={{ filter: 'drop-shadow(0 0 8px rgba(139, 92, 246, 0.4))' }}>🎨</span>
        </Link>

        {/* Center Nav Items */}
        <nav className="navbar-menu">
          <NavLink 
            to="/" 
            className={({ isActive }) => isActive ? "navbar-link active" : "navbar-link"}
          >
            Catalog
          </NavLink>

          {isAuthenticated && user?.role === 'admin' && (
            <NavLink 
              to="/admin" 
              className={({ isActive }) => isActive ? "navbar-link active" : "navbar-link"}
              style={{
                color: 'var(--accent-gold)',
                fontWeight: 600,
                border: '1px solid rgba(245, 176, 65, 0.25)',
                padding: '4px 10px',
                borderRadius: '6px',
                background: 'rgba(245, 176, 65, 0.05)'
              }}
            >
              ★ Admin Panel
            </NavLink>
          )}
        </nav>

        {/* Right Nav Actions */}
        <div className="navbar-actions">
          {/* Cart Icon Link */}
          <Link to="/cart" className="cart-icon-wrapper" title="View Shopping Cart">
            <svg 
              xmlns="http://www.w3.org/2000/svg" 
              width="20" 
              height="20" 
              viewBox="0 0 24 24" 
              fill="none" 
              stroke="var(--text-silver)" 
              strokeWidth="2" 
              strokeLinecap="round" 
              strokeLinejoin="round"
            >
              <circle cx="9" cy="21" r="1"></circle>
              <circle cx="20" cy="21" r="1"></circle>
              <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path>
            </svg>
            {cartItemsCount > 0 && (
              <span className="cart-count">{cartItemsCount}</span>
            )}
          </Link>

          {/* More Hover Dropdown — right side */}
          <div className="navbar-more-dropdown-wrapper" style={{ position: 'relative', display: 'inline-block' }}>
            <span style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px', padding: '6px 2px' }} className="navbar-link">
              More <span style={{ fontSize: '0.65rem' }}>▼</span>
            </span>
            <div className="navbar-glass-dropdown" style={{ right: '0', left: 'auto' }}>
              <div onClick={() => alert('☎ 24x7 Customer Support: +91 80 4561 4700 / +91 80 6741 5800')} className="dropdown-item">☎ 24x7 Customer Care</div>
              <a href="/artist/Dexter Vance" className="dropdown-item">🎨 Partner with Artists</a>
              <div onClick={() => alert('📢 For advertising, email: ads@apparelartisan.com')} className="dropdown-item">📢 Advertise with Us</div>
              <div onClick={() => alert('⭐ Apply to sell your own custom artwork on Apparel Artisan: apply@apparelartisan.com')} className="dropdown-item">⭐ Sell Your Designs</div>
            </div>
          </div>

          {/* User Auth controls */}
          {isAuthenticated ? (
            <div className="navbar-user-dropdown-wrapper" style={{ position: 'relative', display: 'inline-block' }}>
              <span style={{ 
                fontSize: '0.95rem', 
                color: 'var(--text-white)', 
                fontFamily: 'var(--font-display)',
                fontWeight: 600,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                background: 'rgba(255,255,255,0.03)',
                padding: '6px 14px',
                borderRadius: '8px',
                border: '1px solid var(--border-light)'
              }}>
                👤 Hello, {(user.firstName || user.name || user.username || 'User').split(' ')[0]} <span style={{ fontSize: '0.6rem', color: 'var(--text-muted)' }}>▼</span>
              </span>
              
              <div className="navbar-glass-dropdown" style={{ right: '0', top: '100%', minWidth: '220px' }}>
                <Link to="/profile" className="dropdown-item">👤 My Profile</Link>
                <Link to="/order-history" className="dropdown-item">📦 Orders</Link>
                {user?.role === 'admin' && <Link to="/admin" className="dropdown-item" style={{ color: 'var(--accent-gold) !important' }}>★ Admin Dashboard</Link>}
                
                <div className="dropdown-divider" />
                
                <div style={{ padding: '8px 16px', fontSize: '0.75rem', color: 'var(--text-muted)', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  <span>Active Offer Coupon:</span>
                  <strong style={{ color: 'var(--accent-cyan)', fontFamily: 'monospace', fontSize: '0.8rem' }}>ARTISAN15 (15% OFF)</strong>
                </div>

                <div className="dropdown-divider" />

                <div 
                  onClick={handleLogout}
                  className="dropdown-item"
                  style={{ color: 'hsl(340, 100%, 75%) !important', fontWeight: 600 }}
                >
                  🚪 Logout Account
                </div>
              </div>
            </div>
          ) : (
            <Link 
              to="/login"
              className="btn-primary"
              style={{ padding: '8px 20px', fontSize: '0.85rem' }}
            >
              Sign In
            </Link>
          )}
        </div>
      </div>
    </header>
  </>
  );
};

export default Navbar;
