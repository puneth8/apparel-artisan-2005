import React, { createContext, useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from './AuthContext';

export const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const { isAuthenticated, token } = useContext(AuthContext);
  
  const [cart, setCart] = useState(() => {
    const savedCart = localStorage.getItem('cart');
    return savedCart ? JSON.parse(savedCart) : [];
  });

  // Re-fetch cart from backend when user logs in
  useEffect(() => {
    if (isAuthenticated && token) {
      fetchBackendCart();
    } else {
      // Reload guest cart from local storage on logout
      const savedCart = localStorage.getItem('cart');
      setCart(savedCart ? JSON.parse(savedCart) : []);
    }
  }, [isAuthenticated, token]);

  // Persist guest cart to local storage only if not logged in
  useEffect(() => {
    if (!isAuthenticated) {
      localStorage.setItem('cart', JSON.stringify(cart));
    }
  }, [cart, isAuthenticated]);

  // Fetch Cart Items from server
  const fetchBackendCart = async () => {
    try {
      const res = await axios.get('/api/cart');
      if (res.data && res.data.success) {
        // Map backend CartItem model structures to matching frontend structures
        const mappedCart = res.data.cart.map(item => ({
          _id: item._id, // backend CartItem ID
          product: item.product._id,
          title: item.product.name,
          price: item.product.price,
          image: item.product.imageUrl,
          size: item.size,
          color: item.color,
          quantity: item.quantity
        }));
        setCart(mappedCart);
      }
    } catch (err) {
      console.error('Failed to load cart from database:', err.message);
    }
  };

  // Add an item to the cart
  const addToCart = async (product, size, color, quantity = 1) => {
    const qty = Number(quantity);

    if (isAuthenticated) {
      try {
        await axios.post('/api/cart', {
          productId: product._id,
          quantity: qty,
          size,
          color
        });
        await fetchBackendCart(); // Refresh cart state from DB
      } catch (err) {
        console.error('Database cart add failed:', err.message);
        alert(err.response?.data?.message || 'Failed to add item to database cart.');
      }
    } else {
      // Guest User Fallback
      setCart((prevCart) => {
        const existingItemIdx = prevCart.findIndex(
          (item) =>
            item.product === product._id &&
            item.size === size &&
            item.color === color
        );

        if (existingItemIdx > -1) {
          const updated = [...prevCart];
          updated[existingItemIdx].quantity += qty;
          return updated;
        } else {
          return [
            ...prevCart,
            {
              product: product._id,
              title: product.name,
              price: product.price,
              image: product.imageUrl,
              size,
              color,
              quantity: qty
            }
          ];
        }
      });
    }
  };

  // Adjust item quantities
  const updateQuantity = async (productId, size, color, quantity) => {
    const qty = Number(quantity);

    if (isAuthenticated) {
      try {
        // Find backend item ID in cart state
        const item = cart.find(
          c => c.product === productId && c.size === size && c.color === color
        );
        if (!item) return;

        if (qty <= 0) {
          await removeFromCart(productId, size, color);
          return;
        }

        await axios.put(`/api/cart/${item._id}`, { quantity: qty });
        await fetchBackendCart(); // Refresh cart from DB
      } catch (err) {
        console.error('Database cart update failed:', err.message);
        alert(err.response?.data?.message || 'Failed to update cart quantity.');
      }
    } else {
      // Guest User Fallback
      if (qty <= 0) {
        removeFromCart(productId, size, color);
        return;
      }

      setCart((prevCart) =>
        prevCart.map((item) =>
          item.product === productId && item.size === size && item.color === color
            ? { ...item, quantity: qty }
            : item
        )
      );
    }
  };

  // Remove single variation row from cart
  const removeFromCart = async (productId, size, color) => {
    if (isAuthenticated) {
      try {
        const item = cart.find(
          c => c.product === productId && c.size === size && c.color === color
        );
        if (!item) return;

        await axios.delete(`/api/cart/${item._id}`);
        await fetchBackendCart(); // Refresh cart from DB
      } catch (err) {
        console.error('Database cart item removal failed:', err.message);
      }
    } else {
      // Guest User Fallback
      setCart((prevCart) =>
        prevCart.filter(
          (item) =>
            !(
              item.product === productId &&
              item.size === size &&
              item.color === color
            )
        )
      );
    }
  };

  // Clear shopping cart completely
  const clearCart = async () => {
    if (isAuthenticated) {
      try {
        await axios.delete('/api/cart');
        setCart([]);
      } catch (err) {
        console.error('Database cart clear failed:', err.message);
      }
    } else {
      // Guest User Fallback
      setCart([]);
    }
  };

  // Pricing calculations
  const subtotal = Number(
    cart.reduce((acc, item) => acc + item.price * item.quantity, 0).toFixed(2)
  );
  
  const shippingPrice = subtotal === 0 ? 0 : subtotal >= 100 ? 0 : 7.99;
  const total = Number((subtotal + shippingPrice).toFixed(2));
  const cartItemsCount = cart.reduce((acc, item) => acc + item.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        cart,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        subtotal,
        shippingPrice,
        total,
        cartItemsCount,
        fetchBackendCart
      }}
    >
      {children}
    </CartContext.Provider>
  );
};
