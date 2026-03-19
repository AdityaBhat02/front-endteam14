import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import InputField from '../components/InputField';
import Button from '../components/Button';
import './Auth.css';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);
    try {
      const user = await login(email, password);
      if (user.role === 'CUSTOMER') navigate('/dashboard');
      else if (user.role === 'BUILDER') navigate('/builder-dashboard');
      else if (user.role === 'ADMIN') navigate('/analytics-dashboard');
    } catch (err) {
      setError(err.message || 'Invalid email or password');
    } finally {
      setIsLoading(false);
    }
  };

  const fillDemo = (e, pw) => { setEmail(e); setPassword(pw); setError(''); };

  return (
    <div className="auth-page">
      <div className="auth-card glass">
        <div className="auth-header">
          <div className="auth-icon">🏠</div>
          <h1>Welcome Back</h1>
          <p>Sign in to access your SPIP dashboard</p>
        </div>

        {error && <div className="auth-error-alert">⚠️ {error}</div>}

        <form className="auth-form" onSubmit={handleSubmit}>
          <InputField label="Email Address" type="email" id="login-email" icon="✉️"
            value={email} onChange={(e) => setEmail(e.target.value)} required />
          <InputField label="Password" type="password" id="login-password" icon="🔑"
            value={password} onChange={(e) => setPassword(e.target.value)} required />

          <div className="auth-options">
            <label className="auth-remember"><input type="checkbox" /> Remember me</label>
            <a href="#" className="auth-forgot">Forgot password?</a>
          </div>

          <Button type="submit" variant="primary" block disabled={isLoading}>
            {isLoading ? 'Signing in...' : 'Sign In'}
          </Button>
        </form>

        <div className="auth-divider">or try demo accounts</div>

        <div className="demo-accounts">
          <button type="button" className="demo-btn" onClick={() => fillDemo('customer@spip.com','password123')}>🏡 Buyer/Investor</button>
          <button type="button" className="demo-btn" onClick={() => fillDemo('builder@spip.com','password123')}>🏗️ Builder</button>
          <button type="button" className="demo-btn" onClick={() => fillDemo('admin@spip.com','password123')}>📊 Admin</button>
        </div>

        <div className="auth-demo-info">
          <strong>Register these emails via /signup first:</strong>
          <p>🏡 customer@spip.com / password123</p>
          <p>🏗️ builder@spip.com / password123</p>
          <p>📊 admin@spip.com / password123</p>
        </div>

        <div className="auth-footer">
          Don't have an account? <Link to="/signup">Create one</Link>
        </div>
      </div>
    </div>
  );
}
