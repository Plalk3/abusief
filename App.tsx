
import React, { useState, useEffect } from 'react';
import { 
  HashRouter as Router, 
  Routes, 
  Route, 
  Navigate, 
  useLocation 
} from 'react-router-dom';
import { Layout } from './components/Layout';
import { LoginPage } from './pages/Login';
import { Dashboard } from './pages/Dashboard';
import { Inventory } from './pages/Inventory';
import { Operations } from './pages/Operations';
import { Customers } from './pages/Customers';
import { Users } from './pages/Users';
import { Reports } from './pages/Reports';
import { Settings } from './pages/Settings';
import { POS } from './pages/POS';
import { Assistant } from './pages/Assistant';
import { Attendance } from './pages/Attendance';
import { StorageService } from './services/storage';
import { User, Role } from './types';

// Protected Route Component
interface ProtectedRouteProps {
  children?: React.ReactNode;
  user: User | null;
  adminOnly?: boolean;
}

const ProtectedRoute = ({ children, user, adminOnly }: ProtectedRouteProps) => {
  const location = useLocation();
  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }
  
  if (adminOnly && user.role !== 'admin') {
    return <Navigate to="/attendance" replace />;
  }

  return <>{children}</>;
};

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check for active session
    const storedUser = StorageService.getCurrentUser();
    if (storedUser) {
      setUser(storedUser);
    }
    // Initialize DB with seed data if empty
    StorageService.seedDatabase();
    setLoading(false);
  }, []);

  const handleLogin = (newUser: User) => {
    setUser(newUser);
    StorageService.setCurrentUser(newUser);
  };

  const handleLogout = () => {
    setUser(null);
    StorageService.logout();
  };

  if (loading) return null;

  return (
    <Router>
      <Routes>
        <Route path="/login" element={<LoginPage onLogin={handleLogin} />} />
        
        <Route path="/" element={
          <ProtectedRoute user={user}>
            {user?.role === 'admin' ? (
                <Layout user={user} onLogout={handleLogout}>
                    <Dashboard />
                </Layout>
            ) : (
                <Navigate to="/attendance" replace />
            )}
          </ProtectedRoute>
        } />

        <Route path="/attendance" element={
          <ProtectedRoute user={user}>
            <Layout user={user} onLogout={handleLogout}>
              <Attendance />
            </Layout>
          </ProtectedRoute>
        } />
        
        <Route path="/inventory" element={
          <ProtectedRoute user={user}>
            <Layout user={user} onLogout={handleLogout}>
              <Inventory />
            </Layout>
          </ProtectedRoute>
        } />

        <Route path="/operations" element={
          <ProtectedRoute user={user}>
            <Layout user={user} onLogout={handleLogout}>
              <Operations />
            </Layout>
          </ProtectedRoute>
        } />

        <Route path="/pos" element={
          <ProtectedRoute user={user}>
            <Layout user={user} onLogout={handleLogout}>
              <POS />
            </Layout>
          </ProtectedRoute>
        } />

        <Route path="/customers" element={
          <ProtectedRoute user={user}>
            <Layout user={user} onLogout={handleLogout}>
              <Customers />
            </Layout>
          </ProtectedRoute>
        } />

        <Route path="/users" element={
          <ProtectedRoute user={user} adminOnly>
            <Layout user={user} onLogout={handleLogout}>
              <Users />
            </Layout>
          </ProtectedRoute>
        } />

        <Route path="/reports" element={
          <ProtectedRoute user={user} adminOnly>
            <Layout user={user} onLogout={handleLogout}>
              <Reports />
            </Layout>
          </ProtectedRoute>
        } />

        <Route path="/settings" element={
          <ProtectedRoute user={user}>
            <Layout user={user} onLogout={handleLogout}>
              <Settings />
            </Layout>
          </ProtectedRoute>
        } />

        <Route path="/assistant" element={
          <ProtectedRoute user={user}>
            <Layout user={user} onLogout={handleLogout}>
              <Assistant />
            </Layout>
          </ProtectedRoute>
        } />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
}
