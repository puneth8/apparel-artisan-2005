import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import ProductCard from '../components/ProductCard';

const Artist = () => {
  const { name } = useParams();
  const decodedName = decodeURIComponent(name);

  const [products, setProducts] = useState([]);
  const [artistInfo, setArtistInfo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchArtistDesigns();
  }, [name]);

  const fetchArtistDesigns = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const res = await axios.get(`/api/products/artist/${encodeURIComponent(decodedName)}`);
      if (res.data && res.data.success) {
        const designs = res.data.products;
        setProducts(designs);
        
        // Extract artist info from the first matching product
        if (designs.length > 0) {
          setArtistInfo(designs[0].artist);
        }
      }
    } catch (err) {
      console.error('Error loading artist designs:', err.message);
      setError('Could not retrieve artist details.');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '60vh',
        color: 'var(--text-silver)',
        fontSize: '1.2rem',
        gap: '12px'
      }}>
        <div style={{
          width: '24px',
          height: '24px',
          border: '3px solid var(--border-light)',
          borderTopColor: 'var(--accent-purple)',
          borderRadius: '50%',
          animation: 'spin-slow 1s linear infinite'
        }}></div>
        Loading artist showcase...
      </div>
    );
  }

  if (error || !artistInfo) {
    return (
      <div className="container" style={{ padding: '60px 24px', textAlign: 'center' }}>
        <div className="glass-panel" style={{ padding: '40px', maxWidth: '500px', margin: '0 auto' }}>
          <p style={{ color: 'var(--accent-pink)', fontSize: '1.1rem', marginBottom: '20px' }}>
            {error || 'We could not locate this artist details in our database.'}
          </p>
          <Link to="/" className="btn-primary">Return to Catalog</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container animate-fade-in" style={{ paddingBottom: '80px', paddingTop: '20px' }}>
      
      {/* Back button link */}
      <Link to="/" style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '8px',
        color: 'var(--text-muted)',
        fontSize: '0.9rem',
        marginBottom: '28px',
        fontWeight: 600
      }} className="btn-secondary" style={{ padding: '8px 16px', borderRadius: '8px', marginBottom: '24px' }}>
        ← Back to Shop
      </Link>

      {/* Stunning Artist Showcase Hero Banner */}
      <div className="glass-panel" style={{
        padding: '36px',
        marginBottom: '50px',
        display: 'flex',
        alignItems: 'center',
        gap: '32px',
        background: 'linear-gradient(135deg, rgba(139, 92, 246, 0.06) 0%, rgba(0, 240, 255, 0.03) 100%)',
        borderColor: 'rgba(139, 92, 246, 0.2)',
        flexWrap: 'wrap'
      }}>
        <img 
          src={artistInfo.image} 
          alt={artistInfo.name} 
          style={{
            width: '120px',
            height: '120px',
            borderRadius: '50%',
            objectFit: 'cover',
            border: '4px solid var(--accent-purple)',
            boxShadow: 'var(--shadow-purple-glow)',
            animation: 'pulseGlow 2.5s infinite'
          }}
        />
        
        <div style={{ flex: 1, minWidth: '280px' }}>
          <span style={{
            fontSize: '0.75rem',
            fontWeight: 700,
            color: 'var(--accent-cyan)',
            textTransform: 'uppercase',
            letterSpacing: '1.5px',
            display: 'block',
            marginBottom: '4px'
          }}>
            Independent Designer Portfolio
          </span>
          
          <h1 style={{
            fontFamily: 'var(--font-display)',
            fontSize: '2.5rem',
            fontWeight: 800,
            marginBottom: '10px',
            lineHeight: 1.2
          }} className="gradient-text">
            {artistInfo.name}
          </h1>
          
          <p style={{ color: 'var(--text-silver)', fontSize: '1rem', lineHeight: 1.6 }}>
            {artistInfo.bio || `Independent fashion artist creating state-of-the-art designs for Apparel Artisan.`}
          </p>
        </div>
      </div>

      {/* Artist Portfolio designs title */}
      <h2 style={{
        fontFamily: 'var(--font-display)',
        fontSize: '1.8rem',
        fontWeight: 800,
        marginBottom: '28px',
        display: 'flex',
        alignItems: 'center',
        gap: '12px'
      }}>
        <span>Creative Catalogue</span>
        <span style={{
          fontSize: '0.85rem',
          color: 'var(--text-muted)',
          background: 'rgba(255,255,255,0.05)',
          padding: '4px 12px',
          borderRadius: '12px',
          fontWeight: 600
        }}>
          {products.length} Designs
        </span>
      </h2>

      {/* Grid of designs */}
      <div className="product-grid">
        {products.map((product) => (
          <ProductCard key={product._id} product={product} />
        ))}
      </div>

    </div>
  );
};

export default Artist;
