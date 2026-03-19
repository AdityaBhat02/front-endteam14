import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import Landing from './pages/Landing';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Dashboard from './pages/Dashboard';
import BuilderDashboard from './pages/BuilderDashboard';
import AnalyticsDashboard from './pages/AnalyticsDashboard';
import Settings from './pages/Settings';
import Profile from './pages/Profile';
import Support from './pages/Support';
import './App.css';

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        {/* Animated background */}
        <div className="bg-orbs">
          <div className="orb"></div>
          <div className="orb"></div>
          <div className="orb"></div>
        </div>
        <div className="bg-grid"></div>

        <Navbar />

        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          
          {/* Role-Based Protected Routes */}
          <Route 
            path="/dashboard" 
            element={
              <ProtectedRoute requiredRole="CUSTOMER">
                <Dashboard />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/builder-dashboard" 
            element={
              <ProtectedRoute requiredRole="BUILDER">
                <BuilderDashboard />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/analytics-dashboard" 
            element={
              <ProtectedRoute requiredRole="ADMIN">
                <AnalyticsDashboard />
              </ProtectedRoute>
            } 
          />
          {/* Common Protected Routes — all roles */}
          <Route
            path="/settings"
            element={
              <ProtectedRoute>
                <Settings />
              </ProtectedRoute>
            }
          />
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <Profile />
              </ProtectedRoute>
            }
          />
          <Route
            path="/support"
            element={
              <ProtectedRoute>
                <Support />
              </ProtectedRoute>
            }
          />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
