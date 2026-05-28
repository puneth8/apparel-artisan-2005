import React, { useState, useEffect, useContext } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import axios from 'axios';
import { CartContext } from '../context/CartContext';
import { AuthContext } from '../context/AuthContext';
import { addItem } from '../store/cartSlice';

const ProductDetails = () => {
  const { id } = useParams();
  const { addToCart } = useContext(CartContext);
  const { isAuthenticated, user } = useContext(AuthContext);
  const dispatch = useDispatch();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Recommendations state
  const [recommendations, setRecommendations] = useState([]);

  // Selector states
  const [selectedImageIdx, setSelectedImageIdx] = useState(0);
  const [selectedSize, setSelectedSize] = useState('');
  const [selectedColor, setSelectedColor] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [addedAnimation, setAddedAnimation] = useState(false);

  // Review submission states
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewSuccess, setReviewSuccess] = useState(null);
  const [reviewError, setReviewError] = useState(null);

  useEffect(() => {
    fetchProductDetails();
  }, [id]);

  const fetchProductDetails = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const res = await axios.get(`/api/products/${id}`);
      if (res.data && res.data.success) {
        const prod = res.data.product;
        setProduct(prod);
        // Default select first available variations
        if (prod.sizes && prod.sizes.length > 0) setSelectedSize(prod.sizes[0]);
        if (prod.colors && prod.colors.length > 0) setSelectedColor(prod.colors[0]);
        
        // Fetch matching recommendations
        fetchRecommendations(prod);
      }
    } catch (err) {
      console.error('Error fetching product details:', err.message);
      setError('Product details could not be loaded.');
    } finally {
      setLoading(false);
    }
  };

  const fetchRecommendations = async (currentProd) => {
    try {
      const res = await axios.get('/api/products');
      if (res.data && res.data.success) {
        // Recommend items from different categories to complete the look, excluding this item
        const matches = res.data.products.filter(
          p => p._id !== currentProd._id && p.category !== currentProd.category
        );
        setRecommendations(matches.slice(0, 3)); // show top 3 recommendations
      }
    } catch (err) {
      console.error('Error fetching recommendations:', err.message);
    }
  };

  const handleAddToCart = () => {
    if (!product) return;

    addToCart(product, selectedSize, selectedColor, quantity);
    
    // Synchronize global Redux store cart
    dispatch(addItem(product));
    
    // Trigger button micro-animation state
    setAddedAnimation(true);
    setTimeout(() => {
      setAddedAnimation(false);
    }, 1800);
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!reviewComment) {
      setReviewError('Please write a review comment.');
      return;
    }

    try {
      setSubmittingReview(true);
      setReviewError(null);
      setReviewSuccess(null);

      const res = await axios.post(`/api/products/${product._id}/reviews`, {
        rating: Number(reviewRating),
        comment: reviewComment
      });

      if (res.data && res.data.success) {
        setReviewSuccess('Thank you! Your review has been submitted successfully.');
        setReviewComment('');
        
        // Update product reviews locally in state to update average immediately
        setProduct(prev => ({
          ...prev,
          reviews: res.data.reviews,
          ratingsAverage: res.data.ratingsAverage
        }));
      }
    } catch (err) {
      console.error(err);
      setReviewError(err.response?.data?.message || 'Failed to submit review.');
    } finally {
      setSubmittingReview(false);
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
          borderTopColor: 'var(--accent-cyan)',
          borderRadius: '50%',
          animation: 'spin-slow 1s linear infinite'
        }}></div>
        Loading product particulars...
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="container" style={{ padding: '60px 24px', textAlign: 'center' }}>
        <div className="glass-panel" style={{ padding: '40px', maxWidth: '500px', margin: '0 auto' }}>
          <p style={{ color: 'var(--accent-pink)', fontSize: '1.1rem', marginBottom: '20px' }}>
            {error || 'The requested apparel product is not available.'}
          </p>
          <Link to="/" className="btn-primary">Return to Catalog</Link>
        </div>
      </div>
    );
  }

  // Inventory validation checks size-by-size
  const sizesStock = product.sizesStock || { S: 10, M: 10, L: 10, XL: 10, 'One Size': 20 };
  const currentSelectedStock = selectedSize ? (sizesStock[selectedSize] !== undefined ? sizesStock[selectedSize] : 10) : 10;
  const isOutOfStock = currentSelectedStock <= 0;

  return (
    <div className="container animate-fade-in" style={{ paddingBottom: '80px', paddingTop: '20px' }}>
      
      {/* Back button */}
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

      {/* Main product showcase split layout */}
      <div className="product-detail-layout">
        
        {/* Left Side: Images Viewer Section */}
        <div className="product-image-section">
          <div className="main-image-container glass-panel">
            <img 
              src={product.images[selectedImageIdx]} 
              alt={product.title} 
              className="main-image"
            />
          </div>
          
          {/* Thumbnails row if multiple images exist */}
          {product.images.length > 1 && (
            <div className="thumbnail-row">
              {product.images.map((img, idx) => (
                <div 
                  key={idx}
                  onClick={() => setSelectedImageIdx(idx)}
                  className={`thumbnail-wrapper ${selectedImageIdx === idx ? 'active' : ''}`}
                >
                  <img src={img} alt={`Thumbnail ${idx}`} className="thumbnail-img" />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right Side: Configuration & Buy Options */}
        <div className="product-info-section">
          
          {/* Badges and tags */}
          <div style={{ display: 'flex', gap: '10px', marginBottom: '12px', alignItems: 'center' }}>
            <span className="badge-category">{product.category}</span>
            {product.featured && <span className="badge-featured">Featured Release</span>}
          </div>

          <h2 style={{
            fontFamily: 'var(--font-display)',
            fontSize: '2.5rem',
            fontWeight: 800,
            lineHeight: 1.2,
            marginBottom: '6px'
          }}>{product.title}</h2>

          {/* Average Rating Display */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px', fontSize: '0.9rem' }}>
            {product.ratingsAverage > 0 ? (
              <>
                <span style={{ color: 'var(--accent-gold)', fontSize: '1.1rem' }}>★</span>
                <span style={{ color: 'var(--text-white)', fontWeight: 700 }}>{product.ratingsAverage.toFixed(1)}</span>
                <span style={{ color: 'var(--text-muted)' }}>({product.reviews?.length || 0} reviews)</span>
              </>
            ) : (
              <>
                <span style={{ color: 'var(--accent-cyan)' }}>★</span>
                <span style={{ color: 'var(--text-muted)', fontWeight: 600 }}>Unreviewed New Release</span>
              </>
            )}
            <span style={{ color: 'var(--border-light)' }}>|</span>
            <span>Designed by <Link to={`/artist/${encodeURIComponent(product.artist.name)}`} style={{ color: 'var(--accent-cyan)', fontWeight: 700 }}>{product.artist.name}</Link></span>
          </div>

          {/* Pricing tag */}
          <div className="product-price-row">
            <span style={{ color: 'var(--text-white)' }}>
              ${product.price.toFixed(2)}
            </span>
            <span style={{ 
              fontSize: '0.85rem', 
              color: isOutOfStock ? 'var(--accent-pink)' : 'var(--accent-cyan)', 
              border: `1px solid ${isOutOfStock ? 'rgba(244, 63, 94, 0.25)' : 'rgba(0, 240, 255, 0.2)'}`,
              padding: '4px 10px',
              borderRadius: '20px',
              fontWeight: 600,
              background: isOutOfStock ? 'rgba(244, 63, 94, 0.05)' : 'rgba(0, 240, 255, 0.05)'
            }}>
              {isOutOfStock ? 'Temporarily Out of Stock' : `${currentSelectedStock} Units Available`}
            </span>
          </div>

          {/* Detailed Info Description */}
          <p className="product-desc">{product.description}</p>

          <div style={{ borderTop: '1px solid var(--border-light)', paddingTop: '24px', marginTop: '12px' }}>
            
            {/* Color Circle selection */}
            {product.colors && product.colors.length > 0 && (
              <div style={{ marginBottom: '20px' }}>
                <h4 className="selector-title">Select Color</h4>
                <div className="options-row">
                  {product.colors.map((color) => (
                    <button
                      key={color}
                      onClick={() => setSelectedColor(color)}
                      className={`color-circle ${selectedColor === color ? 'selected' : ''}`}
                      style={{ backgroundColor: color }}
                      title={color}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Size Box selectors */}
            {product.sizes && product.sizes.length > 0 && (
              <div style={{ marginBottom: '24px' }}>
                <h4 className="selector-title">Select Size</h4>
                <div className="options-row">
                  {product.sizes.map((size) => {
                    const isSizeOutOfStock = sizesStock[size] <= 0;
                    return (
                      <button
                        key={size}
                        onClick={() => {
                          setSelectedSize(size);
                          setQuantity(1); // reset qty to 1
                        }}
                        className={`size-box ${selectedSize === size ? 'selected' : ''}`}
                        style={{
                          opacity: isSizeOutOfStock ? 0.45 : 1,
                          borderStyle: isSizeOutOfStock ? 'dashed' : 'solid',
                          position: 'relative'
                        }}
                        title={isSizeOutOfStock ? `${size} (Out of Stock)` : `${size}`}
                      >
                        {size}
                        {isSizeOutOfStock && (
                          <span style={{
                            position: 'absolute',
                            width: '100%',
                            height: '1px',
                            background: 'var(--accent-pink)',
                            transform: 'rotate(-15deg)',
                            top: '50%',
                            left: 0
                          }} />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Quantity Selector + Add to Cart block */}
            <div style={{ display: 'flex', gap: '20px', alignItems: 'center', flexWrap: 'wrap' }}>
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                <h4 className="selector-title">Quantity</h4>
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  background: 'rgba(13, 9, 20, 0.5)',
                  border: '1px solid var(--border-light)',
                  borderRadius: '30px',
                  padding: '4px 8px',
                  width: '120px',
                  justifyContent: 'space-between',
                  opacity: isOutOfStock ? 0.4 : 1
                }}>
                  <button 
                    disabled={isOutOfStock}
                    onClick={() => setQuantity(prev => Math.max(1, prev - 1))}
                    style={{ cursor: isOutOfStock ? 'not-allowed' : 'pointer', padding: '4px 10px', fontSize: '1.1rem', fontWeight: 'bold', color: 'var(--text-silver)' }}
                  >
                    -
                  </button>
                  <span style={{ fontSize: '1rem', fontWeight: 'bold' }}>{quantity}</span>
                  <button 
                    disabled={isOutOfStock || quantity >= currentSelectedStock}
                    onClick={() => setQuantity(prev => prev + 1)}
                    style={{ cursor: (isOutOfStock || quantity >= currentSelectedStock) ? 'not-allowed' : 'pointer', padding: '4px 10px', fontSize: '1.1rem', fontWeight: 'bold', color: 'var(--text-silver)' }}
                  >
                    +
                  </button>
                </div>
              </div>

              {/* Action Button */}
              <div style={{ flexGrow: 1, display: 'flex', alignItems: 'flex-end', height: '100%', paddingTop: '22px' }}>
                <button
                  onClick={handleAddToCart}
                  disabled={isOutOfStock}
                  className="btn-primary"
                  style={{
                    width: '100%',
                    padding: '14px 28px',
                    borderRadius: '30px',
                    cursor: isOutOfStock ? 'not-allowed' : 'pointer',
                    background: isOutOfStock 
                      ? 'rgba(255, 255, 255, 0.05)' 
                      : addedAnimation 
                        ? 'linear-gradient(135deg, hsl(142, 70%, 45%) 0%, hsl(142, 60%, 35%) 100%)' 
                        : undefined,
                    color: isOutOfStock ? 'var(--text-muted)' : undefined,
                    border: isOutOfStock ? '1px solid var(--border-light)' : undefined,
                    boxShadow: isOutOfStock ? 'none' : addedAnimation ? '0 4px 15px rgba(22, 163, 74, 0.35)' : undefined
                  }}
                >
                  {isOutOfStock ? (
                    'Out of Stock'
                  ) : addedAnimation ? (
                    'Added to Cart ✓'
                  ) : (
                    'Add to Shopping Cart'
                  )}
                </button>
              </div>
            </div>

          </div>

          {/* Independent Artist Signature box */}
          {product.artist && (
            <div className="artist-bio-panel glass-panel animate-fade-in" style={{ transition: 'none' }}>
              <Link to={`/artist/${encodeURIComponent(product.artist.name)}`}>
                <img 
                  src={product.artist.image} 
                  alt={product.artist.name} 
                  className="artist-avatar"
                  style={{ transition: 'transform 0.2s' }}
                  onMouseEnter={(e) => e.target.style.transform = 'scale(1.08)'}
                  onMouseLeave={(e) => e.target.style.transform = 'scale(1)'}
                />
              </Link>
              <div className="artist-details">
                <Link to={`/artist/${encodeURIComponent(product.artist.name)}`} className="artist-name" style={{ color: 'var(--text-white)', hover: { color: 'var(--accent-cyan)' } }}>
                  {product.artist.name}
                </Link>
                <span style={{ fontSize: '0.65rem', color: 'var(--accent-cyan)', textTransform: 'uppercase', fontWeight: 700, letterSpacing: '0.5px' }}>
                  Independent Apparel Artisan
                </span>
                <p className="artist-bio">{product.artist.bio || "Crafting visually captivating graphics for Apparel Artisan."}</p>
              </div>
            </div>
          )}

        </div>

      </div>

      {/* SECTION 2: "Complete the Look" Coordinate Recommendations */}
      {recommendations.length > 0 && (
        <div style={{ marginTop: '64px', borderTop: '1px solid var(--border-light)', paddingTop: '48px' }}>
          <h3 style={{
            fontFamily: 'var(--font-display)',
            fontSize: '1.8rem',
            fontWeight: 800,
            marginBottom: '8px'
          }}>
            <span className="gradient-text">Complete the Look</span>
          </h3>
          <p style={{ color: 'var(--text-muted)', marginBottom: '32px', fontSize: '0.95rem' }}>
            These coordinate accessories and graphic designs pair excellently with this item:
          </p>

          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))',
            gap: '30px'
          }}>
            {recommendations.map((rec) => (
              <div key={rec._id} className="glass-panel" style={{
                padding: '16px',
                display: 'flex',
                gap: '16px',
                alignItems: 'center'
              }}>
                <img 
                  src={rec.images[0]} 
                  alt={rec.title} 
                  style={{
                    width: '70px',
                    height: '80px',
                    borderRadius: '8px',
                    objectFit: 'cover',
                    border: '1px solid var(--border-light)'
                  }}
                />
                
                <div style={{ flex: 1, minWidth: 0 }}>
                  <h4 style={{ 
                    fontSize: '0.95rem', 
                    fontWeight: 700, 
                    whiteSpace: 'nowrap', 
                    overflow: 'hidden', 
                    textOverflow: 'ellipsis' 
                  }}>
                    <Link to={`/product/${rec._id}`} style={{ color: 'var(--text-white)' }}>
                      {rec.title}
                    </Link>
                  </h4>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', display: 'block', margin: '2px 0 6px' }}>
                    {rec.category}
                  </span>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '0.95rem', fontWeight: 800, color: 'var(--accent-cyan)' }}>
                      ${rec.price.toFixed(2)}
                    </span>
                    <Link 
                      to={`/product/${rec._id}`} 
                      className="btn-accent" 
                      style={{ padding: '6px 12px', fontSize: '0.7rem', borderRadius: '15px' }}
                    >
                      View
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SECTION 3: Customer Reviews Feed & Submission Form */}
      <div style={{ marginTop: '64px', borderTop: '1px solid var(--border-light)', paddingTop: '48px' }}>
        <div style={{
          display: 'grid',
          gridTemplateColumns: '1.2fr 0.8fr',
          gap: '48px',
          alignItems: 'start'
        }}>
          
          {/* Left Block: Reviews List */}
          <div>
            <h3 style={{
              fontFamily: 'var(--font-display)',
              fontSize: '1.8rem',
              fontWeight: 800,
              marginBottom: '28px'
            }}>
              Customer Review Feed ({product.reviews?.length || 0})
            </h3>

            {(!product.reviews || product.reviews.length === 0) ? (
              <div style={{
                padding: '40px',
                textAlign: 'center',
                background: 'rgba(255,255,255,0.01)',
                borderRadius: '12px',
                border: '1px dashed var(--border-light)'
              }}>
                <span style={{ fontSize: '2rem', display: 'block', marginBottom: '10px' }}>💬</span>
                <p style={{ color: 'var(--text-silver)', fontSize: '0.95rem', marginBottom: '4px' }}>No reviews posted for this design yet.</p>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>Be the first verified customer to share your style review!</p>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                {product.reviews.map((rev, idx) => (
                  <div key={rev._id || idx} className="glass-panel animate-fade-in" style={{ padding: '20px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                      <strong style={{ fontSize: '0.95rem', color: 'var(--text-white)' }}>
                        @{rev.username}
                      </strong>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                        {new Date(rev.createdAt).toLocaleDateString(undefined, { dateStyle: 'medium' })}
                      </span>
                    </div>

                    {/* Star Rating Badge */}
                    <div style={{ display: 'flex', gap: '2px', marginBottom: '8px' }}>
                      {Array.from({ length: 5 }).map((_, starIdx) => (
                        <span 
                          key={starIdx} 
                          style={{ 
                            color: starIdx < rev.rating ? 'var(--accent-gold)' : 'var(--bg-deep)',
                            fontSize: '0.9rem' 
                          }}
                        >
                          ★
                        </span>
                      ))}
                    </div>

                    <p style={{ fontSize: '0.9rem', color: 'var(--text-silver)', lineHeight: 1.5 }}>
                      "{rev.comment}"
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Right Block: Write Review Form (Locked behind auth) */}
          <div className="glass-panel" style={{ padding: '28px' }}>
            <h4 style={{ fontFamily: 'var(--font-display)', fontSize: '1.3rem', fontWeight: 700, marginBottom: '16px' }}>
              Share Your Style Review
            </h4>

            {isAuthenticated ? (
              <form onSubmit={handleReviewSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                
                {reviewSuccess && (
                  <p style={{ color: 'rgb(74, 222, 128)', fontSize: '0.85rem', background: 'rgba(34, 197, 94, 0.1)', padding: '10px', borderRadius: '8px', border: '1px solid rgba(34, 197, 94, 0.2)' }}>
                    {reviewSuccess}
                  </p>
                )}

                {reviewError && (
                  <p style={{ color: 'var(--accent-pink)', fontSize: '0.85rem', background: 'rgba(244, 63, 94, 0.1)', padding: '10px', borderRadius: '8px', border: '1px solid rgba(244, 63, 94, 0.2)' }}>
                    {reviewError}
                  </p>
                )}

                {/* Rating selection */}
                <div>
                  <label className="form-label" style={{ fontSize: '0.75rem' }}>Your Rating Score</label>
                  <div style={{ display: 'flex', gap: '8px', marginTop: '6px' }}>
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setReviewRating(star)}
                        style={{
                          fontSize: '1.6rem',
                          cursor: 'pointer',
                          color: star <= reviewRating ? 'var(--accent-gold)' : 'var(--bg-deep)',
                          transition: 'transform 0.1s'
                        }}
                        onMouseEnter={(e) => e.target.style.transform = 'scale(1.15)'}
                        onMouseLeave={(e) => e.target.style.transform = 'scale(1)'}
                      >
                        ★
                      </button>
                    ))}
                  </div>
                </div>

                {/* Comment Entry */}
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label" style={{ fontSize: '0.75rem' }}>Style Comments</label>
                  <textarea
                    placeholder="Describe the apparel fit, graphics quality, and packaging..."
                    value={reviewComment}
                    onChange={(e) => setReviewComment(e.target.value)}
                    required
                    className="form-input"
                    style={{ minHeight: '80px', resize: 'vertical', fontSize: '0.85rem', padding: '10px' }}
                  />
                </div>

                <button
                  type="submit"
                  disabled={submittingReview}
                  className="btn-accent"
                  style={{ width: '100%', padding: '10px', borderRadius: '20px', fontSize: '0.85rem' }}
                >
                  {submittingReview ? 'Submitting review...' : 'Submit Style Review'}
                </button>
              </form>
            ) : (
              <div style={{ textAlign: 'center', padding: '12px', background: 'rgba(255,255,255,0.02)', borderRadius: '8px', border: '1px dashed var(--border-light)' }}>
                <p style={{ color: 'var(--text-silver)', fontSize: '0.85rem', marginBottom: '12px' }}>
                  Please sign in to write comments and share reviews.
                </p>
                <Link to="/login" className="btn-primary" style={{ padding: '8px 16px', fontSize: '0.8rem' }}>
                  Sign In to Rate
                </Link>
              </div>
            )}
          </div>

        </div>
      </div>

    </div>
  );
};

export default ProductDetails;
