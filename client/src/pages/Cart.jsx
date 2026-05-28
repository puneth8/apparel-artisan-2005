import React, { useContext, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import axios from 'axios';
import { CartContext } from '../context/CartContext';
import { AuthContext } from '../context/AuthContext';
import { clearCart as clearCartRedux } from '../store/cartSlice';

/* ─── Payment method helpers ─── */
const PAYMENT_METHODS = [
  {
    id: 'card',
    label: 'Credit / Debit Card',
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="1" y="4" width="22" height="16" rx="2" ry="2"/>
        <line x1="1" y1="10" x2="23" y2="10"/>
      </svg>
    ),
    networks: ['VISA', 'MC', 'RUPAY', 'AMEX'],
  },
  {
    id: 'upi',
    label: 'UPI Payment',
    icon: <span style={{ fontSize: '1.2rem', fontWeight: 800 }}>UPI</span>,
    apps: ['GPay', 'PhonePe', 'Paytm', 'BHIM'],
  },
  {
    id: 'cod',
    label: 'Cash on Delivery',
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>
      </svg>
    ),
  },
];

/* ─── Fake card brand detector ─── */
function detectCardBrand(num) {
  const n = num.replace(/\s/g, '');
  if (/^4/.test(n)) return 'VISA';
  if (/^5[1-5]/.test(n)) return 'MC';
  if (/^3[47]/.test(n)) return 'AMEX';
  if (/^(508[5-9]|6069|607[0-9]|608[0-4]|6521|6522)/.test(n)) return 'RUPAY';
  return null;
}

/* ─── Format card number with spaces ─── */
function formatCardNumber(v) {
  return v.replace(/\D/g, '').slice(0, 16).replace(/(.{4})/g, '$1 ').trim();
}

/* ─── UPI app selection ─── */
const UPI_APPS = [
  { id: 'gpay',     name: 'Google Pay',  color: '#4285F4', emoji: '🔵' },
  { id: 'phonepe',  name: 'PhonePe',     color: '#5F259F', emoji: '🟣' },
  { id: 'paytm',    name: 'Paytm',       color: '#00BAF2', emoji: '🔷' },
  { id: 'bhim',     name: 'BHIM UPI',    color: '#138808', emoji: '🟢' },
];

