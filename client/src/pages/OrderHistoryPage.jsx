import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';

const OrderHistoryPage = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchUserOrders = async () => {
      try {
        setLoading(true);
        setError(null);

        const res = await axios.get('/api/orders/myorders');
        if (res.data && res.data.success) {
          setOrders(res.data.orders);
        } else {
          setOrders([]);
        }
      } catch (err) {
        console.error('Error fetching user orders:', err.message);
        setError('Could not load your orders. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    fetchUserOrders();
  }, []);

  const getStatusStyle = (status) => {
    switch (status) {
      case 'Processing':
      case 'Pending':
        return { color: 'hsl(190, 100%, 45%)', background: 'rgba(0, 240, 255, 0.1)', border: '1px solid rgba(0, 240, 255, 0.25)' };
      case 'Shipped':
        return { color: 'hsl(263, 90%, 75%)', background: 'rgba(139, 92, 246, 0.1)', border: '1px solid rgba(139, 92, 246, 0.25)' };
      case 'Out for Delivery':
        return { color: 'var(--accent-gold)', background: 'rgba(245, 176, 65, 0.1)', border: '1px solid rgba(245, 176, 65, 0.25)' };
      case 'Delivered':
        return { color: 'hsl(142, 70%, 45%)', background: 'rgba(34, 197, 94, 0.1)', border: '1px solid rgba(34, 197, 94, 0.25)' };
      default:
        return { color: 'var(--text-silver)', background: 'rgba(255, 255, 255, 0.05)', border: '1px solid var(--border-light)' };
    }
  };

  return (
    <div className="container animate-fade-in" style={{ paddingBottom: '80px', paddingTop: '20px', maxWidth: '900px' }}>

      {/* Back to Profile breadcrumb */}
      <div style={{ marginBottom: '28px' }}>
        <Link
          to="/profile"
          style={{
            display: 'inline-flex', alignItems: 'center', gap: '6px',
            fontSize: '0.85rem', color: 'var(--text-muted)',
            transition: 'var(--transition-fast)',
            padding: '6px 0'
          }}
          className="footer-hover-link"
        >
          ← Back to My Profile
        </Link>
      </div>

      {/* Page Header */}
      <div style={{ marginBottom: '36px' }}>
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '2.4rem', fontWeight: 800, marginBottom: '8px' }}>
          <span className="gradient-text">Order History</span>
        </h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>
          Track and review all your past purchases and deliveries.
        </p>
      </div>

      {/* Loading Spinner */}
      {loading && (
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          minHeight: '220px', color: 'var(--text-silver)', gap: '12px'
        }}>
          <div style={{
            width: '22px', height: '22px',
            border: '3px solid var(--border-light)',
            borderTopColor: 'var(--accent-purple)',
            borderRadius: '50%',
            animation: 'spin-slow 1s linear infinite',
          }} />
          Loading your orders...
        </div>
      )}

      {/* Error State */}
      {!loading && error && (
        <div className="glass-panel" style={{ padding: '32px', textAlign: 'center' }}>
          <p style={{ color: 'var(--accent-pink)', fontSize: '1rem', marginBottom: '16px' }}>{error}</p>
          <button onClick={() => window.location.reload()} className="btn-secondary">
            Try Again
          </button>
        </div>
      )}

      {/* Empty State */}
      {!loading && !error && orders.length === 0 && (
        <div className="glass-panel" style={{ padding: '60px 40px', textAlign: 'center' }}>
          <span style={{ fontSize: '3rem', display: 'block', marginBottom: '16px' }}>📦</span>
          <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.4rem', marginBottom: '10px', color: 'var(--text-white)' }}>
            No orders yet
          </h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '28px' }}>
            Looks like you haven't placed any orders. Start shopping!
          </p>
          <Link to="/" className="btn-primary">Browse Products</Link>
        </div>
      )}

      {/* Orders List */}
      {!loading && !error && orders.length > 0 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>

          {/* Summary badge */}
          <div style={{
            display: 'flex', alignItems: 'center', gap: '10px',
            padding: '10px 16px',
            background: 'rgba(139,92,246,0.06)',
            border: '1px solid rgba(139,92,246,0.15)',
            borderRadius: '10px',
            fontSize: '0.85rem',
            color: 'var(--text-muted)'
          }}>
            <span style={{ color: 'var(--accent-purple)', fontWeight: 700, fontSize: '1rem' }}>
              {orders.length}
            </span>
            order{orders.length !== 1 ? 's' : ''} found in your account
          </div>

          {orders.map((order) => {
            const statusStyles = getStatusStyle(order.status);
            const trackingSteps = [
              { label: 'Order Confirmed', step: 'Processing', icon: '✅' },
              { label: 'Shipped', step: 'Shipped', icon: '📦' },
              { label: 'Out for Delivery', step: 'Out for Delivery', icon: '🚚' },
              { label: 'Delivered', step: 'Delivered', icon: '🏠' },
            ];

            const stepIndex = ['Processing', 'Pending'].includes(order.status) ? 0
              : order.status === 'Shipped' ? 1
              : order.status === 'Out for Delivery' ? 2
              : order.status === 'Delivered' ? 3 : 0;

            const progressPercent = stepIndex === 0 ? 0 : stepIndex === 1 ? 33.3 : stepIndex === 2 ? 66.6 : 100;

            return (
              <div key={order._id} className="glass-panel glass-panel-glow" style={{ padding: '28px' }}>

                {/* Order Header Row */}
                <div style={{
                  display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                  borderBottom: '1px solid var(--border-light)',
                  paddingBottom: '18px', marginBottom: '22px',
                  flexWrap: 'wrap', gap: '12px'
                }}>
                  <div>
                    <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', display: 'block', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '4px' }}>Order ID</span>
                    <strong style={{ fontSize: '0.88rem', color: 'var(--accent-cyan)', fontFamily: 'monospace' }}>#{order._id}</strong>
                  </div>
                  <div style={{ textAlign: 'center' }}>
                    <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', display: 'block', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '4px' }}>Date Purchased</span>
                    <strong style={{ fontSize: '0.88rem', color: 'var(--text-silver)' }}>
                      {new Date(order.createdAt || order.orderDate).toLocaleDateString(undefined, { dateStyle: 'medium' })}
                    </strong>
                  </div>
                  <span style={{
                    display: 'inline-block', padding: '5px 14px', borderRadius: '20px',
                    fontSize: '0.78rem', fontWeight: 700,
                    backgroundColor: statusStyles.background,
                    color: statusStyles.color,
                    border: statusStyles.border,
                    letterSpacing: '0.3px'
                  }}>
                    {order.status}
                  </span>
                </div>

                {/* Product Items */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginBottom: '22px' }}>
                  {order.items && order.items.map((item, idx) => (
                    <div key={item._id || idx} style={{
                      display: 'flex', gap: '14px', alignItems: 'center',
                      justifyContent: 'space-between', padding: '12px',
                      background: 'rgba(255,255,255,0.02)', borderRadius: '10px',
                      border: '1px solid var(--border-light)'
                    }}>
                      <div style={{ display: 'flex', gap: '14px', alignItems: 'center' }}>
                        <img
                          src={item.image || 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=200'}
                          alt={item.title || item.name}
                          style={{
                            width: '60px', height: '60px', borderRadius: '10px',
                            objectFit: 'cover', border: '1px solid var(--border-light)',
                            background: 'rgba(13,9,20,0.4)', flexShrink: 0
                          }}
                        />
                        <div>
                          <strong style={{ fontSize: '0.95rem', color: 'var(--text-white)', display: 'block' }}>
                            {item.title || item.name || 'Artisan Apparel'}
                          </strong>
                          <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '4px', display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                            <span>Size: <strong style={{ color: 'var(--text-silver)' }}>{item.size || 'M'}</strong></span>
                            {item.color && (
                              <>
                                <span>•</span>
                                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                                  Color:
                                  <span style={{
                                    width: '12px', height: '12px', borderRadius: '50%',
                                    backgroundColor: item.color, display: 'inline-block',
                                    border: '1px solid var(--border-light)', verticalAlign: 'middle'
                                  }} />
                                </span>
                              </>
                            )}
                            <span>• Qty: <strong style={{ color: 'var(--text-silver)' }}>{item.quantity}</strong></span>
                          </div>
                        </div>
                      </div>
                      <div style={{ textAlign: 'right', flexShrink: 0 }}>
                        <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block' }}>
                          {item.quantity} × ${(item.price || item.priceAtPurchase || 0).toFixed(2)}
                        </span>
                        <strong style={{ fontSize: '0.95rem', color: 'var(--text-white)' }}>
                          ${((item.price || item.priceAtPurchase || 0) * item.quantity).toFixed(2)}
                        </strong>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Shipping + Totals Row */}
                {order.shippingAddress && (
                  <div style={{
                    display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start',
                    flexWrap: 'wrap', gap: '16px',
                    background: 'rgba(255,255,255,0.01)',
                    border: '1px dashed var(--border-light)',
                    borderRadius: '12px', padding: '16px',
                    marginBottom: '24px'
                  }}>
                    <div>
                      <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px', display: 'block', marginBottom: '6px' }}>
                        Deliver To
                      </span>
                      <address style={{ fontStyle: 'normal', fontSize: '0.85rem', color: 'var(--text-silver)', lineHeight: 1.5 }}>
                        <strong style={{ color: 'var(--text-white)' }}>{order.shippingAddress?.name || 'Customer'}</strong><br />
                        {order.shippingAddress?.street || order.shippingAddress?.address || ''}{order.shippingAddress?.city ? `, ${order.shippingAddress.city}` : ''}{order.shippingAddress?.country ? `, ${order.shippingAddress.country}` : ''}
                      </address>
                    </div>
                    <div style={{ textAlign: 'right', minWidth: '160px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', gap: '24px', fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: '4px' }}>
                        <span>Subtotal:</span>
                        <span>${(order.subtotal || 0).toFixed(2)}</span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', gap: '24px', fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: '8px' }}>
                        <span>Shipping:</span>
                        <span>{order.shippingPrice === 0 ? '🆓 FREE' : `$${(order.shippingPrice || 7.99).toFixed(2)}`}</span>
                      </div>
                      <div style={{
                        display: 'flex', justifyContent: 'space-between', gap: '24px',
                        fontSize: '1rem', fontWeight: 800, color: 'var(--accent-cyan)',
                        borderTop: '1px solid var(--border-light)', paddingTop: '8px'
                      }}>
                        <span>Total:</span>
                        <span>${(order.totalAmount || order.total || 0).toFixed(2)}</span>
                      </div>
                    </div>
                  </div>
                )}

                {/* 4-Step Tracking Timeline */}
                <div style={{ position: 'relative', paddingTop: '24px' }}>
                  <p style={{ fontSize: '0.72rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '18px' }}>
                    Tracking Progress
                  </p>

                  {/* Background track */}
                  <div style={{
                    position: 'absolute', top: '57px', left: '4%', right: '4%',
                    height: '3px', background: 'rgba(255,255,255,0.06)', zIndex: 1, borderRadius: '2px'
                  }} />
                  {/* Progress fill */}
                  <div style={{
                    position: 'absolute', top: '57px', left: '4%',
                    width: `${progressPercent}%`, height: '3px',
                    background: 'linear-gradient(90deg, var(--accent-cyan), var(--accent-purple))',
                    zIndex: 2, borderRadius: '2px', transition: 'width 0.8s ease'
                  }} />

                  {/* Step nodes */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', position: 'relative', zIndex: 3 }}>
                    {trackingSteps.map((stepInfo, idx) => {
                      const isReached =
                        (idx === 0) ||
                        (idx === 1 && !['Processing', 'Pending'].includes(order.status)) ||
                        (idx === 2 && !['Processing', 'Pending', 'Shipped'].includes(order.status)) ||
                        (idx === 3 && order.status === 'Delivered');

                      const isCurrent = idx === stepIndex;
                      const isOutForDelivery = stepInfo.step === 'Out for Delivery';

                      return (
                        <div key={idx} style={{
                          display: 'flex', flexDirection: 'column', alignItems: 'center',
                          width: '24%'
                        }}>
                          {/* Dot Node */}
                          <div style={{
                            width: '24px', height: '24px', borderRadius: '50%',
                            backgroundColor: isReached
                              ? (isOutForDelivery && isCurrent ? 'rgba(245,176,65,0.2)' : 'var(--accent-purple)')
                              : 'var(--bg-deep)',
                            border: isReached
                              ? `2px solid ${isCurrent && isOutForDelivery ? 'var(--accent-gold)' : 'var(--accent-cyan)'}`
                              : '2px solid var(--border-light)',
                            boxShadow: isReached
                              ? (isCurrent && isOutForDelivery ? '0 0 12px rgba(245,176,65,0.4)' : 'var(--shadow-cyan-glow)')
                              : 'none',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            transition: 'all 0.4s ease',
                            marginBottom: '10px'
                          }}>
                            {isReached && (
                              <div style={{
                                width: '8px', height: '8px', borderRadius: '50%',
                                backgroundColor: isCurrent && isOutForDelivery ? 'var(--accent-gold)' : '#fff'
                              }} />
                            )}
                          </div>

                          <span style={{
                            fontSize: '0.72rem', fontWeight: isReached ? 700 : 500,
                            color: isReached
                              ? (isCurrent && isOutForDelivery ? 'var(--accent-gold)' : 'var(--text-white)')
                              : 'var(--text-muted)',
                            textAlign: 'center', lineHeight: 1.3,
                            marginBottom: '4px'
                          }}>
                            {stepInfo.icon} {stepInfo.label}
                          </span>

                          <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)', textAlign: 'center' }}>
                            {isReached
                              ? new Date(order.createdAt || order.orderDate).toLocaleDateString(undefined, { dateStyle: 'short' })
                              : 'Pending'}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>

              </div>
            );
          })}
        </div>
      )}

    </div>
  );
};

export default OrderHistoryPage;
