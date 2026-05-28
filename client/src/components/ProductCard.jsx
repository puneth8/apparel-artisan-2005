import React from 'react';
import { Link } from 'react-router-dom';

const ProductCard = ({ product }) => {
  return (
    <div className="glass-panel glass-panel-glow animate-fade-in" style={{
      display: 'flex',
      flexDirection: 'column',
      height: '100%',
      overflow: 'hidden',
      position: 'relative'
    }}>
      {/* Product Image Section */}
      <Link to={`/product/${product._id}`} style={{ display: 'block', overflow: 'hidden', position: 'relative', aspectRatio: '4/5' }}>
        <img 
          src={product.imageUrl || (product.images && product.images[0]) || 'https://via.placeholder.com/300x200'} 
          alt={product.name || product.title} 
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            transition: 'transform 0.6s cubic-bezier(0.16, 1, 0.3, 1)'
          }}
          className="catalog-product-img"
        />
        {/* Glow Hover Overlay */}
        <div style={{
          position: 'absolute',
          inset: 0,
          background: 'linear-gradient(to top, rgba(13, 9, 20, 0.8) 0%, rgba(13, 9, 20, 0.1) 70%)',
          opacity: 0.85,
          transition: 'var(--transition-fast)'
        }}></div>

        {/* Floating Category/Featured badges */}
        <div style={{
          position: 'absolute',
          top: '16px',
          left: '16px',
          display: 'flex',
          flexDirection: 'column',
          gap: '8px'
        }}>
          <span className="badge-category">{product.category}</span>
          {product.featured && <span className="badge-featured">Featured</span>}
        </div>
      </Link>

      {/* Card Content body */}
      <div style={{ padding: '20px', display: 'flex', flexDirection: 'column', flexGrow: 1 }}>
        
        {/* Title link and Star Ratings row */}
        <div style={{ marginBottom: '8px' }}>
          <Link to={`/product/${product._id}`} style={{ display: 'block' }}>
            <h3 style={{
              fontFamily: 'var(--font-display)',
              fontSize: '1.25rem',
              fontWeight: 700,
              lineHeight: 1.3,
              color: 'var(--text-white)'
            }}>
              {product.name || product.title}
            </h3>
          </Link>
          
          {/* Gold Star ratings indicator */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '6px', fontSize: '0.8rem' }}>
            {product.ratingsAverage > 0 ? (
              <>
                <span style={{ color: 'var(--accent-gold)' }}>★</span>
                <span style={{ color: 'var(--text-white)', fontWeight: 700 }}>{product.ratingsAverage.toFixed(1)}</span>
                <span style={{ color: 'var(--text-muted)' }}>({product.reviews?.length || 0})</span>
              </>
            ) : (
              <>
                <span style={{ color: 'var(--accent-cyan)' }}>★</span>
                <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem', fontWeight: 600 }}>New Release</span>
              </>
            )}
          </div>
        </div>

        <p style={{
          fontSize: '0.85rem',
          color: 'var(--text-muted)',
          display: '-webkit-box',
          WebkitLineClamp: 2,
          WebkitBoxOrient: 'vertical',
          overflow: 'hidden',
          marginBottom: '20px',
          flexGrow: 1
        }}>
          {product.description}
        </p>

        {/* Pricing & Artist row */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          borderTop: '1px solid var(--border-light)',
          paddingTop: '16px',
          marginTop: 'auto'
        }}>
          {/* Clickable Artist Metadata */}
          <Link 
            to={`/artist/${encodeURIComponent(product.artist.name)}`} 
            style={{ display: 'flex', alignItems: 'center', gap: '10px' }} 
            title={`Designed by ${product.artist.name}. Click to view portfolio.`}
          >
            <img 
              src={product.artist.image} 
              alt={product.artist.name} 
              style={{
                width: '32px',
                height: '32px',
                borderRadius: '50%',
                objectFit: 'cover',
                border: '1px solid var(--accent-purple)',
                transition: 'transform 0.2s ease'
              }}
              onMouseEnter={(e) => e.target.style.transform = 'scale(1.1)'}
              onMouseLeave={(e) => e.target.style.transform = 'scale(1)'}
            />
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Artist</span>
              <span style={{ 
                fontSize: '0.8rem', 
                color: 'var(--text-silver)', 
                fontWeight: 600,
                borderBottom: '1px dotted transparent'
              }}
              onMouseEnter={(e) => e.target.style.color = 'var(--accent-purple)'}
              onMouseLeave={(e) => e.target.style.color = 'var(--text-silver)'}
              >
                {product.artist.name}
              </span>
            </div>
          </Link>

          {/* Cost Price */}
          <span style={{
            fontFamily: 'var(--font-display)',
            fontSize: '1.25rem',
            fontWeight: 800,
            color: 'var(--accent-cyan)',
            textShadow: '0 0 10px rgba(0, 240, 255, 0.15)'
          }}>
            ${product.price.toFixed(2)}
          </span>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
