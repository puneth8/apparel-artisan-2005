import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { getProducts } from '../store/productSlice';
import ProductCard from '../components/ProductCard';

const Catalog = () => {
  const dispatch = useDispatch();
  
  // Retrieve catalog states reactively from the global Redux store
  const { products, loading, error } = useSelector((state) => state.products);

  // Local UI filters states
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [sortBy, setSortBy] = useState('newest');

  // Dispatch Redux thunk when filters change
  useEffect(() => {
    fetchProductsList();
  }, [category, sortBy]);

  const fetchProductsList = () => {
    const params = { sortBy };
    if (category) {
      params.category = category;
    }
    if (search) {
      params.search = search;
    }
    // Dispatch our async Redux thunk
    dispatch(getProducts(params));
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchProductsList();
  };

  const resetFilters = () => {
    setSearch('');
    setCategory('');
    setSortBy('newest');
    
    // Refresh with blank parameters
    dispatch(getProducts({ sortBy: 'newest' }));
  };

  return (
    <div className="container animate-fade-in" style={{ paddingBottom: '80px' }}>
      
      {/* Premium Hero Welcoming Header */}
      <div className="page-header" style={{ marginBottom: '32px' }}>
        <h1 className="page-title">
          <span className="gradient-text">Artisan Apparel, Tailored Creativity</span>
        </h1>
        <p className="page-subtitle">
          Discover exclusive apparel graphics created by independent visual artists. Screen printed on heavy-weight, luxury fabrics.
        </p>
      </div>

      {/* Flipkart-inspired Category Shortcuts Row */}
      <div className="glass-panel" style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        padding: '20px',
        gap: '28px',
        marginBottom: '40px',
        flexWrap: 'wrap',
        boxShadow: 'var(--shadow-neon)',
        background: 'rgba(9, 6, 14, 0.45)',
        border: '1px solid var(--border-light)'
      }}>
        {[
          { label: 'All Apparel', icon: '🛍️', value: '', action: () => { setCategory(''); } },
          { label: 'T-Shirts', icon: '👕', value: 't-shirt', action: () => { setCategory('t-shirt'); } },
          { label: 'Hoodies', icon: '🧥', value: 'hoodie', action: () => { setCategory('hoodie'); } },
          { label: 'Designer Hats', icon: '🧢', value: 'hat', action: () => { setCategory('hat'); } },
          { label: 'Artists Bio', icon: '🎨', value: 'artists', action: () => { alert('Artisan Creators: Dexter Vance, Luna Shade, Nova Stardust, Koji K.'); } },
          { label: 'Hot Coupons', icon: '🔥', value: 'deals', action: () => { alert('Special coupon: Apply ARTISAN15 for 15% OFF!'); } }
        ].map((item, idx) => {
          const isActive = category === item.value;
          return (
            <div 
              key={idx} 
              onClick={item.action}
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                cursor: 'pointer',
                transition: 'var(--transition-bezier)',
                width: '100px'
              }}
              className="shortcut-item"
            >
              <div style={{
                width: '50px',
                height: '50px',
                borderRadius: '50%',
                background: isActive ? 'linear-gradient(135deg, var(--accent-purple) 0%, var(--accent-cyan) 100%)' : 'rgba(255,255,255,0.03)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '1.6rem',
                marginBottom: '8px',
                border: isActive ? '1px solid var(--accent-cyan)' : '1px solid var(--border-light)',
                boxShadow: isActive ? 'var(--shadow-cyan-glow)' : 'none',
                transition: 'var(--transition-bezier)'
              }} className="shortcut-icon-box">
                {item.icon}
              </div>
              <span style={{
                fontSize: '0.78rem',
                fontWeight: isActive ? 700 : 500,
                color: isActive ? 'var(--text-white)' : 'var(--text-silver)',
                textAlign: 'center',
                fontFamily: 'var(--font-display)'
              }}>
                {item.label}
              </span>
            </div>
          );
        })}
      </div>

      {/* Featured Promotional Offers Grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
        gap: '24px',
        marginBottom: '40px'
      }}>
        {/* Offer 1: Artist Special Discount */}
        <div className="glass-panel promo-card-float-1 promo-card-shimmer premium-offer-card-1" style={{
          padding: '24px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '16px'
        }}>
          <div>
            <span className="badge-featured" style={{ background: 'hsla(45, 100%, 55%, 0.15)', fontSize: '0.65rem', marginBottom: '8px' }}>LIMITED TIME OFFER</span>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--text-white)', marginBottom: '4px', fontFamily: 'var(--font-display)' }}>15% ARTIST SPECIAL</h3>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '14px', lineHeight: 1.4 }}>Apply at checkout for discounts across all creator pullovers & tees.</p>
            <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
              <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Use Code:</span>
              <strong style={{ background: 'var(--bg-deep)', color: 'var(--accent-cyan)', padding: '4px 10px', borderRadius: '6px', fontSize: '0.8rem', border: '1px solid rgba(0, 240, 255, 0.15)', fontFamily: 'monospace' }}>ARTISAN15</strong>
            </div>
          </div>
          <div className="promo-emoji-palette" style={{ fontSize: '3rem', filter: 'drop-shadow(0 0 12px rgba(0, 240, 255, 0.25))' }}>🎨</div>
        </div>

        {/* Offer 2: Free Shipping Threshold */}
        <div className="glass-panel promo-card-float-2 promo-card-shimmer premium-offer-card-2" style={{
          padding: '24px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '16px'
        }}>
          <div>
            <span className="badge-category" style={{ background: 'hsla(263, 90%, 60%, 0.15)', fontSize: '0.65rem', marginBottom: '8px' }}>AUTOMATIC DEAL</span>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--text-white)', marginBottom: '4px', fontFamily: 'var(--font-display)' }}>FREE WORLDWIDE SHIPPING</h3>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '14px', lineHeight: 1.4 }}>Secured free shipping and expedited dispatch on large transactions.</p>
            <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
              <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Condition:</span>
              <strong style={{ background: 'var(--bg-deep)', color: 'var(--accent-pink)', padding: '4px 10px', borderRadius: '6px', fontSize: '0.8rem', border: '1px solid rgba(244, 63, 94, 0.15)', fontFamily: 'monospace' }}>Orders &gt; $100</strong>
            </div>
          </div>
          <div className="promo-emoji-truck" style={{ fontSize: '3rem', filter: 'drop-shadow(0 0 12px rgba(244, 63, 94, 0.25))' }}>🚚</div>
        </div>
      </div>

      {/* Glassmorphic Filtering Controls */}
      <div className="glass-panel" style={{
        padding: '24px',
        marginBottom: '40px',
        display: 'flex',
        flexWrap: 'wrap',
        gap: '24px',
        alignItems: 'center',
        justifyContent: 'space-between'
      }}>
        {/* Horizontal Category Selection Tabs */}
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          {[
            { label: 'All Designs', value: '' },
            { label: 'T-Shirts', value: 't-shirt' },
            { label: 'Hoodies', value: 'hoodie' },
            { label: 'Hats', value: 'hat' }
          ].map((tab) => (
            <button
              key={tab.label}
              onClick={() => setCategory(tab.value)}
              className={category === tab.value ? 'btn-primary' : 'btn-secondary'}
              style={{
                padding: '8px 20px',
                fontSize: '0.85rem',
                borderRadius: '20px'
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Search Bar Form */}
        <form onSubmit={handleSearchSubmit} style={{
          display: 'flex',
          flexGrow: 1,
          maxWidth: '450px',
          minWidth: '280px',
          gap: '8px'
        }}>
          <input
            type="text"
            placeholder="Search custom styles, artists..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="form-input"
            style={{ padding: '10px 16px' }}
          />
          <button type="submit" className="btn-accent" style={{ padding: '10px 20px', fontSize: '0.85rem' }}>
            Search
          </button>
        </form>

        {/* Sorting Dropdown Selection */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 600 }}>SORT:</span>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="form-select"
            style={{
              padding: '10px 16px',
              minWidth: '160px',
              borderRadius: '8px'
            }}
          >
            <option value="newest">Newest Releases</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
          </select>
        </div>
      </div>

      {/* Main Catalog Grid View */}
      {loading ? (
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
          gap: '32px',
          marginTop: '20px'
        }}>
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="glass-panel" style={{
              height: '420px',
              padding: '20px',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              animation: 'pulseGlow 2s infinite'
            }}>
              <div style={{ background: 'rgba(255,255,255,0.03)', height: '240px', borderRadius: '12px' }} />
              <div style={{ background: 'rgba(255,255,255,0.03)', height: '24px', width: '70%', borderRadius: '4px' }} />
              <div style={{ background: 'rgba(255,255,255,0.03)', height: '16px', width: '90%', borderRadius: '4px' }} />
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <div style={{ background: 'rgba(255,255,255,0.03)', height: '32px', width: '32px', borderRadius: '50%' }} />
                <div style={{ background: 'rgba(255,255,255,0.03)', height: '24px', width: '30%', borderRadius: '4px' }} />
              </div>
            </div>
          ))}
        </div>
      ) : error ? (
        <div className="glass-panel" style={{ padding: '40px', textAlign: 'center' }}>
          <p style={{ color: 'var(--accent-pink)', fontSize: '1.1rem', marginBottom: '16px' }}>{error}</p>
          <button onClick={fetchProductsList} className="btn-secondary">Try Again</button>
        </div>
      ) : products.length === 0 ? (
        <div className="glass-panel" style={{ padding: '60px 40px', textAlign: 'center' }}>
          <p style={{ fontSize: '1.25rem', color: 'var(--text-silver)', marginBottom: '12px' }}>
            No artist designs found matching your active filters.
          </p>
          <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: '24px' }}>
            Try clearing your search query or choosing another apparel category tab.
          </p>
          <button onClick={resetFilters} className="btn-primary">
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="product-grid">
          {products.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      )}

    </div>
  );
};

export default Catalog;
