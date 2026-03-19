import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import InputField from '../components/InputField';
import Button from '../components/Button';
import './Auth.css';

export default function Signup() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [role, setRole] = useState('CUSTOMER');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { signup } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (password !== confirm) { setError('Passwords do not match'); return; }
    if (!name || !email || !phone) { setError('Please fill in all required fields'); return; }

    setIsLoading(true);
    try {
      const user = await signup(name, email, password, role, phone);
      if (user.role === 'CUSTOMER') navigate('/dashboard');
      else if (user.role === 'BUILDER') navigate('/builder-dashboard');
      else if (user.role === 'ADMIN') navigate('/analytics-dashboard');
    } catch (err) {
      setError(err.message || 'Registration failed');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card glass">
        <div className="auth-header">
          <div className="auth-icon">📐</div>
          <h1>Create Account</h1>
          <p>Start exploring verified plots with SPIP</p>
        </div>

        {error && (
          <div className="auth-error-alert">
            ⚠️ {error}
          </div>
        )}

        <form className="auth-form" onSubmit={handleSubmit}>
          {/* Role selector */}
          <div className="role-selector">
            <button
              type="button"
              className={`role-btn ${role === 'CUSTOMER' ? 'active' : ''}`}
              onClick={() => setRole('CUSTOMER')}
            >
              🏡 Buyer / Investor
            </button>
            <button
              type="button"
              className={`role-btn ${role === 'BUILDER' ? 'active' : ''}`}
              onClick={() => setRole('BUILDER')}
            >
              🏗️ Builder
            </button>
          </div>

          <InputField
            label="Full Name"
            type="text"
            id="signup-name"
            icon="👤"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
          <InputField
            label="Email Address"
            type="email"
            id="signup-email"
            icon="✉️"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <InputField
            label="Phone Number"
            type="tel"
            id="signup-phone"
            icon="📱"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            required
          />
          {role === 'BUILDER' && (
            <InputField
              label="Company/Office Address"
              type="text"
              id="signup-address"
              icon="🏢"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              required
            />
          )}
          <InputField
            label="Password"
            type="password"
            id="signup-password"
            icon="🔑"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <InputField
            label="Confirm Password"
            type="password"
            id="signup-confirm"
            icon="🔒"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            required
          />

          <Button 
            type="submit" 
            variant="primary" 
            block
            disabled={isLoading}
          >
            {isLoading ? 'Creating Account...' : 'Create Account'}
          </Button>
        </form>

        <div className="auth-footer">
          Already have an account?{' '}
          <Link to="/login">Sign in</Link>
        </div>
      </div>
    </div>
  );
}
