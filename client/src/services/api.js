import axios from 'axios';

const API_URL = 'http://localhost:5000/api';

// Create central Axios client
const apiClient = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Request Interceptor: Attach bearer token automatically if present in browser storage
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

/* ==========================================================================
   EXPOSED API SERVICE CALLS
   ========================================================================== */

// 1. User Authentication
export const registerUser = async (userData) => {
  const res = await apiClient.post('/auth/register', userData);
  return res.data;
};

export const loginUser = async (credentials) => {
  const res = await apiClient.post('/auth/login', credentials);
  return res.data;
};

export const fetchCurrentUser = async () => {
  const res = await apiClient.get('/auth/me');
  return res.data;
};

// 2. Product Catalog
export const fetchProducts = async (params) => {
  const res = await apiClient.get('/products', { params });
  return res.data;
};

export const fetchProductById = async (id) => {
  const res = await apiClient.get(`/products/${id}`);
  return res.data;
};

export const fetchProductsByArtist = async (name) => {
  const res = await apiClient.get(`/products/artist/${encodeURIComponent(name)}`);
  return res.data;
};

export const submitReview = async (id, reviewData) => {
  const res = await apiClient.post(`/products/${id}/reviews`, reviewData);
  return res.data;
};

// Admin product modifications
export const createProduct = async (productData) => {
  const res = await apiClient.post('/products', productData);
  return res.data;
};

export const updateProduct = async (id, productData) => {
  const res = await apiClient.put(`/products/${id}`, productData);
  return res.data;
};

export const deleteProduct = async (id) => {
  const res = await apiClient.delete(`/products/${id}`);
  return res.data;
};

// 3. Database Cart Item Management
export const fetchCart = async () => {
  const res = await apiClient.get('/cart');
  return res.data;
};

export const addToCart = async (cartData) => {
  const res = await apiClient.post('/cart', cartData);
  return res.data;
};

export const updateCartItem = async (itemId, quantity) => {
  const res = await apiClient.put(`/cart/${itemId}`, { quantity });
  return res.data;
};

export const deleteCartItem = async (itemId) => {
  const res = await apiClient.delete(`/cart/${itemId}`);
  return res.data;
};

export const clearCart = async () => {
  const res = await apiClient.delete('/cart');
  return res.data;
};

// 4. Orders History
export const createOrder = async (shippingAddress) => {
  const res = await apiClient.post('/orders', { shippingAddress });
  return res.data;
};

export const fetchOrders = async () => {
  const res = await apiClient.get('/orders/myorders');
  return res.data;
};

export const fetchAllOrdersAdmin = async () => {
  const res = await apiClient.get('/orders/all');
  return res.data;
};

export default apiClient;
