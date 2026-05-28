import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';

const Admin = () => {
  const { user } = useContext(AuthContext);

  // States
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Nav sub-tab inside admin panel
  const [activeSubTab, setActiveSubTab] = useState('metrics'); // metrics, products, orders, add-product

  // Form Field State (For both Add and Edit Product)
  const [editingId, setEditingId] = useState(null); // Null if adding, ID if editing
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    price: '',
    category: 't-shirt',
    sizes: ['S', 'M', 'L', 'XL'],
    colors: ['#000000', '#ffffff'],
    artistName: '',
    artistBio: '',
    artistImage: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=300',
    imageUrl1: 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=600',
    imageUrl2: ''
  });
  
  const [formSuccess, setFormSuccess] = useState(null);
  const [formError, setFormError] = useState(null);

  useEffect(() => {
    fetchAdminData();
  }, []);

  const fetchAdminData = async () => {
    try {
      setLoading(true);
      setError(null);

      // Fetch products list
      const prodRes = await axios.get('/api/products');
      
      // Fetch orders list (Admin role required)
      const orderRes = await axios.get('/api/orders/all');

      if (prodRes.data.success) setProducts(prodRes.data.products);
      if (orderRes.data.success) setOrders(orderRes.data.orders);
    } catch (err) {
      console.error('Error fetching admin details:', err.message);
      setError('Could not load administrative details. Verify database connectivity.');
    } finally {
      setLoading(false);
    }
  };

  // Delete product handler
  const handleDeleteProduct = async (id) => {
    if (!window.confirm('Are you sure you want to permanently delete this apparel design?')) return;

    try {
      const res = await axios.delete(`/api/products/${id}`);
      if (res.data.success) {
        setProducts(prev => prev.filter(p => p._id !== id));
        alert('Product deleted successfully!');
      }
    } catch (err) {
      alert('Delete failed: ' + (err.response?.data?.message || err.message));
    }
  };

  // Size toggle check helper
  const handleSizeChange = (size) => {
    setFormData(prev => {
      const sizes = prev.sizes.includes(size)
        ? prev.sizes.filter(s => s !== size)
        : [...prev.sizes, size];
      return { ...prev, sizes };
    });
  };

  // Color selection helper
  const handleColorChange = (e) => {
    const value = e.target.value;
    setFormData(prev => ({
      ...prev,
      colors: value.split(',').map(c => c.trim())
    }));
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // Set up edit mode
  const handleEditClick = (product) => {
    setEditingId(product._id);
    setFormData({
      title: product.title,
      description: product.description,
      price: product.price,
      category: product.category,
      sizes: product.sizes || [],
      colors: product.colors || [],
      artistName: product.artist?.name || '',
      artistBio: product.artist?.bio || '',
      artistImage: product.artist?.image || '',
      imageUrl1: product.images[0] || '',
      imageUrl2: product.images[1] || ''
    });
    setFormSuccess(null);
    setFormError(null);
    setActiveSubTab('add-product'); // open form tab
  };

  const resetForm = () => {
    setEditingId(null);
    setFormData({
      title: '',
      description: '',
      price: '',
      category: 't-shirt',
      sizes: ['S', 'M', 'L', 'XL'],
      colors: ['#000000', '#ffffff'],
      artistName: '',
      artistBio: '',
      artistImage: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=300',
      imageUrl1: 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=600',
      imageUrl2: ''
    });
  };

  // Submit Add or Edit Product Form
  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setFormError(null);
    setFormSuccess(null);

    // Validate inputs
    if (!formData.title || !formData.description || !formData.price || !formData.artistName || !formData.imageUrl1) {
      setFormError('Please fill in all required fields highlighted (*).');
      return;
    }

    const payload = {
      title: formData.title,
      description: formData.description,
      price: Number(formData.price),
      category: formData.category,
      sizes: formData.sizes,
      colors: formData.colors,
      artist: {
        name: formData.artistName,
        bio: formData.artistBio,
        image: formData.artistImage
      },
      images: [formData.imageUrl1, formData.imageUrl2].filter(Boolean)
    };

    try {
      if (editingId) {
        // Edit Mode
        const res = await axios.put(`/api/products/${editingId}`, payload);
        if (res.data.success) {
          setFormSuccess('Artist design updated successfully!');
          fetchAdminData(); // Refresh logs
          resetForm();
        }
      } else {
        // Create Mode
        const res = await axios.post('/api/products', payload);
        if (res.data.success) {
          setFormSuccess('New artist design created successfully and added to the live catalog!');
          fetchAdminData(); // Refresh list
          resetForm();
        }
      }
    } catch (err) {
      console.error(err);
      setFormError(err.response?.data?.message || 'Transaction failed.');
    }
  };

  // Handle order status update
  const handleStatusChange = async (orderId, newStatus) => {
    try {
      const res = await axios.put(`/api/orders/${orderId}/status`, { status: newStatus });
      if (res.data.success) {
        setOrders(prev => prev.map(o => o._id === orderId ? { ...o, status: newStatus } : o));
      }
    } catch (err) {
      console.error('Failed to change order status:', err.message);
      alert('Status update failed: ' + (err.response?.data?.message || err.message));
    }
  };

  // Metrics math
  const totalRevenue = orders.reduce((acc, o) => acc + o.total, 0);

  return (
    <div className="container animate-fade-in" style={{ paddingBottom: '80px', paddingTop: '20px' }}>
      
      {/* Title block */}
      <div className="page-header" style={{ textAlign: 'left', marginBottom: '32px' }}>
        <h1 className="page-title">
          <span className="gradient-text">Administrator Console</span>
        </h1>
        <p style={{ color: 'var(--text-muted)' }}>Welcome back, {user?.name}. Monitor storefront transactions and manage catalog items.</p>
      </div>

      {/* Horizontal navigation tabs */}
      <div className="glass-panel" style={{
        padding: '16px 24px',
        marginBottom: '40px',
        display: 'flex',
        gap: '12px',
        flexWrap: 'wrap',
        alignItems: 'center'
      }}>
        {[
          { label: 'Platform Metrics', value: 'metrics' },
          { label: 'Products Inventory', value: 'products' },
          { label: 'Customer Purchases', value: 'orders' },
          { label: editingId ? '✍ Edit Product' : '➕ Add Product Design', value: 'add-product' }
        ].map((tab) => (
          <button
            key={tab.value}
            onClick={() => {
              setActiveSubTab(tab.value);
              if (tab.value !== 'add-product' && editingId) {
                resetForm(); // clear edit details if leaving editing
              }
            }}
            className={activeSubTab === tab.value ? 'btn-primary' : 'btn-secondary'}
            style={{
              padding: '8px 18px',
              fontSize: '0.85rem',
              borderRadius: '10px'
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Primary tab display logic */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: '60px', color: 'var(--text-silver)', fontSize: '1.2rem' }}>
          Querying secure logs...
        </div>
      ) : error ? (
        <div className="glass-panel" style={{ padding: '30px', textAlign: 'center', color: 'var(--accent-pink)' }}>
          {error}
        </div>
      ) : (
        <div>
          
          {/* TAB 1: Metrics Counters */}
          {activeSubTab === 'metrics' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
              {/* Cards Grid */}
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                gap: '24px'
              }}>
                <div className="glass-panel" style={{ padding: '24px', textAlign: 'center' }}>
                  <span style={{ fontSize: '2.5rem', display: 'block', marginBottom: '8px' }}>💰</span>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', textTransform: 'uppercase', display: 'block', letterSpacing: '0.5px' }}>Total Sales Revenue</span>
                  <strong style={{ fontSize: '2rem', fontFamily: 'var(--font-display)', color: 'var(--accent-cyan)' }}>
                    ${totalRevenue.toFixed(2)}
                  </strong>
                </div>
                <div className="glass-panel" style={{ padding: '24px', textAlign: 'center' }}>
                  <span style={{ fontSize: '2.5rem', display: 'block', marginBottom: '8px' }}>📦</span>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', textTransform: 'uppercase', display: 'block', letterSpacing: '0.5px' }}>Orders Processed</span>
                  <strong style={{ fontSize: '2rem', fontFamily: 'var(--font-display)', color: 'var(--text-white)' }}>
                    {orders.length}
                  </strong>
                </div>
                <div className="glass-panel" style={{ padding: '24px', textAlign: 'center' }}>
                  <span style={{ fontSize: '2.5rem', display: 'block', marginBottom: '8px' }}>🎨</span>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', textTransform: 'uppercase', display: 'block', letterSpacing: '0.5px' }}>Catalog Listings</span>
                  <strong style={{ fontSize: '2rem', fontFamily: 'var(--font-display)', color: 'var(--text-white)' }}>
                    {products.length}
                  </strong>
                </div>
                <div className="glass-panel" style={{ padding: '24px', textAlign: 'center' }}>
                  <span style={{ fontSize: '2.5rem', display: 'block', marginBottom: '8px' }}>👥</span>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', textTransform: 'uppercase', display: 'block', letterSpacing: '0.5px' }}>Registered Accounts</span>
                  <strong style={{ fontSize: '2rem', fontFamily: 'var(--font-display)', color: 'var(--accent-gold)' }}>
                    2 <span style={{ fontSize: '0.9rem', fontWeight: 500, color: 'var(--text-muted)' }}>(Seeded)</span>
                  </strong>
                </div>
              </div>

              {/* Quick Transaction Feed */}
              <div className="glass-panel" style={{ padding: '28px' }}>
                <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.4rem', fontWeight: 700, marginBottom: '20px' }}>Recent Orders Stream</h3>
                {orders.length === 0 ? (
                  <p style={{ color: 'var(--text-muted)' }}>No orders placed on the storefront yet.</p>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    {orders.slice(0, 5).map((o) => (
                      <div key={o._id} style={{
                        display: 'flex',
                        flexDirection: 'column',
                        background: 'rgba(255,255,255,0.01)',
                        padding: '16px 20px',
                        borderRadius: '10px',
                        border: '1px solid var(--border-light)',
                        gap: '12px'
                      }}>
                        {/* Header metadata row */}
                        <div style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          borderBottom: '1px solid rgba(255,255,255,0.05)',
                          paddingBottom: '10px',
                          flexWrap: 'wrap',
                          gap: '8px'
                        }}>
                          <span style={{ fontSize: '0.85rem', color: 'var(--accent-cyan)', fontFamily: 'monospace', fontWeight: 700 }}>
                            #{o._id.substring(0, 8)}...
                          </span>
                          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                            Purchaser: <strong style={{ color: 'var(--text-silver)', fontFamily: 'monospace' }}>{o.user?.substring(0, 10)}...</strong>
                          </span>
                          <strong style={{ color: 'var(--accent-gold)', fontSize: '1rem' }}>
                            ${o.total.toFixed(2)}
                          </strong>
                        </div>

                        {/* Items images and quantity row */}
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                          {o.items && o.items.map((it, idx) => (
                            <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: '12px', justifyContent: 'space-between' }}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                <img 
                                  src={it.image || 'https://via.placeholder.com/35x40'} 
                                  alt={it.title} 
                                  style={{
                                    width: '36px',
                                    height: '42px',
                                    borderRadius: '4px',
                                    objectFit: 'cover',
                                    border: '1px solid var(--border-light)'
                                  }}
                                />
                                <div style={{ display: 'flex', flexDirection: 'column' }}>
                                  <span style={{ fontSize: '0.85rem', color: 'var(--text-white)', fontWeight: 600 }}>
                                    {it.title}
                                  </span>
                                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                                    Size: {it.size} • Color: <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: it.color, display: 'inline-block', border: '1px solid var(--border-light)' }} />
                                  </span>
                                </div>
                              </div>
                              <span style={{ fontSize: '0.85rem', color: 'var(--text-silver)', fontWeight: 600 }}>
                                Qty: {it.quantity}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 2: Products Inventory */}
          {activeSubTab === 'products' && (
            <div className="glass-panel" style={{ padding: '24px', overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: '600px' }}>
                <thead>
                  <tr style={{ borderBottom: '2px solid var(--border-light)', color: 'var(--text-muted)', fontSize: '0.85rem', textTransform: 'uppercase' }}>
                    <th style={{ padding: '12px' }}>Image</th>
                    <th style={{ padding: '12px' }}>Title</th>
                    <th style={{ padding: '12px' }}>Category</th>
                    <th style={{ padding: '12px' }}>Price</th>
                    <th style={{ padding: '12px' }}>Designer Artist</th>
                    <th style={{ padding: '12px', textAlign: 'center' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map((p) => (
                    <tr key={p._id} style={{ borderBottom: '1px solid var(--border-light)', fontSize: '0.9rem', verticalAlign: 'middle' }}>
                      <td style={{ padding: '12px' }}>
                        <img src={p.images[0]} alt={p.title} style={{ width: '40px', height: '40px', objectFit: 'cover', borderRadius: '4px', border: '1px solid var(--border-light)' }} />
                      </td>
                      <td style={{ padding: '12px', fontWeight: 'bold' }}>{p.title}</td>
                      <td style={{ padding: '12px' }}><span className="badge-category" style={{ fontSize: '0.65rem' }}>{p.category}</span></td>
                      <td style={{ padding: '12px', color: 'var(--accent-cyan)', fontWeight: 'bold' }}>${p.price.toFixed(2)}</td>
                      <td style={{ padding: '12px' }}>{p.artist.name}</td>
                      <td style={{ padding: '12px', textAlign: 'center' }}>
                        <div style={{ display: 'flex', gap: '8px', justifyContent: 'center' }}>
                          <button
                            onClick={() => handleEditClick(p)}
                            className="btn-secondary"
                            style={{ padding: '6px 12px', fontSize: '0.75rem', borderRadius: '6px' }}
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => handleDeleteProduct(p._id)}
                            className="btn-secondary"
                            style={{ padding: '6px 12px', fontSize: '0.75rem', borderRadius: '6px', borderColor: 'rgba(244, 63, 94, 0.2)', color: 'hsl(340, 100%, 75%)' }}
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* TAB 3: Customers orders history */}
          {activeSubTab === 'orders' && (
            <div className="glass-panel" style={{ padding: '24px', overflowX: 'auto' }}>
              {orders.length === 0 ? (
                <p style={{ color: 'var(--text-muted)', textAlign: 'center' }}>No client orders have been processed yet.</p>
              ) : (
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: '700px' }}>
                  <thead>
                    <tr style={{ borderBottom: '2px solid var(--border-light)', color: 'var(--text-muted)', fontSize: '0.85rem', textTransform: 'uppercase' }}>
                      <th style={{ padding: '12px' }}>Order Ref</th>
                      <th style={{ padding: '12px' }}>Customer ID</th>
                      <th style={{ padding: '12px' }}>Purchased Items</th>
                      <th style={{ padding: '12px' }}>Address</th>
                      <th style={{ padding: '12px' }}>Price</th>
                      <th style={{ padding: '12px' }}>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {orders.map((o) => (
                      <tr key={o._id} style={{ borderBottom: '1px solid var(--border-light)', fontSize: '0.9rem', verticalAlign: 'top' }}>
                        <td style={{ padding: '12px', fontFamily: 'monospace', color: 'var(--accent-cyan)' }}>#{o._id.substring(0, 8)}...</td>
                        <td style={{ padding: '12px', fontSize: '0.8rem' }}>{o.user || 'Guest'}</td>
                        <td style={{ padding: '12px' }}>
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                            {o.items && o.items.map((it, idx) => (
                              <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                <img 
                                  src={it.image || 'https://via.placeholder.com/28x32'} 
                                  alt={it.title} 
                                  style={{
                                    width: '28px',
                                    height: '34px',
                                    borderRadius: '4px',
                                    objectFit: 'cover',
                                    border: '1px solid var(--border-light)'
                                  }}
                                />
                                <span style={{ fontSize: '0.8rem', color: 'var(--text-silver)', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                                  {it.title} ({it.size}) 
                                  {it.color && (
                                    <span style={{ 
                                      width: '8px', 
                                      height: '8px', 
                                      borderRadius: '50%', 
                                      backgroundColor: it.color, 
                                      display: 'inline-block', 
                                      border: '1px solid var(--border-light)' 
                                    }} />
                                  )}
                                  <strong style={{ color: 'var(--text-muted)' }}>×{it.quantity}</strong>
                                </span>
                              </div>
                            ))}
                          </div>
                        </td>
                        <td style={{ padding: '12px', fontSize: '0.8rem', color: 'var(--text-silver)', lineHeight: 1.4 }}>
                          <strong>{o.shippingAddress?.name || 'Customer'}</strong><br />
                          {o.shippingAddress?.street || o.shippingAddress?.address || ''}, {o.shippingAddress?.city || ''}
                        </td>
                        <td style={{ padding: '12px', fontWeight: 'bold', color: 'var(--accent-gold)' }}>${o.total.toFixed(2)}</td>
                        <td style={{ padding: '12px', verticalAlign: 'middle' }}>
                          <select
                            value={o.status}
                            onChange={(e) => handleStatusChange(o._id, e.target.value)}
                            style={{
                              padding: '4px 8px',
                              borderRadius: '8px',
                              fontSize: '0.75rem',
                              fontWeight: 'bold',
                              backgroundColor: 
                                o.status === 'Processing' || o.status === 'Pending' ? 'rgba(0, 240, 255, 0.08)' :
                                o.status === 'Shipped' ? 'rgba(139, 92, 246, 0.08)' :
                                o.status === 'Out for Delivery' ? 'rgba(245, 176, 65, 0.08)' :
                                o.status === 'Delivered' ? 'rgba(34, 197, 94, 0.08)' :
                                'rgba(244, 63, 94, 0.08)',
                              color: 
                                o.status === 'Processing' || o.status === 'Pending' ? 'var(--accent-cyan)' :
                                o.status === 'Shipped' ? 'hsl(263, 90%, 75%)' :
                                o.status === 'Out for Delivery' ? 'var(--accent-gold)' :
                                o.status === 'Delivered' ? 'rgb(74, 222, 128)' :
                                'hsl(340, 100%, 75%)',
                              border: 
                                o.status === 'Processing' || o.status === 'Pending' ? '1px solid rgba(0, 240, 255, 0.25)' :
                                o.status === 'Shipped' ? '1px solid rgba(139, 92, 246, 0.25)' :
                                o.status === 'Out for Delivery' ? '1px solid rgba(245, 176, 65, 0.25)' :
                                o.status === 'Delivered' ? '1px solid rgba(34, 197, 94, 0.25)' :
                                '1px solid rgba(244, 63, 94, 0.25)',
                              cursor: 'pointer',
                              outline: 'none',
                              fontFamily: 'inherit'
                            }}
                          >
                            <option value="Pending" style={{ backgroundColor: 'var(--bg-deep)', color: 'var(--text-silver)' }}>Pending</option>
                            <option value="Processing" style={{ backgroundColor: 'var(--bg-deep)', color: 'var(--accent-cyan)' }}>Processing</option>
                            <option value="Shipped" style={{ backgroundColor: 'var(--bg-deep)', color: 'hsl(263, 90%, 75%)' }}>Shipped</option>
                            <option value="Out for Delivery" style={{ backgroundColor: 'var(--bg-deep)', color: 'var(--accent-gold)' }}>Out for Delivery</option>
                            <option value="Delivered" style={{ backgroundColor: 'var(--bg-deep)', color: 'rgb(74, 222, 128)' }}>Delivered</option>
                            <option value="Cancelled" style={{ backgroundColor: 'var(--bg-deep)', color: 'hsl(340, 100%, 75%)' }}>Cancelled</option>
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          )}

          {/* TAB 4: Add / Edit Product Form */}
          {activeSubTab === 'add-product' && (
            <div className="glass-panel" style={{ padding: '32px', maxWidth: '800px', margin: '0 auto' }}>
              
              <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.6rem', fontWeight: 700, marginBottom: '24px', textAlign: 'center' }}>
                {editingId ? '✍ Edit Graphic Apparel Design' : '➕ Seed New Custom Artwork Apparel'}
              </h2>

              {formSuccess && (
                <div style={{ padding: '12px 16px', borderRadius: '8px', background: 'rgba(34, 197, 94, 0.1)', border: '1px solid rgba(34, 197, 94, 0.2)', color: 'rgb(74, 222, 128)', fontSize: '0.85rem', textAlign: 'center', marginBottom: '20px' }}>
                  {formSuccess}
                </div>
              )}

              {formError && (
                <div style={{ padding: '12px 16px', borderRadius: '8px', background: 'rgba(244, 63, 94, 0.1)', border: '1px solid rgba(244, 63, 94, 0.2)', color: 'hsl(340, 100%, 75%)', fontSize: '0.85rem', textAlign: 'center', marginBottom: '20px' }}>
                  {formError}
                </div>
              )}

              <form onSubmit={handleFormSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                
                {/* Product basics Row */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label">Product Name *</label>
                    <input
                      type="text"
                      name="title"
                      placeholder="e.g. Cyberpunk Grid Tee"
                      value={formData.title}
                      onChange={handleInputChange}
                      className="form-input"
                      required
                    />
                  </div>
                  
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label">Price ($ USD) *</label>
                    <input
                      type="number"
                      step="0.01"
                      name="price"
                      placeholder="e.g. 29.99"
                      value={formData.price}
                      onChange={handleInputChange}
                      className="form-input"
                      required
                    />
                  </div>
                </div>

                {/* Categories & color selectors */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label">Apparel Category *</label>
                    <select
                      name="category"
                      value={formData.category}
                      onChange={handleInputChange}
                      className="form-select"
                    >
                      <option value="t-shirt">T-Shirt Listing</option>
                      <option value="hoodie">Hoodie Pullover</option>
                      <option value="hat">Hat or Beanie</option>
                    </select>
                  </div>

                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label">Available Colors (Comma separated HEX) *</label>
                    <input
                      type="text"
                      placeholder="#000000, #ffffff, #fe019a"
                      value={formData.colors.join(', ')}
                      onChange={handleColorChange}
                      className="form-input"
                    />
                  </div>
                </div>

                {/* Size selections checkboxes */}
                <div>
                  <label className="form-label">Available Sizes *</label>
                  <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap' }}>
                    {['S', 'M', 'L', 'XL', 'One Size'].map((sz) => (
                      <label key={sz} style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '0.9rem' }}>
                        <input
                          type="checkbox"
                          checked={formData.sizes.includes(sz)}
                          onChange={() => handleSizeChange(sz)}
                          style={{ accentColor: 'var(--accent-purple)', width: '16px', height: '16px' }}
                        />
                        {sz}
                      </label>
                    ))}
                  </div>
                </div>

                {/* Detailed descriptions */}
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Design Description *</label>
                  <textarea
                    name="description"
                    placeholder="Provide details regarding material, screen printing inks, and aesthetic concept..."
                    value={formData.description}
                    onChange={handleInputChange}
                    className="form-input"
                    style={{ minHeight: '100px', resize: 'vertical' }}
                    required
                  />
                </div>

                {/* Product display graphics URLs */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label">Primary Image URL *</label>
                    <input
                      type="url"
                      name="imageUrl1"
                      placeholder="e.g. https://images.unsplash.com/..."
                      value={formData.imageUrl1}
                      onChange={handleInputChange}
                      className="form-input"
                      required
                    />
                  </div>

                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label">Secondary Image URL (Optional)</label>
                    <input
                      type="url"
                      name="imageUrl2"
                      placeholder="e.g. Alternate front/back detail"
                      value={formData.imageUrl2}
                      onChange={handleInputChange}
                      className="form-input"
                    />
                  </div>
                </div>

                {/* Artist Profile details */}
                <div style={{ 
                  background: 'rgba(255,255,255,0.01)', 
                  border: '1px dashed var(--border-light)', 
                  borderRadius: '12px', 
                  padding: '20px', 
                  marginTop: '10px' 
                }}>
                  <h3 style={{ fontSize: '0.9rem', color: 'var(--text-silver)', textTransform: 'uppercase', marginBottom: '16px', borderBottom: '1px solid var(--border-light)', paddingBottom: '8px' }}>
                    Designer Artist Metadata
                  </h3>
                  
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '16px' }}>
                    <div className="form-group" style={{ marginBottom: 0 }}>
                      <label className="form-label" style={{ fontSize: '0.75rem' }}>Artist Name *</label>
                      <input
                        type="text"
                        name="artistName"
                        placeholder="e.g. Dexter Vance"
                        value={formData.artistName}
                        onChange={handleInputChange}
                        className="form-input"
                        style={{ padding: '8px 12px', fontSize: '0.85rem' }}
                        required
                      />
                    </div>
                    <div className="form-group" style={{ marginBottom: 0 }}>
                      <label className="form-label" style={{ fontSize: '0.75rem' }}>Artist Avatar Image URL</label>
                      <input
                        type="url"
                        name="artistImage"
                        placeholder="Artist face profile image link"
                        value={formData.artistImage}
                        onChange={handleInputChange}
                        className="form-input"
                        style={{ padding: '8px 12px', fontSize: '0.85rem' }}
                      />
                    </div>
                  </div>

                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label" style={{ fontSize: '0.75rem' }}>Artist Short Bio</label>
                    <textarea
                      name="artistBio"
                      placeholder="e.g. Specialized in digital cyberpunk wireframes..."
                      value={formData.artistBio}
                      onChange={handleInputChange}
                      className="form-input"
                      style={{ minHeight: '60px', padding: '8px 12px', fontSize: '0.85rem', resize: 'vertical' }}
                    />
                  </div>
                </div>

                {/* Form buttons */}
                <div style={{ display: 'flex', gap: '16px', justifyContent: 'flex-end', marginTop: '12px' }}>
                  {editingId && (
                    <button
                      type="button"
                      onClick={() => { resetForm(); setActiveSubTab('products'); }}
                      className="btn-secondary"
                    >
                      Cancel Edit
                    </button>
                  )}
                  <button
                    type="submit"
                    className="btn-accent"
                    style={{ padding: '12px 32px' }}
                  >
                    {editingId ? 'Save Design Edits' : 'Submit Catalog Listing'}
                  </button>
                </div>

              </form>

            </div>
          )}

        </div>
      )}

    </div>
  );
};

export default Admin;
