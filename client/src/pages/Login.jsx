import React, { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

const Login = () => {
  const { login, register, error: authError } = useContext(AuthContext);
  const navigate = useNavigate();

  // Tab switching state
  const [isLoginTab, setIsLoginTab] = useState(true);

  // Form Fields
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  const [registerUsername, setRegisterUsername] = useState('');
  const [registerFirstName, setRegisterFirstName] = useState('');
  const [registerLastName, setRegisterLastName] = useState('');
  const [registerEmail, setRegisterEmail] = useState('');
  const [registerPassword, setRegisterPassword] = useState('');
  const [registerConfirmPassword, setRegisterConfirmPassword] = useState('');

  // Local Errors
  const [validationError, setValidationError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setValidationError('');
    
    if (!loginEmail || !loginPassword) {
      setValidationError('Please provide email and password.');
      return;
    }

    try {
      setLoading(true);
      await login(loginEmail, loginPassword);
      navigate('/');
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    setValidationError('');

    if (!registerUsername || !registerFirstName || !registerLastName || !registerEmail || !registerPassword || !registerConfirmPassword) {
      setValidationError('Please fill in all registration fields.');
      return;
    }

    if (registerUsername.length < 3) {
      setValidationError('Username must be at least 3 characters.');
      return;
    }

    if (registerPassword.length < 6) {
      setValidationError('Password must be at least 6 characters.');
      return;
    }

    if (registerPassword !== registerConfirmPassword) {
      setValidationError('Passwords do not match.');
      return;
    }

    try {
      setLoading(true);
      await register({
        username: registerUsername,
        firstName: registerFirstName,
        lastName: registerLastName,
        email: registerEmail,
        password: registerPassword
      });
      navigate('/');
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container animate-fade-in" style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: '75vh',
      paddingTop: '40px',
      paddingBottom: '60px'
    }}>
      
      <div className="glass-panel" style={{
        width: '100%',
        maxWidth: '480px',
        padding: '36px',
        boxShadow: 'var(--shadow-neon)'
      }}>
        
        {/* Toggle header tabs */}
        <div style={{
          display: 'flex',
          borderBottom: '1px solid var(--border-light)',
          paddingBottom: '16px',
          marginBottom: '28px',
          justifyContent: 'center',
          gap: '24px'
        }}>
          <button 
            onClick={() => { setIsLoginTab(true); setValidationError(''); }}
            style={{
              fontFamily: 'var(--font-display)',
              fontSize: '1.25rem',
              fontWeight: 700,
              cursor: 'pointer',
              color: isLoginTab ? 'var(--text-white)' : 'var(--text-muted)',
              borderBottom: isLoginTab ? '2.5px solid var(--accent-purple)' : '2.5px solid transparent',
              paddingBottom: '8px',
              transition: 'var(--transition-fast)'
            }}
          >
            Sign In
          </button>
          
          <button 
            onClick={() => { setIsLoginTab(false); setValidationError(''); }}
            style={{
              fontFamily: 'var(--font-display)',
              fontSize: '1.25rem',
              fontWeight: 700,
              cursor: 'pointer',
              color: !isLoginTab ? 'var(--text-white)' : 'var(--text-muted)',
              borderBottom: !isLoginTab ? '2.5px solid var(--accent-purple)' : '2.5px solid transparent',
              paddingBottom: '8px',
              transition: 'var(--transition-fast)'
            }}
          >
            Register
          </button>
        </div>

        {/* Display Errors */}
        {(validationError || authError) && (
          <div style={{
            padding: '12px 16px',
            borderRadius: '8px',
            background: 'rgba(244, 63, 94, 0.1)',
            border: '1px solid rgba(244, 63, 94, 0.25)',
            color: 'hsl(340, 100%, 75%)',
            fontSize: '0.85rem',
            textAlign: 'center',
            marginBottom: '20px'
          }}>
            {validationError || authError}
          </div>
        )}

        {isLoginTab ? (
          /* Sign In Form */
          <form onSubmit={handleLoginSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Email Address</label>
              <input
                type="email"
                placeholder="customer@apparelartisan.com"
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                className="form-input"
                required
              />
            </div>
            
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Password</label>
              <input
                type="password"
                placeholder="••••••"
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                className="form-input"
                required
              />
            </div>

            <button 
              type="submit" 
              disabled={loading}
              className="btn-primary" 
              style={{ width: '100%', marginTop: '12px', padding: '12px' }}
            >
              {loading ? 'Verifying Account...' : 'Sign In'}
            </button>
            
            {/* Quick-fill testing block */}
            <div style={{ 
              marginTop: '16px', 
              padding: '12px', 
              background: 'rgba(139, 92, 246, 0.04)', 
              borderRadius: '8px',
              border: '1px dashed rgba(139, 92, 246, 0.15)',
              fontSize: '0.75rem',
              color: 'var(--text-silver)',
              lineHeight: 1.5
            }}>
              <strong style={{ color: 'var(--accent-gold)' }}>Quick Testing Credentials:</strong><br />
              • Customer: <code>customer@apparelartisan.com</code> / <code>customer123</code><br />
              • Administrator: <code>admin@apparelartisan.com</code> / <code>admin123</code>
            </div>
          </form>
        ) : (
          /* Aligned Register Form */
          <form onSubmit={handleRegisterSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Username *</label>
              <input
                type="text"
                placeholder="johndoe"
                value={registerUsername}
                onChange={(e) => setRegisterUsername(e.target.value)}
                className="form-input"
                required
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">First Name</label>
                <input
                  type="text"
                  placeholder="John"
                  value={registerFirstName}
                  onChange={(e) => setRegisterFirstName(e.target.value)}
                  className="form-input"
                  required
                />
              </div>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Last Name</label>
                <input
                  type="text"
                  placeholder="Doe"
                  value={registerLastName}
                  onChange={(e) => setRegisterLastName(e.target.value)}
                  className="form-input"
                  required
                />
              </div>
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Email Address *</label>
              <input
                type="email"
                placeholder="john@example.com"
                value={registerEmail}
                onChange={(e) => setRegisterEmail(e.target.value)}
                className="form-input"
                required
              />
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Password *</label>
              <input
                type="password"
                placeholder="At least 6 characters"
                value={registerPassword}
                onChange={(e) => setRegisterPassword(e.target.value)}
                className="form-input"
                required
              />
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Confirm Password *</label>
              <input
                type="password"
                placeholder="At least 6 characters"
                value={registerConfirmPassword}
                onChange={(e) => setRegisterConfirmPassword(e.target.value)}
                className="form-input"
                required
              />
            </div>

            <button 
              type="submit" 
              disabled={loading}
              className="btn-accent" 
              style={{ width: '100%', marginTop: '12px', padding: '12px' }}
            >
              {loading ? 'Creating Credentials...' : 'Create Account'}
            </button>
          </form>
        )}

      </div>

    </div>
  );
};

export default Login;
