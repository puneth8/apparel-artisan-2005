import React from 'react';
import { useLocation, Link, Navigate } from 'react-router-dom';

const CheckoutSuccess = () => {
  const location = useLocation();
  const order = location.state?.order;

  // If no order data exists, redirect to home
  if (!order) {
    return <Navigate to="/" replace />;
  }

  return (
    <div className="container animate-fade-in" style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: '80vh',
      paddingTop: '40px',
      paddingBottom: '80px'
    }}>
      
      <div className="glass-panel" style={{
        width: '100%',
        maxWidth: '650px',
        padding: '40px',
        textAlign: 'center',
        position: 'relative'
      }}>
        
        {/* Animated Celebration checkmark */}
        <div style={{
          width: '72px',
          height: '72px',
          borderRadius: '50%',
          background: 'rgba(34, 197, 94, 0.1)',
          border: '2px solid rgb(34, 197, 94)',
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '2.5rem',
          color: 'rgb(34, 197, 94)',
          marginBottom: '24px',
          animation: 'pulseGlow 2s infinite'
        }}>
          ✓
        </div>

        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '2.4rem', fontWeight: 800, marginBottom: '12px' }}>
          <span className="gradient-text">Design Secured!</span>
        </h1>
        
        <p style={{ color: 'var(--text-silver)', fontSize: '1rem', marginBottom: '32px', maxWidth: '450px', margin: '0 auto 36px' }}>
          Thank you for supporting independent artists. Your simulated order has been registered successfully.
        </p>

        {/* Order Details Invoice Sheet */}
        <div style={{
          background: 'rgba(13, 9, 20, 0.4)',
          border: '1px solid var(--border-light)',
          borderRadius: '16px',
          padding: '24px',
          textAlign: 'left',
          marginBottom: '32px'
        }}>
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            borderBottom: '1px solid var(--border-light)',
            paddingBottom: '16px',
            marginBottom: '16px'
          }}>
            <div>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', display: 'block' }}>Order Reference</span>
              <strong style={{ fontSize: '0.95rem', color: 'var(--accent-cyan)' }}>#{order._id}</strong>
            </div>
            <div style={{ textAlign: 'right' }}>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', display: 'block' }}>Order Date</span>
              <strong style={{ fontSize: '0.95rem', color: 'var(--text-silver)' }}>
                {new Date(order.createdAt).toLocaleDateString(undefined, { dateStyle: 'medium' })}
              </strong>
            </div>
          </div>

          {/* Purchased Items List */}
          <h4 style={{ fontSize: '0.8rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '16px' }}>
            Purchased Apparel Design
          </h4>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginBottom: '24px' }}>
            {order.items && order.items.map((item, idx) => (
              <div key={item._id || idx} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px' }}>
                <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                  <img 
                    src={item.image || 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=600'} 
                    alt={item.title} 
                    style={{
                      width: '44px',
                      height: '44px',
                      borderRadius: '6px',
                      objectFit: 'cover',
                      border: '1px solid var(--border-light)',
                      background: 'rgba(13, 9, 20, 0.4)'
                    }} 
                  />
                  <div>
                    <strong style={{ fontSize: '0.9rem', color: 'var(--text-white)', display: 'block' }}>
                      {item.title || 'Artisan Custom Apparel'}
                    </strong>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '2px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <span>Size: {item.size || 'M'}</span>
                      {item.color && (
                        <>
                          <span>•</span>
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                            Color: 
                            <span style={{
                              width: '10px',
                              height: '10px',
                              borderRadius: '50%',
                              backgroundColor: item.color,
                              display: 'inline-block',
                              border: '1px solid var(--border-light)'
                            }} />
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                </div>
                
                <div style={{ textAlign: 'right' }}>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block' }}>
                    {item.quantity} × ${(item.price || item.priceAtPurchase || 0).toFixed(2)}
                  </span>
                  <strong style={{ fontSize: '0.9rem', color: 'var(--text-silver)' }}>
                    ${((item.price || item.priceAtPurchase || 0) * item.quantity).toFixed(2)}
                  </strong>
                </div>
              </div>
            ))}
          </div>

          <div style={{
            borderTop: '1px solid var(--border-light)',
            paddingTop: '16px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center'
          }}>
            <span style={{ fontSize: '0.95rem', color: 'var(--text-silver)', fontWeight: 600 }}>Total Charge</span>
            <strong style={{ fontSize: '1.25rem', color: 'var(--accent-cyan)', fontFamily: 'var(--font-display)' }}>
              ${(order.totalAmount || order.total || 0).toFixed(2)}
            </strong>
          </div>

          {/* Destination Address */}
          <div style={{ borderTop: '1px dotted var(--border-light)', marginTop: '20px', paddingTop: '20px' }}>
            <h4 style={{ fontSize: '0.8rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '8px' }}>
              Shipping Destination
            </h4>
            <address style={{ fontStyle: 'normal', fontSize: '0.85rem', color: 'var(--text-silver)', lineHeight: 1.5 }}>
              <strong>{order.shippingAddress?.name || 'Customer'}</strong><br />
              {order.shippingAddress?.street || order.shippingAddress?.address || ''}<br />
              {order.shippingAddress?.city || ''}, {order.shippingAddress?.zipCode || order.shippingAddress?.postalCode || ''}<br />
              {order.shippingAddress?.country || ''}
            </address>
          </div>
        </div>

        {/* Action Controls */}
        <div style={{ display: 'flex', gap: '16px', justifyContent: 'center' }}>
          <Link to="/profile" className="btn-primary">
            View Order Timeline
          </Link>
          <Link to="/" className="btn-secondary">
            Keep Browsing
          </Link>
        </div>

      </div>

    </div>
  );
};

export default CheckoutSuccess;
