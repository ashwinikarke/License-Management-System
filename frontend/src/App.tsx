import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './contexts/AuthContext';
import { ProtectedRoute } from './components/ProtectedRoute';
import { Layout } from './components/Layout';
import { LoadingSpinner } from './components/ui/LoadingSpinner';

// Auth pages
import { Login } from './pages/Login';
import { Signup } from './pages/Signup';

// Admin pages
import { AdminDashboard } from './pages/admin/Dashboard';
import { CustomerManagement } from './pages/admin/CustomerManagement';
import { SubscriptionPackManagement } from './pages/admin/SubscriptionPackManagement';
import { SubscriptionManagement } from './pages/admin/SubscriptionManagement';

// Customer pages
import { CustomerDashboard } from './pages/customer/Dashboard';
import { CustomerSubscription } from './pages/customer/Subscription';
import { CustomerProfile } from './pages/customer/Profile';
import { CustomerHistory } from './pages/customer/History';

function App() {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="flex items-center space-x-2">
          <LoadingSpinner size="lg" />
          <span>Loading...</span>
        </div>
      </div>
    );
  }

  return (
    <Routes>
      {/* Public routes */}
      <Route
        path="/login"
        element={!user ? <Login /> : <Navigate to={user.role === 'admin' ? '/admin/dashboard' : '/customer/dashboard'} replace />}
      />
      <Route
        path="/signup"
        element={!user ? <Signup /> : <Navigate to="/customer/dashboard" replace />}
      />

      {/* Protected routes with layout */}
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <Layout />
          </ProtectedRoute>
        }
      >
        {/* Admin routes */}
        <Route
          path="/admin/dashboard"
          element={
            <ProtectedRoute requiredRole="admin">
              <AdminDashboard />
            </ProtectedRoute>
          }
        />

        {/* Customer routes */}
        <Route
          path="/customer/dashboard"
          element={
            <ProtectedRoute requiredRole="customer">
              <CustomerDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/customer/subscription"
          element={
            <ProtectedRoute requiredRole="customer">
              <CustomerSubscription />
            </ProtectedRoute>
          }
        />
        <Route
          path="/customer/profile"
          element={
            <ProtectedRoute requiredRole="customer">
              <CustomerProfile />
            </ProtectedRoute>
          }
        />
        <Route
          path="/customer/history"
          element={
            <ProtectedRoute requiredRole="customer">
              <CustomerHistory />
            </ProtectedRoute>
          }
        />

        {/* Admin management routes */}
        <Route
          path="/admin/customers"
          element={
            <ProtectedRoute requiredRole="admin">
              <CustomerManagement />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/subscription-packs"
          element={
            <ProtectedRoute requiredRole="admin">
              <SubscriptionPackManagement />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/subscriptions"
          element={
            <ProtectedRoute requiredRole="admin">
              <SubscriptionManagement />
            </ProtectedRoute>
          }
        />
      </Route>

      {/* Default redirect */}
      <Route
        path="/"
        element={
          <Navigate 
            to={user ? (user.role === 'admin' ? '/admin/dashboard' : '/customer/dashboard') : '/login'} 
            replace 
          />
        }
      />

      {/* Catch all route */}
      <Route
        path="*"
        element={
          <div className="min-h-screen flex items-center justify-center">
            <div className="text-center">
              <h1 className="text-2xl font-bold text-gray-900">404 - Page Not Found</h1>
              <p className="text-gray-600 mt-2">The page you're looking for doesn't exist.</p>
              <a href="/" className="btn-primary mt-4 inline-block">
                Go Home
              </a>
            </div>
          </div>
        }
      />
    </Routes>
  );
}

export default App;
