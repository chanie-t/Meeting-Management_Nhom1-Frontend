import { useEffect, useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import Modal from '../common/Modal';
import Alert from '../common/Alert';
import Button from '../common/Button';
import StatusBadge from '../common/StatusBadge';
import { resetUserPassword } from '../../services/userService';

function getInitials(name) {
  if (!name) return '?';
  const parts = name.trim().split(/\s+/);
  return parts[parts.length - 1].charAt(0).toUpperCase();
}

/**
 * Modal Admin dat lai mat khau cho nguoi dung (chi ADMIN - PUT /api/nguoi-dung/{ma}/mat-khau)
 * - Hien thi ro ho ten, email, vai tro tai khoan dang dat lai
 * - Kiem tra khong de trong va khop giua Mat khau moi & Xac nhan mat khau moi
 * - Giu nguyen du lieu khi co loi va hien nguyen van thongBao
 */
export default function ResetPasswordModal({ open, targetUser, onClose, onResetSuccess }) {
  const [matKhauMoi, setMatKhauMoi] = useState('');
  const [xacNhanMatKhau, setXacNhanMatKhau] = useState('');
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [apiError, setApiError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (open && targetUser) {
      setMatKhauMoi('');
      setXacNhanMatKhau('');
      setShowNew(false);
      setShowConfirm(false);
      setFieldErrors({});
      setApiError(null);
      setSubmitting(false);
    }
  }, [open, targetUser]);

  if (!targetUser) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;

    const errors = {};
    if (!matKhauMoi.trim()) {
      errors.matKhauMoi = 'Vui lòng nhập mật khẩu mới.';
    }
    if (!xacNhanMatKhau.trim()) {
      errors.xacNhanMatKhau = 'Vui lòng xác nhận mật khẩu mới.';
    } else if (matKhauMoi && xacNhanMatKhau !== matKhauMoi) {
      errors.xacNhanMatKhau = 'Xác nhận mật khẩu mới không khớp.';
    }

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      if (!matKhauMoi.trim() || !xacNhanMatKhau.trim()) {
        setApiError({
          ma: 'ND03',
          thongBao: 'Vui lòng nhập đầy đủ mật khẩu mới và xác nhận mật khẩu.',
        });
      } else {
        setApiError(null);
      }
      return;
    }

    setFieldErrors({});
    setApiError(null);
    setSubmitting(true);

    try {
      await resetUserPassword(targetUser.maNguoiDung, matKhauMoi);
      onResetSuccess?.(targetUser);
    } catch (err) {
      setApiError({
        ma: err?.ma,
        thongBao: err?.thongBao || 'Không thể đặt lại mật khẩu. Vui lòng thử lại.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      open={open}
      title="Đặt lại mật khẩu"
      onClose={onClose}
      dismissible={!submitting}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={submitting}>
            Hủy
          </Button>
          <Button
            type="submit"
            form="reset-password-form"
            variant="primary"
            loading={submitting}
            loadingText="Đang cập nhật..."
          >
            Đặt lại mật khẩu
          </Button>
        </>
      }
    >
      <div className="role-target-card">
        <div className="user-row-person">
          <div
            className={`user-row-avatar ${targetUser.trangThai === 0 ? 'is-locked' : ''}`}
            aria-hidden="true"
          >
            {getInitials(targetUser.hoTen)}
          </div>
          <div className="role-target-meta">
            <span className="role-target-name">{targetUser.hoTen}</span>
            <span className="role-target-email">{targetUser.email}</span>
          </div>
        </div>
        <StatusBadge code={targetUser.tenVaiTro} />
      </div>

      {apiError && (
        <div className="mb-4">
          <Alert type="error" code={apiError.ma} message={apiError.thongBao} />
        </div>
      )}

      <form id="reset-password-form" onSubmit={handleSubmit} className="password-form" noValidate>
        <div className="form-group">
          <label className="form-label" htmlFor="reset-new-password">
            Mật khẩu mới <span className="form-required">*</span>
          </label>
          <div className="input-icon-wrap has-right">
            <input
              id="reset-new-password"
              type={showNew ? 'text' : 'password'}
              className={`form-input ${fieldErrors.matKhauMoi ? 'is-invalid' : ''}`}
              style={{ paddingLeft: 12 }}
              placeholder="Nhập mật khẩu mới cho tài khoản"
              value={matKhauMoi}
              onChange={(e) => {
                setMatKhauMoi(e.target.value);
                if (fieldErrors.matKhauMoi) {
                  setFieldErrors((prev) => ({ ...prev, matKhauMoi: '' }));
                }
              }}
              disabled={submitting}
              autoComplete="new-password"
              autoFocus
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
          {fieldErrors.matKhauMoi && <span className="form-error">{fieldErrors.matKhauMoi}</span>}
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="reset-confirm-password">
            Xác nhận mật khẩu mới <span className="form-required">*</span>
          </label>
          <div className="input-icon-wrap has-right">
            <input
              id="reset-confirm-password"
              type={showConfirm ? 'text' : 'password'}
              className={`form-input ${fieldErrors.xacNhanMatKhau ? 'is-invalid' : ''}`}
              style={{ paddingLeft: 12 }}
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
              aria-label={showConfirm ? 'Ẩn xác nhận mật khẩu' : 'Hiện xác nhận mật khẩu'}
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
      </form>
    </Modal>
  );
}
