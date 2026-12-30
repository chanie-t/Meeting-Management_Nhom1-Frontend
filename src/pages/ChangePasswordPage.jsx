import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Eye, EyeOff, KeyRound, Lock, LogOut } from 'lucide-react';
import PageHeader from '../components/common/PageHeader';
import Alert from '../components/common/Alert';
import Button from '../components/common/Button';
import StatusBadge from '../components/common/StatusBadge';
import { changeMyPassword } from '../services/userService';
import { useAuth } from '../utils/authContext';

function getInitials(name) {
  if (!name) return '?';
  const parts = name.trim().split(/\s+/);
  return parts[parts.length - 1].charAt(0).toUpperCase();
}

/**
 * Trang Tu doi mat khau (/doi-mat-khau) - STT 6
 * Mo cho CA 3 VAI TRO da dang nhap (ADMIN, NGUOI_DAT_LICH, NGUOI_THAM_DU).
 * - Bat buoc nhap dung mat khau hien tai (matKhauCu)
 * - Goi PUT /api/toi/mat-khau { matKhauCu, matKhauMoi }
 * - Loi API (vd sai mat khau cu) hien nguyen van thongBao va giu nguyen form
 */
export default function ChangePasswordPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [matKhauCu, setMatKhauCu] = useState('');
  const [matKhauMoi, setMatKhauMoi] = useState('');
  const [xacNhanMatKhau, setXacNhanMatKhau] = useState('');

  const [showOld, setShowOld] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [fieldErrors, setFieldErrors] = useState({});
  const [apiError, setApiError] = useState(null);
  const [successMessage, setSuccessMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;

    const errors = {};
    if (!matKhauCu.trim()) {
      errors.matKhauCu = 'Vui lòng nhập mật khẩu hiện tại.';
    }
    if (!matKhauMoi.trim()) {
      errors.matKhauMoi = 'Vui lòng nhập mật khẩu mới.';
    } else if (matKhauCu && matKhauMoi === matKhauCu) {
      errors.matKhauMoi = 'Mật khẩu mới phải khác mật khẩu hiện tại.';
    }
    if (!xacNhanMatKhau.trim()) {
      errors.xacNhanMatKhau = 'Vui lòng xác nhận mật khẩu mới.';
    } else if (matKhauMoi && xacNhanMatKhau !== matKhauMoi) {
      errors.xacNhanMatKhau = 'Xác nhận mật khẩu mới không khớp.';
    }

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      setSuccessMessage('');
      if (!matKhauCu.trim() || !matKhauMoi.trim() || !xacNhanMatKhau.trim()) {
        setApiError({
          ma: 'ND03',
          thongBao: 'Vui lòng nhập đầy đủ các trường mật khẩu bắt buộc.',
        });
      } else {
        setApiError(null);
      }
      return;
    }

    setFieldErrors({});
    setApiError(null);
    setSuccessMessage('');
    setSubmitting(true);

    try {
      const res = await changeMyPassword({ matKhauCu, matKhauMoi });
      setSuccessMessage(
        res?.thongBao ||
          'Đổi mật khẩu thành công. Từ lần đăng nhập tiếp theo, vui lòng sử dụng mật khẩu mới.'
      );
      setMatKhauCu('');
      setMatKhauMoi('');
      setXacNhanMatKhau('');
    } catch (err) {
      // Hien nguyen van thongBao va giu nguyen du lieu da nhap trong form
      const ma = err?.ma;
      const thongBao = err?.thongBao || 'Không thể đổi mật khẩu. Vui lòng thử lại.';
      setApiError({ ma, thongBao });

      if (ma === 'MK01') {
        setFieldErrors((prev) => ({ ...prev, matKhauCu: thongBao }));
      } else if (ma === 'MK02') {
        setFieldErrors((prev) => ({ ...prev, matKhauMoi: thongBao }));
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleLogoutToTest = async () => {
    await logout();
    navigate('/dang-nhap', { replace: true });
  };

  return (
    <div className="change-password-page">
      <PageHeader
        title="Đổi mật khẩu"
        subtitle="Cập nhật mật khẩu đăng nhập cho tài khoản cá nhân của bạn."
        actions={
          <Link to="/" className="btn btn-secondary">
            <ArrowLeft size={16} />
            <span>Về trang chủ</span>
          </Link>
        }
      />

      <div className="card change-password-card">
        <div className="card-header">
          <div className="change-password-header-title">
            <KeyRound size={18} aria-hidden="true" />
            <h2 className="card-title">Thông tin đổi mật khẩu</h2>
          </div>
        </div>

        <div className="card-body">
          {user && (
            <div className="role-target-card">
              <div className="user-row-person">
                <div className="user-row-avatar" aria-hidden="true">
                  {getInitials(user.hoTen)}
                </div>
                <div className="role-target-meta">
                  <span className="role-target-name">{user.hoTen}</span>
                  <span className="role-target-email">{user.email}</span>
                </div>
              </div>
              <StatusBadge code={user.vaiTro} />
            </div>
          )}

          {successMessage && (
            <div className="mb-4">
              <Alert type="success" message={successMessage} />
              <div className="change-password-success-actions">
                <Button variant="secondary" size="sm" onClick={handleLogoutToTest}>
                  <LogOut size={14} />
                  <span>Đăng xuất để đăng nhập bằng mật khẩu mới</span>
                </Button>
              </div>
            </div>
          )}

          {apiError && (
            <div className="mb-4">
              <Alert type="error" code={apiError.ma} message={apiError.thongBao} />
            </div>
          )}

          <form onSubmit={handleSubmit} className="password-form" noValidate>
            <div className="form-group">
              <label className="form-label" htmlFor="self-old-password">
                Mật khẩu hiện tại <span className="form-required">*</span>
              </label>
              <div className="input-icon-wrap has-right">
                <span className="input-icon-left" aria-hidden="true">
                  <Lock size={16} />
                </span>
                <input
                  id="self-old-password"
                  type={showOld ? 'text' : 'password'}
                  className={`form-input ${fieldErrors.matKhauCu ? 'is-invalid' : ''}`}
                  placeholder="Nhập mật khẩu hiện tại"
                  value={matKhauCu}
                  onChange={(e) => {
                    setMatKhauCu(e.target.value);
                    if (fieldErrors.matKhauCu) {
                      setFieldErrors((prev) => ({ ...prev, matKhauCu: '' }));
                    }
                  }}
                  disabled={submitting}
                  autoComplete="current-password"
                  autoFocus
                />
                <button
                  type="button"
                  className="password-toggle-btn"
                  onClick={() => setShowOld((prev) => !prev)}
                  aria-label={showOld ? 'Ẩn mật khẩu hiện tại' : 'Hiện mật khẩu hiện tại'}
                  title={showOld ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                  disabled={submitting}
                >
                  {showOld ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
              {fieldErrors.matKhauCu && <span className="form-error">{fieldErrors.matKhauCu}</span>}
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="self-new-password">
                Mật khẩu mới <span className="form-required">*</span>
              </label>
              <div className="input-icon-wrap has-right">
                <span className="input-icon-left" aria-hidden="true">
                  <KeyRound size={16} />
                </span>
                <input
                  id="self-new-password"
                  type={showNew ? 'text' : 'password'}
                  className={`form-input ${fieldErrors.matKhauMoi ? 'is-invalid' : ''}`}
                  placeholder="Nhập mật khẩu mới"
                  value={matKhauMoi}
                  onChange={(e) => {
                    setMatKhauMoi(e.target.value);
                    if (fieldErrors.matKhauMoi) {
                      setFieldErrors((prev) => ({ ...prev, matKhauMoi: '' }));
                    }
                  }}
                  disabled={submitting}
                  autoComplete="new-password"
                />
                <button
                  type="button"
                  className="password-toggle-btn"
                  onClick={() => setShowNew((prev) => !prev)}
                  aria-label={showNew ? 'Ẩn mật khẩu mới' : 'Hiện mật khẩu mới'}
                  title={showNew ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                  disabled={submitting}
                >
                  {showNew ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
              {fieldErrors.matKhauMoi ? (
                <span className="form-error">{fieldErrors.matKhauMoi}</span>
              ) : (
                <span className="form-hint">Mật khẩu mới không được trùng với mật khẩu hiện tại.</span>
              )}
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="self-confirm-password">
                Xác nhận mật khẩu mới <span className="form-required">*</span>
              </label>
              <div className="input-icon-wrap has-right">
                <span className="input-icon-left" aria-hidden="true">
                  <KeyRound size={16} />
                </span>
                <input
                  id="self-confirm-password"
                  type={showConfirm ? 'text' : 'password'}
                  className={`form-input ${fieldErrors.xacNhanMatKhau ? 'is-invalid' : ''}`}
                  placeholder="Nhập lại mật khẩu mới"
                  value={xacNhanMatKhau}
                  onChange={(e) => {
                    setXacNhanMatKhau(e.target.value);
                    if (fieldErrors.xacNhanMatKhau) {
                      setFieldErrors((prev) => ({ ...prev, xacNhanMatKhau: '' }));
                    }
                  }}
                  disabled={submitting}
                  autoComplete="new-password"
                />
                <button
                  type="button"
                  className="password-toggle-btn"
                  onClick={() => setShowConfirm((prev) => !prev)}
                  aria-label={showConfirm ? 'Ẩn xác nhận mật khẩu mới' : 'Hiện xác nhận mật khẩu mới'}
                  title={showConfirm ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                  disabled={submitting}
                >
                  {showConfirm ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
              {fieldErrors.xacNhanMatKhau && (
                <span className="form-error">{fieldErrors.xacNhanMatKhau}</span>
              )}
            </div>

            <div className="form-actions">
              <Button
                variant="secondary"
                disabled={submitting}
                onClick={() => {
                  setMatKhauCu('');
                  setMatKhauMoi('');
                  setXacNhanMatKhau('');
                  setFieldErrors({});
                  setApiError(null);
                  setSuccessMessage('');
                }}
              >
                Làm mới
              </Button>
              <Button
                type="submit"
                variant="primary"
                loading={submitting}
                loadingText="Đang cập nhật..."
              >
                Lưu mật khẩu mới
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