const Cart = () => {
  const { cart, updateQuantity, removeFromCart, clearCart, subtotal, shippingPrice, total } = useContext(CartContext);
  const { isAuthenticated, user } = useContext(AuthContext);
  const navigate = useNavigate();
  const dispatch = useDispatch();

  /* ─── Checkout steps: 1 = Address, 2 = Payment, 3 = Processing ─── */
  const [step, setStep] = useState(1);

  const [shippingAddress, setShippingAddress] = useState({
    name: user?.firstName ? `${user.firstName} ${user.lastName || ''}`.trim() : user?.name || '',
    street: '',
    city: '',
    state: '',
    zipCode: '',
    country: 'India',
    phone: '',
  });

  /* ─── Payment states ─── */
  const [paymentMethod, setPaymentMethod] = useState('card');
  const [cardData, setCardData] = useState({ number: '', name: '', expiry: '', cvv: '' });
  const [cardFlipped, setCardFlipped] = useState(false);
  const [upiApp, setUpiApp] = useState('gpay');
  const [upiId, setUpiId] = useState('');
  const [upiQrPaid, setUpiQrPaid] = useState(false); // true after QR clicked

  const [checkoutLoading, setCheckoutLoading] = useState(false);
  const [checkoutError, setCheckoutError] = useState(null);

  const FREE_SHIPPING_THRESHOLD = 100;
  const remainingForFreeShipping = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);
  const freeShippingProgress = Math.min(100, (subtotal / FREE_SHIPPING_THRESHOLD) * 100);
  const cardBrand = detectCardBrand(cardData.number);

  /* ─── Handlers ─── */
  const handleAddressChange = (e) => {
    setShippingAddress(p => ({ ...p, [e.target.name]: e.target.value }));
  };

  const handleCardChange = (field, raw) => {
    let value = raw;
    if (field === 'number') value = formatCardNumber(raw);
    if (field === 'expiry') {
      value = raw.replace(/\D/g, '').slice(0, 4);
      if (value.length > 2) value = value.slice(0, 2) + '/' + value.slice(2);
    }
    if (field === 'cvv') value = raw.replace(/\D/g, '').slice(0, 4);
    setCardData(p => ({ ...p, [field]: value }));
  };

  const handleAddressNext = (e) => {
    e.preventDefault();
    setStep(2);
    setCheckoutError(null);
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    if (cart.length === 0) return;

    // UPI → go to QR screen directly (no PIN)
    if (paymentMethod === 'upi') {
      setCheckoutError(null);
      setUpiQrPaid(false);
      setStep(3);
      return;
    }

    setCheckoutLoading(true);
    setCheckoutError(null);
    setStep(3);

    try {
      await new Promise(r => setTimeout(r, 2000));

      const res = await axios.post('/api/orders', {
        shippingAddress: {
          name: shippingAddress.name,
          street: shippingAddress.street,
          city: shippingAddress.city,
          state: shippingAddress.state,
          zipCode: shippingAddress.zipCode,
          country: shippingAddress.country,
          phone: shippingAddress.phone,
        },
        paymentMethod,
      });

      if (res.data && res.data.success) {
        clearCart();
        dispatch(clearCartRedux());
        navigate('/checkout-success', { state: { order: res.data.order, paymentMethod } });
      }
    } catch (err) {
      setCheckoutError(err.response?.data?.message || 'Order failed. Please try again.');
      setStep(2);
    } finally {
      setCheckoutLoading(false);
    }
  };

  /* ─── Called when user clicks the UPI QR ─── */
  const handleQRClick = async () => {
    if (upiQrPaid || checkoutLoading) return;
    setUpiQrPaid(true);
    setCheckoutLoading(true);
    try {
      await new Promise(r => setTimeout(r, 1500));
      const res = await axios.post('/api/orders', {
        shippingAddress: {
          name: shippingAddress.name,
          street: shippingAddress.street,
          city: shippingAddress.city,
          state: shippingAddress.state,
          zipCode: shippingAddress.zipCode,
          country: shippingAddress.country,
          phone: shippingAddress.phone,
        },
        paymentMethod: 'upi',
      });
      if (res.data && res.data.success) {
        clearCart();
        dispatch(clearCartRedux());
        navigate('/checkout-success', { state: { order: res.data.order, paymentMethod: 'upi' } });
      }
    } catch (err) {
      setCheckoutError(err.response?.data?.message || 'Payment failed. Try again.');
      setStep(2);
      setUpiQrPaid(false);
    } finally {
      setCheckoutLoading(false);
    }
  };

  /* ─── Empty cart ─── */
  if (cart.length === 0 && step !== 3) {
    return (
      <div className="container animate-fade-in" style={{ padding: '80px 24px', textAlign: 'center' }}>
        <div className="glass-panel" style={{ padding: '60px 40px', maxWidth: '600px', margin: '0 auto' }}>
          <span style={{ fontSize: '4rem', display: 'block', marginBottom: '20px' }}>🛒</span>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '2rem', marginBottom: '12px' }}>Your Cart is Feeling Light</h2>
          <p style={{ color: 'var(--text-muted)', marginBottom: '32px', fontSize: '0.95rem' }}>
            Browse our catalog to discover beautiful graphic designs from independent artists.
          </p>
          <Link to="/" className="btn-primary">Explore Products</Link>
        </div>
      </div>
    );
  }

  /* ─── Step indicator ─── */
  const StepBar = () => (
    <div style={{ display: 'flex', alignItems: 'center', gap: '0', marginBottom: '32px' }}>
      {['Bag', 'Shipping', 'Payment'].map((label, i) => {
        const num = i + 1;
        const active = step >= num;
        const current = step === num;
        return (
          <React.Fragment key={num}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <div style={{
                width: '30px', height: '30px', borderRadius: '50%',
                background: active ? 'linear-gradient(135deg, var(--accent-purple), var(--accent-cyan))' : 'rgba(255,255,255,0.05)',
                border: current ? '2px solid var(--accent-cyan)' : active ? 'none' : '1px solid var(--border-light)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '0.8rem', fontWeight: 700, color: active ? '#fff' : 'var(--text-muted)',
                boxShadow: active ? 'var(--shadow-cyan-glow)' : 'none',
                transition: 'all 0.3s ease', flexShrink: 0
              }}>{active && step > num ? '✓' : num}</div>
              <span style={{ fontSize: '0.82rem', fontWeight: current ? 700 : 500, color: current ? 'var(--text-white)' : active ? 'var(--text-silver)' : 'var(--text-muted)' }}>
                {label}
              </span>
            </div>
            {i < 2 && <div style={{ flex: 1, height: '2px', margin: '0 10px', background: step > num ? 'linear-gradient(90deg, var(--accent-cyan), var(--accent-purple))' : 'rgba(255,255,255,0.06)', transition: 'background 0.4s' }} />}
          </React.Fragment>
        );
      })}
    </div>
  );

  return (
    <div className="container animate-fade-in" style={{ paddingBottom: '80px', paddingTop: '20px' }}>

      <div className="page-header" style={{ textAlign: 'left', marginBottom: '24px' }}>
        <h1 className="page-title"><span className="gradient-text">Checkout</span></h1>
      </div>

      <StepBar />

      {/* ═══════════════════ PROCESSING OVERLAY ═══════════════════ */}
      {step === 3 && (
        <>
          {/* ── UPI QR Screen ── */}
          {paymentMethod === 'upi' && (
            <div style={{ maxWidth: '460px', margin: '0 auto' }}>
              <div className="glass-panel" style={{ padding: '32px', textAlign: 'center', position: 'relative', overflow: 'hidden' }}>

                {/* Ambient glow */}
                <div style={{ position: 'absolute', top: '-60px', left: '50%', transform: 'translateX(-50%)', width: '300px', height: '200px', background: 'radial-gradient(circle, rgba(0,240,255,0.12) 0%, transparent 70%)', pointerEvents: 'none' }} />

                {/* Header */}
                <div style={{ marginBottom: '20px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px', marginBottom: '6px' }}>
                    <span style={{ fontSize: '1.5rem' }}>{UPI_APPS.find(a => a.id === upiApp)?.emoji || '📲'}</span>
                    <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.4rem', fontWeight: 800 }}>
                      {upiQrPaid ? '✅ Payment Received!' : 'Scan & Pay'}
                    </h3>
                  </div>
                  {!upiQrPaid && (
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.82rem' }}>
                      Use {UPI_APPS.find(a => a.id === upiApp)?.name || 'any UPI app'} to scan this QR and complete payment
                    </p>
                  )}
                </div>

                {/* Amount badge */}
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', background: 'rgba(0,240,255,0.08)', border: '1px solid rgba(0,240,255,0.2)', borderRadius: '30px', padding: '6px 18px', marginBottom: '24px' }}>
                  <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Amount:</span>
                  <strong style={{ color: 'var(--accent-cyan)', fontFamily: 'var(--font-display)', fontSize: '1.15rem' }}>
                    ₹{(total * 83).toFixed(0)}
                  </strong>
                  <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>(≈ ${total.toFixed(2)})</span>
                </div>

                {/* QR Code Box */}
                {!upiQrPaid ? (
                  <div
                    onClick={handleQRClick}
                    title="Click to simulate payment"
                    style={{
                      position: 'relative', display: 'inline-block',
                      cursor: 'pointer', borderRadius: '18px',
                      padding: '14px', marginBottom: '20px',
                      background: '#ffffff',
                      boxShadow: '0 0 40px rgba(0,240,255,0.25), 0 8px 32px rgba(0,0,0,0.5)',
                      transition: 'transform 0.2s ease, box-shadow 0.2s ease',
                    }}
                    onMouseEnter={e => { e.currentTarget.style.transform = 'scale(1.03)'; e.currentTarget.style.boxShadow = '0 0 60px rgba(0,240,255,0.45), 0 12px 40px rgba(0,0,0,0.6)'; }}
                    onMouseLeave={e => { e.currentTarget.style.transform = 'scale(1)'; e.currentTarget.style.boxShadow = '0 0 40px rgba(0,240,255,0.25), 0 8px 32px rgba(0,0,0,0.5)'; }}
                  >
                    {/* Actual QR image via public QR API */}
                    <img
                      src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&margin=0&color=0d0928&bgcolor=ffffff&data=${encodeURIComponent(`upi://pay?pa=merchant@apparelartisan&pn=Apparel+Artisan&am=${(total*83).toFixed(0)}&cu=INR&tn=Order+Payment+Apparel+Artisan`)}`}
                      alt="UPI QR Code"
                      width={200} height={200}
                      style={{ display: 'block', borderRadius: '8px' }}
                    />

                    {/* Scanning laser line */}
                    <div style={{
                      position: 'absolute', left: '14px', right: '14px', height: '3px',
                      background: 'linear-gradient(90deg, transparent, rgba(0,240,255,0.9), transparent)',
                      boxShadow: '0 0 10px rgba(0,240,255,0.8)',
                      borderRadius: '2px',
                      animation: 'qr-scan 2s ease-in-out infinite',
                    }} />

                    {/* Corner frame decorations */}
                    {[['top','left'],['top','right'],['bottom','left'],['bottom','right']].map(([v,h], i) => (
                      <div key={i} style={{
                        position: 'absolute', width: '20px', height: '20px',
                        [v]: '8px', [h]: '8px',
                        borderTop: v === 'top' ? '3px solid var(--accent-cyan)' : 'none',
                        borderBottom: v === 'bottom' ? '3px solid var(--accent-cyan)' : 'none',
                        borderLeft: h === 'left' ? '3px solid var(--accent-cyan)' : 'none',
                        borderRight: h === 'right' ? '3px solid var(--accent-cyan)' : 'none',
                        borderRadius: h === 'left' && v === 'top' ? '4px 0 0 0' : h === 'right' && v === 'top' ? '0 4px 0 0' : h === 'left' ? '0 0 0 4px' : '0 0 4px 0',
                      }} />
                    ))}
                  </div>
                ) : (
                  /* Paid success animation */
                  <div style={{ marginBottom: '20px' }}>
                    <div style={{ width: '80px', height: '80px', borderRadius: '50%', background: 'rgba(34,197,94,0.15)', border: '3px solid hsl(142,70%,45%)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 12px', fontSize: '2.2rem', animation: 'fadeIn 0.4s ease' }}>
                      ✅
                    </div>
                    <p style={{ color: 'hsl(142,70%,50%)', fontWeight: 700, fontSize: '0.95rem' }}>Payment of ₹{(total*83).toFixed(0)} received successfully!</p>
                    <div style={{ marginTop: '12px', display: 'flex', justifyContent: 'center', gap: '6px' }}>
                      {[0,1,2].map(i => <div key={i} style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'hsl(142,70%,45%)', animation: `pulseGlow 1.2s ease-in-out ${i*0.3}s infinite` }} />)}
                    </div>
                  </div>
                )}

                {/* Tap to pay hint */}
                {!upiQrPaid && (
                  <>
                    <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '16px' }}>
                      👆 <strong style={{ color: 'var(--text-silver)' }}>Tap the QR</strong> to simulate payment approval
                    </p>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', justifyContent: 'center', flexWrap: 'wrap' }}>
                      {UPI_APPS.map(a => (
                        <span key={a.id} style={{ fontSize: '0.7rem', padding: '3px 10px', borderRadius: '20px', border: a.id === upiApp ? `1px solid ${a.color}` : '1px solid var(--border-light)', background: a.id === upiApp ? `${a.color}18` : 'transparent', color: a.id === upiApp ? 'var(--text-white)' : 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                          {a.emoji} {a.name}
                        </span>
                      ))}
                    </div>
                    <p style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '14px', display: 'flex', alignItems: 'center', gap: '4px', justifyContent: 'center' }}>
                      <span>🔒</span> UPI payments are secured by NPCI
                    </p>
                    <button onClick={() => { setStep(2); setUpiQrPaid(false); }} style={{ marginTop: '10px', background: 'none', border: 'none', color: 'var(--text-muted)', fontSize: '0.78rem', cursor: 'pointer', textDecoration: 'underline' }}>
                      ← Change payment method
                    </button>
                  </>
                )}
              </div>
            </div>
          )}

          {/* ── Card / COD processing spinner ── */}
          {paymentMethod !== 'upi' && (
            <div className="glass-panel" style={{ padding: '80px 40px', textAlign: 'center', maxWidth: '500px', margin: '0 auto' }}>
              <div style={{ width: '64px', height: '64px', margin: '0 auto 24px', border: '4px solid var(--border-light)', borderTopColor: 'var(--accent-cyan)', borderRadius: '50%', animation: 'spin-slow 1s linear infinite' }} />
              <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.6rem', marginBottom: '10px' }}>
                {paymentMethod === 'card' ? '🔒 Securing Payment...' : '📦 Confirming Order...'}
              </h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                {paymentMethod === 'card' ? 'Encrypting card details and processing with your bank.' : 'Your Cash on Delivery order is being confirmed.'}
              </p>
              <div style={{ marginTop: '24px', display: 'flex', justifyContent: 'center', gap: '6px' }}>
                {[0,1,2].map(i => <div key={i} style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--accent-purple)', animation: `pulseGlow 1.2s ease-in-out ${i*0.4}s infinite` }} />)}
              </div>
            </div>
          )}
        </>
      )}

      {step !== 3 && (
        <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 0.8fr', gap: '40px', alignItems: 'start' }}>

          {/* ════════ LEFT COLUMN ════════ */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>

            {/* ─── STEP 1: Cart Items + Shipping ─── */}
            {step === 1 && (
              <>
                {/* Free Shipping Progress */}
                <div className="glass-panel" style={{ padding: '18px 20px', background: 'rgba(139,92,246,0.04)', borderColor: 'rgba(139,92,246,0.15)' }}>
                  {remainingForFreeShipping > 0 ? (
                    <p style={{ fontSize: '0.88rem', color: 'var(--text-silver)', marginBottom: '10px' }}>
                      Add <span style={{ color: 'var(--accent-cyan)', fontWeight: 700 }}>${remainingForFreeShipping.toFixed(2)}</span> more to unlock <span style={{ color: 'var(--accent-gold)', fontWeight: 700 }}>FREE SHIPPING</span>!
                    </p>
                  ) : (
                    <p style={{ fontSize: '0.88rem', color: 'var(--accent-gold)', fontWeight: 700, marginBottom: '10px' }}>
                      🎉 You qualify for Free Shipping!
                    </p>
                  )}
                  <div style={{ width: '100%', height: '6px', background: 'rgba(255,255,255,0.05)', borderRadius: '3px', overflow: 'hidden' }}>
                    <div style={{ width: `${freeShippingProgress}%`, height: '100%', background: 'linear-gradient(90deg, var(--accent-purple), var(--accent-cyan))', transition: 'width 0.4s' }} />
                  </div>
                </div>

                {/* Cart Items */}
                <div className="glass-panel" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
                  {cart.map((item) => (
                    <div key={`${item.product}-${item.size}-${item.color}`} style={{ display: 'flex', gap: '14px', alignItems: 'center', borderBottom: '1px solid var(--border-light)', paddingBottom: '18px', justifyContent: 'space-between', flexWrap: 'wrap' }}>
                      <div style={{ display: 'flex', gap: '14px', alignItems: 'center', minWidth: '200px' }}>
                        <img src={item.image} alt={item.title} style={{ width: '68px', height: '68px', borderRadius: '10px', objectFit: 'cover', border: '1px solid var(--border-light)' }} />
                        <div>
                          <h4 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-white)' }}>
                            <Link to={`/product/${item.product}`}>{item.title}</Link>
                          </h4>
                          <div style={{ display: 'flex', gap: '10px', alignItems: 'center', marginTop: '5px', fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                            <span>SIZE: <strong style={{ color: 'var(--text-silver)' }}>{item.size}</strong></span>
                            <span style={{ display: 'flex', alignItems: 'center', gap: '3px' }}>
                              COLOR: <span style={{ width: '11px', height: '11px', borderRadius: '50%', backgroundColor: item.color, display: 'inline-block', border: '1px solid var(--border-light)' }} />
                            </span>
                          </div>
                        </div>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <button onClick={() => updateQuantity(item.product, item.size, item.color, item.quantity - 1)} style={{ width: '28px', height: '28px', borderRadius: '50%', background: 'rgba(255,255,255,0.05)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid var(--border-light)', fontSize: '1rem' }}>-</button>
                        <span style={{ width: '20px', textAlign: 'center', fontWeight: 'bold' }}>{item.quantity}</span>
                        <button onClick={() => updateQuantity(item.product, item.size, item.color, item.quantity + 1)} style={{ width: '28px', height: '28px', borderRadius: '50%', background: 'rgba(255,255,255,0.05)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid var(--border-light)', fontSize: '1rem' }}>+</button>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                        <div style={{ textAlign: 'right' }}>
                          <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', display: 'block' }}>{item.quantity} × ${item.price.toFixed(2)}</span>
                          <span style={{ fontSize: '1rem', fontWeight: 800, color: 'var(--accent-cyan)' }}>${(item.price * item.quantity).toFixed(2)}</span>
                        </div>
                        <button onClick={() => removeFromCart(item.product, item.size, item.color)} style={{ color: 'var(--text-muted)', cursor: 'pointer', padding: '4px', transition: 'color 0.2s' }} title="Remove" onMouseEnter={e => e.currentTarget.style.color = 'var(--accent-pink)'} onMouseLeave={e => e.currentTarget.style.color = 'var(--text-muted)'}>
                          <svg xmlns="http://www.w3.org/2000/svg" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
                        </button>
                      </div>
                    </div>
                  ))}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Link to="/" style={{ color: 'var(--accent-cyan)', fontSize: '0.88rem', fontWeight: 600 }}>← Continue Shopping</Link>
                    <button onClick={() => { clearCart(); dispatch(clearCartRedux()); }} className="btn-secondary" style={{ padding: '7px 14px', fontSize: '0.78rem', borderColor: 'rgba(244,63,94,0.25)', color: 'hsl(340,100%,75%)' }}>Clear Cart</button>
                  </div>
                </div>

                {/* Shipping Address Form */}
                {isAuthenticated ? (
                  <div className="glass-panel" style={{ padding: '24px' }}>
                    <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.15rem', fontWeight: 700, marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                      📍 Delivery Address
                    </h3>
                    <form onSubmit={handleAddressNext} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                        <div className="form-group" style={{ marginBottom: 0 }}>
                          <label className="form-label" style={{ fontSize: '0.72rem' }}>Full Name *</label>
                          <input type="text" name="name" value={shippingAddress.name} onChange={handleAddressChange} required className="form-input" style={{ padding: '9px 12px', fontSize: '0.85rem' }} placeholder="Recipient name" />
                        </div>
                        <div className="form-group" style={{ marginBottom: 0 }}>
                          <label className="form-label" style={{ fontSize: '0.72rem' }}>Phone Number *</label>
                          <input type="tel" name="phone" value={shippingAddress.phone} onChange={handleAddressChange} required className="form-input" style={{ padding: '9px 12px', fontSize: '0.85rem' }} placeholder="+91 98765 43210" />
                        </div>
                      </div>
                      <div className="form-group" style={{ marginBottom: 0 }}>
                        <label className="form-label" style={{ fontSize: '0.72rem' }}>Street Address *</label>
                        <input type="text" name="street" value={shippingAddress.street} onChange={handleAddressChange} required className="form-input" style={{ padding: '9px 12px', fontSize: '0.85rem' }} placeholder="House / Flat No., Street, Area" />
                      </div>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px' }}>
                        <div className="form-group" style={{ marginBottom: 0 }}>
                          <label className="form-label" style={{ fontSize: '0.72rem' }}>City *</label>
                          <input type="text" name="city" value={shippingAddress.city} onChange={handleAddressChange} required className="form-input" style={{ padding: '9px 12px', fontSize: '0.85rem' }} placeholder="Bengaluru" />
                        </div>
                        <div className="form-group" style={{ marginBottom: 0 }}>
                          <label className="form-label" style={{ fontSize: '0.72rem' }}>State *</label>
                          <input type="text" name="state" value={shippingAddress.state} onChange={handleAddressChange} required className="form-input" style={{ padding: '9px 12px', fontSize: '0.85rem' }} placeholder="Karnataka" />
                        </div>
                        <div className="form-group" style={{ marginBottom: 0 }}>
                          <label className="form-label" style={{ fontSize: '0.72rem' }}>PIN Code *</label>
                          <input type="text" name="zipCode" value={shippingAddress.zipCode} onChange={handleAddressChange} required className="form-input" style={{ padding: '9px 12px', fontSize: '0.85rem' }} placeholder="560001" />
                        </div>
                      </div>
                      <div className="form-group" style={{ marginBottom: 0 }}>
                        <label className="form-label" style={{ fontSize: '0.72rem' }}>Country</label>
                        <select name="country" value={shippingAddress.country} onChange={handleAddressChange} className="form-select" style={{ padding: '9px 12px', fontSize: '0.85rem' }}>
                          <option>India</option>
                          <option>United States</option>
                          <option>United Kingdom</option>
                          <option>Canada</option>
                          <option>Australia</option>
                          <option>Germany</option>
                          <option>Singapore</option>
                        </select>
                      </div>
                      <button type="submit" className="btn-primary" style={{ width: '100%', padding: '13px', fontSize: '1rem', marginTop: '4px' }}>
                        Continue to Payment →
                      </button>
                    </form>
                  </div>
                ) : (
                  <div className="glass-panel" style={{ padding: '28px', textAlign: 'center' }}>
                    <p style={{ color: 'var(--text-silver)', fontSize: '0.9rem', marginBottom: '16px' }}>Please sign in to complete your purchase.</p>
                    <Link to="/login" className="btn-primary" style={{ display: 'inline-block', padding: '10px 28px' }}>Sign In to Checkout</Link>
                  </div>
                )}
              </>
            )}

            {/* ─── STEP 2: Payment ─── */}
            {step === 2 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                <button onClick={() => setStep(1)} style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--text-muted)', cursor: 'pointer', fontSize: '0.85rem', background: 'none', border: 'none', width: 'fit-content', transition: 'color 0.2s' }} onMouseEnter={e => e.currentTarget.style.color = 'var(--accent-cyan)'} onMouseLeave={e => e.currentTarget.style.color = 'var(--text-muted)'}>
                  ← Back to Address
                </button>

                {/* Delivery address confirmed */}
                <div className="glass-panel" style={{ padding: '16px 20px', display: 'flex', alignItems: 'center', gap: '12px', background: 'rgba(34,197,94,0.04)', borderColor: 'rgba(34,197,94,0.2)' }}>
                  <span style={{ color: 'hsl(142,70%,50%)', fontSize: '1.1rem' }}>✅</span>
                  <div>
                    <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '2px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Delivering to</p>
                    <p style={{ fontSize: '0.88rem', color: 'var(--text-white)', fontWeight: 600 }}>
                      {shippingAddress.name} • {shippingAddress.street}, {shippingAddress.city}, {shippingAddress.state} {shippingAddress.zipCode}
                    </p>
                  </div>
                </div>

                {/* ── Payment Method Selector ── */}
                <div className="glass-panel" style={{ padding: '24px' }}>
                  <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.15rem', fontWeight: 700, marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    💳 Select Payment Method
                  </h3>

                  {/* Method Tabs */}
                  <div style={{ display: 'flex', gap: '10px', marginBottom: '24px' }}>
                    {PAYMENT_METHODS.map(m => (
                      <button key={m.id} onClick={() => { setPaymentMethod(m.id); setCheckoutError(null); }} style={{
                        flex: 1, padding: '12px 8px', borderRadius: '12px', cursor: 'pointer',
                        display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px',
                        background: paymentMethod === m.id ? 'linear-gradient(135deg, rgba(139,92,246,0.2), rgba(0,240,255,0.1))' : 'rgba(255,255,255,0.03)',
                        border: paymentMethod === m.id ? '1.5px solid var(--accent-cyan)' : '1px solid var(--border-light)',
                        color: paymentMethod === m.id ? 'var(--text-white)' : 'var(--text-muted)',
                        boxShadow: paymentMethod === m.id ? 'var(--shadow-cyan-glow)' : 'none',
                        transition: 'all 0.25s ease'
                      }}>
                        <span style={{ color: paymentMethod === m.id ? 'var(--accent-cyan)' : 'var(--text-muted)' }}>{m.icon}</span>
                        <span style={{ fontSize: '0.72rem', fontWeight: 700, textAlign: 'center' }}>{m.label}</span>
                      </button>
                    ))}
                  </div>

                  <form onSubmit={handlePlaceOrder} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>

                    {/* ══ CARD PAYMENT ══ */}
                    {paymentMethod === 'card' && (
                      <>
                        {/* Visual Card Preview */}
                        <div style={{ perspective: '1000px', height: '170px', marginBottom: '8px' }}>
                          <div style={{
                            width: '100%', height: '170px', position: 'relative',
                            transformStyle: 'preserve-3d',
                            transform: cardFlipped ? 'rotateY(180deg)' : 'rotateY(0deg)',
                            transition: 'transform 0.6s cubic-bezier(0.16,1,0.3,1)'
                          }}>
                            {/* Card Front */}
                            <div style={{
                              position: 'absolute', width: '100%', height: '100%', backfaceVisibility: 'hidden',
                              borderRadius: '16px', padding: '20px 24px',
                              background: 'linear-gradient(135deg, hsl(263,70%,28%) 0%, hsl(224,40%,16%) 50%, hsl(180,60%,16%) 100%)',
                              boxShadow: '0 20px 60px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.1)',
                              display: 'flex', flexDirection: 'column', justifyContent: 'space-between',
                              overflow: 'hidden'
                            }}>
                              {/* Decorative circles */}
                              <div style={{ position: 'absolute', top: '-30px', right: '-30px', width: '140px', height: '140px', borderRadius: '50%', background: 'rgba(0,240,255,0.08)' }} />
                              <div style={{ position: 'absolute', bottom: '-40px', left: '-20px', width: '160px', height: '160px', borderRadius: '50%', background: 'rgba(139,92,246,0.1)' }} />

                              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', position: 'relative' }}>
                                <span style={{ fontSize: '1rem', fontWeight: 800, fontFamily: 'var(--font-display)', color: '#fff', letterSpacing: '1px' }}>
                                  {cardBrand || 'APPAREL'}
                                </span>
                                {/* Chip */}
                                <div style={{ width: '38px', height: '28px', borderRadius: '5px', background: 'linear-gradient(135deg, #d4af37, #f5c842)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                  <div style={{ width: '22px', height: '16px', borderRadius: '3px', border: '1px solid rgba(0,0,0,0.3)', background: 'linear-gradient(135deg, #c9a227, #e8c84a)', display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '2px', padding: '2px' }}>
                                    {[...Array(6)].map((_, i) => <div key={i} style={{ background: 'rgba(0,0,0,0.2)', borderRadius: '1px' }} />)}
                                  </div>
                                </div>
                              </div>

                              <div style={{ position: 'relative' }}>
                                <p style={{ fontFamily: 'monospace', fontSize: '1.1rem', letterSpacing: '3px', color: '#fff', fontWeight: 600, marginBottom: '14px' }}>
                                  {(cardData.number || '•••• •••• •••• ••••').padEnd(19, '•').replace(/(.{4})/g, '$1 ').trim().slice(0, 19)}
                                </p>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
                                  <div>
                                    <p style={{ fontSize: '0.6rem', color: 'rgba(255,255,255,0.5)', textTransform: 'uppercase', marginBottom: '2px' }}>Card Holder</p>
                                    <p style={{ fontSize: '0.85rem', color: '#fff', fontWeight: 700, textTransform: 'uppercase', fontFamily: 'monospace' }}>
                                      {cardData.name || 'YOUR NAME'}
                                    </p>
                                  </div>
                                  <div style={{ textAlign: 'right' }}>
                                    <p style={{ fontSize: '0.6rem', color: 'rgba(255,255,255,0.5)', textTransform: 'uppercase', marginBottom: '2px' }}>Expires</p>
                                    <p style={{ fontSize: '0.85rem', color: '#fff', fontWeight: 700, fontFamily: 'monospace' }}>
                                      {cardData.expiry || 'MM/YY'}
                                    </p>
                                  </div>
                                </div>
                              </div>
                            </div>

                            {/* Card Back */}
                            <div style={{
                              position: 'absolute', width: '100%', height: '100%', backfaceVisibility: 'hidden',
                              transform: 'rotateY(180deg)', borderRadius: '16px',
                              background: 'linear-gradient(135deg, hsl(224,40%,12%) 0%, hsl(263,50%,18%) 100%)',
                              boxShadow: '0 20px 60px rgba(0,0,0,0.5)',
                              display: 'flex', flexDirection: 'column', justifyContent: 'center'
                            }}>
                              <div style={{ height: '40px', background: '#1a1a2e', margin: '0 0 20px' }} />
                              <div style={{ padding: '0 24px', display: 'flex', alignItems: 'center', gap: '12px' }}>
                                <div style={{ flex: 1, height: '36px', background: 'repeating-linear-gradient(45deg, rgba(255,255,255,0.03) 0, rgba(255,255,255,0.03) 1px, transparent 1px, transparent 6px)', borderRadius: '4px', border: '1px solid rgba(255,255,255,0.08)' }} />
                                <div style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '6px', padding: '6px 14px', fontFamily: 'monospace', color: '#fff', fontWeight: 700, fontSize: '0.95rem', letterSpacing: '3px', minWidth: '60px', textAlign: 'center' }}>
                                  {cardData.cvv || '•••'}
                                </div>
                              </div>
                              <p style={{ textAlign: 'center', fontSize: '0.65rem', color: 'rgba(255,255,255,0.3)', marginTop: '16px' }}>CVV is the 3-digit code on the back of your card</p>
                            </div>
                          </div>
                        </div>

                        {/* Card Input Fields */}
                        <div className="form-group" style={{ marginBottom: 0 }}>
                          <label className="form-label" style={{ fontSize: '0.72rem' }}>Card Number</label>
                          <input type="text" value={cardData.number} onChange={e => handleCardChange('number', e.target.value)} className="form-input" style={{ padding: '11px 14px', fontSize: '1rem', letterSpacing: '2px', fontFamily: 'monospace' }} placeholder="0000 0000 0000 0000" maxLength={19} required />
                        </div>
                        <div className="form-group" style={{ marginBottom: 0 }}>
                          <label className="form-label" style={{ fontSize: '0.72rem' }}>Cardholder Name</label>
                          <input type="text" value={cardData.name} onChange={e => handleCardChange('name', e.target.value.toUpperCase())} className="form-input" style={{ padding: '11px 14px', fontSize: '0.9rem', fontFamily: 'monospace', textTransform: 'uppercase', letterSpacing: '1px' }} placeholder="AS ON CARD" required />
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                          <div className="form-group" style={{ marginBottom: 0 }}>
                            <label className="form-label" style={{ fontSize: '0.72rem' }}>Expiry Date</label>
                            <input type="text" value={cardData.expiry} onChange={e => handleCardChange('expiry', e.target.value)} className="form-input" style={{ padding: '11px 14px', fontSize: '0.95rem', fontFamily: 'monospace', letterSpacing: '2px' }} placeholder="MM/YY" maxLength={5} required />
                          </div>
                          <div className="form-group" style={{ marginBottom: 0 }}>
                            <label className="form-label" style={{ fontSize: '0.72rem' }}>CVV</label>
                            <input type="password" value={cardData.cvv} onChange={e => handleCardChange('cvv', e.target.value)} onFocus={() => setCardFlipped(true)} onBlur={() => setCardFlipped(false)} className="form-input" style={{ padding: '11px 14px', fontSize: '1rem', fontFamily: 'monospace', letterSpacing: '4px' }} placeholder="•••" maxLength={4} required />
                          </div>
                        </div>
                        {/* Accepted Networks */}
                        <div style={{ display: 'flex', gap: '8px', alignItems: 'center', marginTop: '4px' }}>
                          <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Accepted:</span>
                          {['VISA', 'MC', 'RUPAY', 'AMEX'].map(n => (
                            <span key={n} style={{ background: cardBrand === n ? 'rgba(0,240,255,0.15)' : 'rgba(255,255,255,0.04)', border: cardBrand === n ? '1px solid var(--accent-cyan)' : '1px solid var(--border-light)', borderRadius: '4px', padding: '2px 8px', fontSize: '0.65rem', fontWeight: 800, color: cardBrand === n ? 'var(--accent-cyan)' : 'var(--text-muted)', transition: 'all 0.2s' }}>{n}</span>
                          ))}
                        </div>
                        {/* Security note */}
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '10px 14px', background: 'rgba(34,197,94,0.05)', border: '1px solid rgba(34,197,94,0.15)', borderRadius: '8px', fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                          <span>🔒</span> Your card details are encrypted with 256-bit SSL. We never store raw card data.
                        </div>
                      </>
                    )}

                    {/* ══ UPI PAYMENT ══ */}
                    {paymentMethod === 'upi' && (
                      <>
                        <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: '4px' }}>Choose your UPI app or enter your UPI ID</p>
                        {/* UPI App Grid */}
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                          {UPI_APPS.map(app => (
                            <button key={app.id} type="button" onClick={() => setUpiApp(app.id)} style={{
                              padding: '14px 12px', borderRadius: '12px', cursor: 'pointer',
                              display: 'flex', alignItems: 'center', gap: '10px',
                              background: upiApp === app.id ? `${app.color}18` : 'rgba(255,255,255,0.03)',
                              border: upiApp === app.id ? `1.5px solid ${app.color}` : '1px solid var(--border-light)',
                              boxShadow: upiApp === app.id ? `0 0 12px ${app.color}30` : 'none',
                              transition: 'all 0.2s ease'
                            }}>
                              <span style={{ fontSize: '1.4rem' }}>{app.emoji}</span>
                              <span style={{ fontSize: '0.85rem', fontWeight: 600, color: upiApp === app.id ? 'var(--text-white)' : 'var(--text-silver)' }}>{app.name}</span>
                            </button>
                          ))}
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', margin: '4px 0' }}>
                          <div style={{ flex: 1, height: '1px', background: 'var(--border-light)' }} />
                          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>OR ENTER UPI ID</span>
                          <div style={{ flex: 1, height: '1px', background: 'var(--border-light)' }} />
                        </div>
                        <div className="form-group" style={{ marginBottom: 0 }}>
                          <label className="form-label" style={{ fontSize: '0.72rem' }}>UPI ID</label>
                          <input type="text" value={upiId} onChange={e => setUpiId(e.target.value)} className="form-input" style={{ padding: '11px 14px', fontSize: '0.9rem' }} placeholder="yourname@upi" />
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '10px 14px', background: 'rgba(0,240,255,0.04)', border: '1px solid rgba(0,240,255,0.1)', borderRadius: '8px', fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                          <span>📲</span> A UPI QR code will appear next. Scan it with your chosen app to complete payment.
                        </div>
                      </>
                    )}

                    {/* ══ CASH ON DELIVERY ══ */}
                    {paymentMethod === 'cod' && (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                        <div style={{ padding: '20px', borderRadius: '14px', background: 'rgba(245,176,65,0.06)', border: '1px solid rgba(245,176,65,0.2)', display: 'flex', gap: '14px', alignItems: 'center' }}>
                          <span style={{ fontSize: '2.2rem' }}>💵</span>
                          <div>
                            <p style={{ fontWeight: 700, color: 'var(--text-white)', marginBottom: '4px' }}>Cash on Delivery</p>
                            <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', lineHeight: 1.5 }}>
                              Pay in cash when your order arrives at your doorstep. Keep exact change handy.
                            </p>
                          </div>
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                          {[
                            { icon: '📦', text: 'Order will be dispatched within 1–2 business days' },
                            { icon: '🚚', text: 'Standard delivery: 4–7 working days' },
                            { icon: '💰', text: `Pay ₹${(total * 83).toFixed(0)} (≈ $${total.toFixed(2)}) in cash on delivery` },
                            { icon: '🔄', text: 'Easy returns within 7 days of delivery' },
                          ].map((item, i) => (
                            <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', padding: '10px 14px', background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border-light)', borderRadius: '10px', fontSize: '0.82rem', color: 'var(--text-silver)' }}>
                              <span>{item.icon}</span>
                              <span>{item.text}</span>
                            </div>
                          ))}
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '10px 14px', background: 'rgba(244,63,94,0.04)', border: '1px solid rgba(244,63,94,0.12)', borderRadius: '8px', fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                          <span>⚠️</span> COD orders may take slightly longer to process. Extra ₹49 COD fee may apply.
                        </div>
                      </div>
                    )}

                    {/* Error */}
                    {checkoutError && (
                      <div style={{ background: 'rgba(244,63,94,0.1)', border: '1px solid rgba(244,63,94,0.3)', borderRadius: '10px', padding: '10px 14px', fontSize: '0.85rem', color: 'hsl(340,100%,75%)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        ⚠️ {checkoutError}
                      </div>
                    )}

                    {/* Place Order CTA */}
                    <button type="submit" disabled={checkoutLoading} className="btn-accent" style={{ width: '100%', padding: '14px', fontSize: '1.05rem', marginTop: '4px', borderRadius: '30px' }}>
                      {paymentMethod === 'upi' ? '📲 Generate UPI QR' :
                       paymentMethod === 'cod' ? '📦 Place COD Order' :
                       '🔒 Pay & Place Order'}
                    </button>
                  </form>
                </div>
              </div>
            )}
          </div>

          {/* ════════ RIGHT COLUMN: Order Summary ════════ */}
          <div style={{ position: 'sticky', top: '100px' }}>
            <div className="glass-panel" style={{ padding: '24px' }}>
              <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.3rem', fontWeight: 700, marginBottom: '20px' }}>Order Summary</h3>

              {/* Mini item list */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '20px', maxHeight: '200px', overflowY: 'auto' }}>
                {cart.map(item => (
                  <div key={`${item.product}-${item.size}-${item.color}`} style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                    <img src={item.image} alt={item.title} style={{ width: '40px', height: '40px', borderRadius: '7px', objectFit: 'cover', border: '1px solid var(--border-light)', flexShrink: 0 }} />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <p style={{ fontSize: '0.82rem', color: 'var(--text-white)', fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{item.title}</p>
                      <p style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Qty {item.quantity} · {item.size}</p>
                    </div>
                    <span style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-silver)', flexShrink: 0 }}>${(item.price * item.quantity).toFixed(2)}</span>
                  </div>
                ))}
              </div>

              <div style={{ borderTop: '1px solid var(--border-light)', paddingTop: '16px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem' }}>
                  <span style={{ color: 'var(--text-silver)' }}>Subtotal ({cart.reduce((a, i) => a + i.quantity, 0)} items)</span>
                  <span>${subtotal.toFixed(2)}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem' }}>
                  <span style={{ color: 'var(--text-silver)' }}>Shipping</span>
                  <span>{shippingPrice === 0 ? <strong style={{ color: 'var(--accent-gold)' }}>FREE</strong> : `$${shippingPrice.toFixed(2)}`}</span>
                </div>
                {step === 2 && paymentMethod === 'cod' && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
                    <span style={{ color: 'var(--text-muted)' }}>COD Charges</span>
                    <span style={{ color: 'var(--text-muted)' }}>₹49</span>
                  </div>
                )}
                <div style={{ borderTop: '1px solid var(--border-light)', paddingTop: '12px', display: 'flex', justifyContent: 'space-between', fontSize: '1.25rem', fontWeight: 800, fontFamily: 'var(--font-display)' }}>
                  <span>Total</span>
                  <span style={{ color: 'var(--accent-cyan)', textShadow: '0 0 10px rgba(0,240,255,0.2)' }}>${total.toFixed(2)}</span>
                </div>
              </div>

              {/* Trust badges */}
              <div style={{ marginTop: '20px', padding: '14px', background: 'rgba(255,255,255,0.02)', borderRadius: '10px', border: '1px solid var(--border-light)' }}>
                {[
                  { icon: '🔒', text: '256-bit SSL Secure Checkout' },
                  { icon: '🔄', text: '7-Day Easy Returns' },
                  { icon: '⚡', text: 'Fast Dispatch in 1–2 Days' },
                ].map((b, i) => (
                  <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: i < 2 ? '8px' : '0' }}>
                    <span>{b.icon}</span><span>{b.text}</span>
                  </div>
                ))}
              </div>

              {/* Payment logos */}
              {step === 2 && (
                <div style={{ marginTop: '16px', display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                  {['VISA', 'MC', 'RUPAY', 'UPI', 'GPay', 'PhonePe', 'COD'].map(n => (
                    <span key={n} style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid var(--border-light)', padding: '3px 8px', borderRadius: '4px', fontSize: '0.62rem', fontWeight: 800, color: 'var(--text-muted)' }}>{n}</span>
                  ))}
                </div>
              )}
            </div>
          </div>

        </div>
      )}
    </div>
  );
};

export default Cart;
