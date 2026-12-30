import { useEffect, useState } from 'react';
import { Navigate, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { CalendarDays, Eye, EyeOff, FlaskConical, Lock, Mail } from 'lucide-react';
import { useAuth } from '../utils/authContext';
import { getMockQuickAccounts } from '../services/authService';
import { getSafeRedirectPath } from '../components/common/ProtectedRoute';
import Alert from '../components/common/Alert';
import Button from '../components/common/Button';
import StatusBadge from '../components/common/StatusBadge';

/**
 * Trang Dang nhap (/dang-nhap) - STT 5 (UC28)
 * - Goi POST /api/dang-nhap { email, matKhau } -> { maNguoiDung, hoTen, email, vaiTro }
 * - Khong co trang/link tu dang ky
 * - Hien thi nguyen van thongBao cho 400 DN03, 401 DN01, 403 DN02 va giu nguyen du lieu da nhap
 * - Dang nhap xong quay lai dung duong dan truoc do (vd: /diem-danh?ma=QR-123)
 */
export default function LoginPage() {
  const { user, loading, login, isMockMode, resetExplicitLogout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();

  const [email, setEmail] = useState('');
  const [matKhau, setMatKhau] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({ email: '', matKhau: '' });
  const [apiError, setApiError] = useState(null);

  const rawRedirect = location.state?.from || searchParams.get('redirect') || '/';
  const redirectTo = getSafeRedirectPath(rawRedirect);
  const hasReturnTarget = redirectTo !== '/';

  useEffect(() => {
    resetExplicitLogout();
  }, [resetExplicitLogout]);

  // Dang kiem tra GET /api/toi -> hien loading gon, tranh nhay form dang nhap
  if (loading) {
    return (
      <div className="auth-loading-screen" role="status" aria-live="polite">
        <span className="auth-loading-spinner" aria-hidden="true" />
        <span className="auth-loading-text">Đang kiểm tra phiên đăng nhập...</span>
      </div>
    );
  }

  // Da dang nhap -> tu dong chuyen ve trang dich
  if (user) {
    return <Navigate to={redirectTo} replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;

    const trimmedEmail = email.trim();
    const nextFieldErrors = {
      email: trimmedEmail ? '' : 'Vui lòng nhập email.',
      matKhau: matKhau.trim() ? '' : 'Vui lòng nhập mật khẩu.',
    };

    if (nextFieldErrors.email || nextFieldErrors.matKhau) {
      setFieldErrors(nextFieldErrors);
      setApiError({
        ma: 'DN03',
        thongBao: 'Vui lòng nhập đầy đủ email và mật khẩu.',
      });
      return;
    }

    setFieldErrors({ email: '', matKhau: '' });
    setApiError(null);
    setSubmitting(true);

    try {
      await login({ email: trimmedEmail, matKhau });
      navigate(redirectTo, { replace: true });
    } catch (err) {
      // Quy uoc #7 & #8: hien thi nguyen van thongBao va giu nguyen email/form da nhap
      setApiError({
        ma: err?.ma,
        thongBao: err?.thongBao || 'Hệ thống gặp lỗi, vui lòng thử lại sau.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handlePickMockAccount = (account) => {
    setEmail(account.email);
    setMatKhau(account.matKhau);
    setFieldErrors({ email: '', matKhau: '' });
    setApiError(null);
  };

  const mockAccounts = isMockMode ? getMockQuickAccounts() : [];

  return (
    <div className="login-page">
      <div className="login-container">
        <div className="login-brand">
          <div className="login-brand-logo" aria-hidden="true">
            <CalendarDays size={24} />
          </div>
          <div>
            <div className="login-brand-name">Quản Lý Lịch Họp</div>
            <div className="login-brand-sub">Hệ thống Quản lý lịch họp &amp; Đặt phòng – Nhóm 1</div>
          </div>
        </div>

        <div className="login-card">
          <div className="login-card-header">
            <h1 className="login-card-title">Đăng nhập</h1>
            <p className="login-card-desc">
              Nhập email và mật khẩu tài khoản nội bộ để tiếp tục.
            </p>
          </div>

          {hasReturnTarget && !apiError && (
            <div className="mb-4">
              <Alert
                type="info"
                message="Vui lòng đăng nhập để tiếp tục truy cập trang bạn vừa mở."
              />
            </div>
          )}

          {apiError && (
            <div className="mb-4">
              <Alert type="error" code={apiError.ma} message={apiError.thongBao} />
            </div>
          )}

          <form onSubmit={handleSubmit} className="login-form" noValidate>
            <div className="form-group">
              <label className="form-label" htmlFor="login-email">
                Email <span className="form-required">*</span>
              </label>
              <div className="input-icon-wrap">
                <span className="input-icon-left" aria-hidden="true">
                  <Mail size={16} />
                </span>
                <input
                  id="login-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  autoFocus
                  disabled={submitting}
                  className={`form-input ${fieldErrors.email ? 'is-invalid' : ''}`}
                  placeholder="ten@nhom1.vn"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (fieldErrors.email) {
                      setFieldErrors((prev) => ({ ...prev, email: '' }));
                    }
                  }}
                />
              </div>
              {fieldErrors.email && <span className="form-error">{fieldErrors.email}</span>}
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="login-password">
                Mật khẩu <span className="form-required">*</span>
              </label>
              <div className="input-icon-wrap has-right">
                <span className="input-icon-left" aria-hidden="true">
                  <Lock size={16} />
                </span>
                <input
                  id="login-password"
                  name="matKhau"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  disabled={submitting}
                  className={`form-input ${fieldErrors.matKhau ? 'is-invalid' : ''}`}
                  placeholder="Nhập mật khẩu"
                  value={matKhau}
                  onChange={(e) => {
                    setMatKhau(e.target.value);
                    if (fieldErrors.matKhau) {
                      setFieldErrors((prev) => ({ ...prev, matKhau: '' }));
                    }
                  }}
                />
                <button
                  type="button"
                  className="password-toggle-btn"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                  title={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                  disabled={submitting}
                >
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
              {fieldErrors.matKhau && <span className="form-error">{fieldErrors.matKhau}</span>}
            </div>

            <Button
              type="submit"
              variant="primary"
              loading={submitting}
              loadingText="Đang đăng nhập..."
              className="login-submit-btn"
            >
              Đăng nhập
            </Button>

            <p className="login-forgot-hint">
              <strong>Quên mật khẩu?</strong> Liên hệ quản trị viên
            </p>
          </form>

          <p className="login-card-note">
            Tài khoản nội bộ do Quản trị viên cấp. Hệ thống không hỗ trợ tự đăng ký tài khoản.
          </p>
        </div>

        {isMockMode && (
          <div className="mock-accounts-card">
            <div className="mock-accounts-header">
              <span className="mock-accounts-title">
                <FlaskConical size={14} aria-hidden="true" />
                Tài khoản test nhanh (Mock)
              </span>
              <span className="mock-accounts-pass">
                Mật khẩu chung: <code>123456</code>
              </span>
            </div>

            <div className="mock-accounts-list">
              {mockAccounts.map((acc) => {
                const isLocked = acc.trangThai === 0;
                return (
                  <button
                    key={acc.email}
                    type="button"
                    className={`mock-account-btn ${isLocked ? 'is-locked' : ''}`}
                    onClick={() => handlePickMockAccount(acc)}
                    disabled={submitting}
                    title={`Điền sẵn ${acc.email}`}
                  >
                    <span className="mock-account-info">
                      <span className="mock-account-name">
                        {acc.hoTen} ({acc.moTa})
                      </span>
                      <span className="mock-account-email">
                        {acc.email}
                        {acc.daDoiMatKhau ? ' • đã đổi MK' : ''}
                      </span>
                    </span>
                    {isLocked ? (
                      <StatusBadge code={0} customLabel="Bị khóa" />
                    ) : (
                      <StatusBadge code={acc.vaiTro} />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <footer className="login-footer">
          © {new Date().getFullYear()} Hệ thống Quản lý lịch họp – Nhóm 1
        </footer>
      </div>
    </div>
  );
}
