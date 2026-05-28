import React, { useState } from 'react';
import { useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { setCredentials } from '../store/authSlice';

function LoginForm() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const response = await axios.post('http://localhost:5000/api/auth/login', {
        email,
        password,
      });
      // Accept both payload layouts (response.data or response.data.user etc.)
      const token = response.data.token;
      const user = response.data.user || response.data;
      
      // Store token and user info
      localStorage.setItem('jwtToken', token);
      localStorage.setItem('token', token);
      dispatch(setCredentials({ token, user }));
      
      navigate('/'); // Redirect to homepage
      window.location.reload(); // Refresh context stores
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Please check your credentials.');
    }
  };

  return (
    <div className="glass-panel" style={{ maxWidth: '400px', margin: '40px auto', padding: '30px' }}>
      <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.75rem', fontWeight: 700, color: 'var(--text-white)', textAlign: 'center', marginBottom: '24px' }}>Login</h2>
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        <div>
          <label className="form-label" htmlFor="email">Email</label>
          <input
            className="form-input"
            id="email"
            type="email"
            placeholder="Enter your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>
        <div>
          <label className="form-label" htmlFor="password">Password</label>
          <input
            className="form-input"
            id="password"
            type="password"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </div>
        {error && <p style={{ color: 'hsl(340, 100%, 75%)', fontSize: '0.8rem', margin: 0 }}>{error}</p>}
        <button
          className="btn-primary"
          type="submit"
          style={{ width: '100%', padding: '12px' }}
        >
          Sign In
        </button>
      </form>
    </div>
  );
}

export default LoginForm;
