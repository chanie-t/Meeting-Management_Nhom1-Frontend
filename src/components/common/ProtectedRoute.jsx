import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../../utils/authContext';
import ForbiddenPage from '../../pages/ForbiddenPage';

/**
 * Kiem tra duong dan redirect noi bo an toan (tranh open redirect va tranh vong lap /dang-nhap).
 */
export function getSafeRedirectPath(candidate) {
  if (typeof candidate !== 'string') return '/';
  const trimmed = candidate.trim();
  if (!trimmed.startsWith('/') || trimmed.startsWith('//')) return '/';
  if (trimmed === '/dang-nhap' || trimmed.startsWith('/dang-nhap?') || trimmed.startsWith('/dang-nhap/')) {
    return '/';
  }
  return trimmed;
}

/**
 * ProtectedRoute:
 * 1. Dang goi GET /api/toi -> hien man hinh loading gon, khong nhay man hinh.
 * 2. Chua dang nhap -> chuyen /dang-nhap va luu lai URL + query string (vd /diem-danh?ma=QR-123).
 * 3. Da dang nhap nhung khong du vai tro (minRole) -> hien Trang bao khong co quyen (403).
 * 4. Hop le -> render children hoac <Outlet />.
 */
export default function ProtectedRoute({ minRole, children }) {
  const { user, loading, hasMinRole, isExplicitLogout } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="auth-loading-screen" role="status" aria-live="polite">
        <span className="auth-loading-spinner" aria-hidden="true" />
        <span className="auth-loading-text">Đang kiểm tra phiên đăng nhập...</span>
      </div>
    );
  }

  if (!user) {
    if (isExplicitLogout()) {
      return <Navigate to="/dang-nhap" replace />;
    }

    const returnUrl = getSafeRedirectPath(`${location.pathname}${location.search}${location.hash}`);
    const loginPath =
      returnUrl !== '/' ? `/dang-nhap?redirect=${encodeURIComponent(returnUrl)}` : '/dang-nhap';

    return <Navigate to={loginPath} state={{ from: returnUrl }} replace />;
  }

  if (minRole && !hasMinRole(minRole)) {
    return <ForbiddenPage requiredRole={minRole} />;
  }

  return children || <Outlet />;
}
