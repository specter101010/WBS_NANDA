import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../hooks';

/**
 * Proteksi route yang butuh login
 * Pakai di router:
 *   <Route element={<ProtectedRoute />}>
 *     <Route path="/dashboard" element={<Dashboard />} />
 *   </Route>
 */
export const ProtectedRoute = () => {
  const { isLoggedIn, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <span className="text-gray-500">Memuat...</span>
      </div>
    );
  }

  return isLoggedIn ? <Outlet /> : <Navigate to="/login" replace />;
};

/**
 * Proteksi route khusus superadmin
 *   <Route element={<SuperAdminRoute />}>
 *     <Route path="/dashboard/users" element={<ManajemenUser />} />
 *   </Route>
 */
export const SuperAdminRoute = () => {
  const { isLoggedIn, isSuperAdmin, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <span className="text-gray-500">Memuat...</span>
      </div>
    );
  }

  if (!isLoggedIn)    return <Navigate to="/login"      replace />;
  if (!isSuperAdmin)  return <Navigate to="/dashboard"  replace />;

  return <Outlet />;
};
