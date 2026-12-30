import { useEffect, useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import Modal from '../common/Modal';
import Alert from '../common/Alert';
import Button from '../common/Button';
import { createUser } from '../../services/userService';
import { ROLE_LABELS } from '../../utils/constants';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^(0|\+84)\d{8,10}$/;

const INITIAL_FORM = {
  hoTen: '',
  email: '',
  matKhau: '',
  soDienThoai: '',
  maPhongBan: '',
  maVaiTro: '',
};

/**
 * Modal Tao tai khoan moi (UC29 - POST /api/nguoi-dung)
 * - Giu nguyen du lieu da nhap khi API tra loi 409 ND01, 400 ND02, 400 ND03
 * - Hien thi nguyen van thongBao tu API
 */
export default function CreateUserModal({ open, departments, roles, onClose, onCreated }) {
  const [form, setForm] = useState(INITIAL_FORM);
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [apiError, setApiError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  // Reset form moi khi mo hop thoai moi
  useEffect(() => {
    if (open) {
      setForm(INITIAL_FORM);
      setShowPassword(false);
      setFieldErrors({});
      setApiError(null);
      setSubmitting(false);
    }
  }, [open]);

  const handleChange = (field) => (e) => {
    const value = e.target.value;
    setForm((prev) => ({ ...prev, [field]: value }));
    if (fieldErrors[field]) {
      setFieldErrors((prev) => ({ ...prev, [field]: '' }));
    }
  };

  const validate = () => {
    const errors = {};
    const trimmedName = form.hoTen.trim();
    const trimmedEmail = form.email.trim();
    const trimmedPhone = form.soDienThoai.trim();

    if (!trimmedName) {
      errors.hoTen = 'Vui lòng nhập họ tên.';
    }

    if (!trimmedEmail) {
      errors.email = 'Vui lòng nhập email.';
    } else if (!EMAIL_REGEX.test(trimmedEmail)) {
      errors.email = 'Email không đúng định dạng (ví dụ: ten@nhom1.vn).';
    }

    if (!form.matKhau.trim()) {
      errors.matKhau = 'Vui lòng nhập mật khẩu.';
    }

    if (trimmedPhone) {
      const normalizedPhone = trimmedPhone.replace(/[\s.-]/g, '');
      if (!PHONE_REGEX.test(normalizedPhone)) {
        errors.soDienThoai = 'Số điện thoại không hợp lệ (ví dụ: 0901234567 hoặc +84901234567).';
      }
    }

    if (!form.maPhongBan) {
      errors.maPhongBan = 'Vui lòng chọn phòng ban.';
    }

    if (!form.maVaiTro) {
      errors.maVaiTro = 'Vui lòng chọn vai trò.';
    }

    const hasMissingRequired =
      !trimmedName || !trimmedEmail || !form.matKhau.trim() || !form.maPhongBan || !form.maVaiTro;

    return { errors, hasMissingRequired };
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;

    const { errors, hasMissingRequired } = validate();
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      if (hasMissingRequired) {
        setApiError({
          ma: 'ND03',
          thongBao: 'Vui lòng nhập đầy đủ thông tin bắt buộc.',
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
      const submittedInfo = {
        hoTen: form.hoTen.trim(),
        email: form.email.trim(),
      };
      const created = await createUser({
        ...submittedInfo,
        matKhau: form.matKhau,
        soDienThoai: form.soDienThoai.trim()
          ? form.soDienThoai.trim().replace(/[\s.-]/g, '')
          : null,
        maPhongBan: Number(form.maPhongBan),
        maVaiTro: Number(form.maVaiTro),
      });

      onCreated?.({
        ...submittedInfo,
        ...(created && typeof created === 'object' ? created : {}),
      });
    } catch (err) {
      // Giu nguyen toan bo du lieu da nhap va hien nguyen van thongBao
      const ma = err?.ma;
      const thongBao = err?.thongBao || 'Không thể tạo tài khoản. Vui lòng thử lại.';
      setApiError({ ma, thongBao });

      if (ma === 'ND01') {
        setFieldErrors((prev) => ({ ...prev, email: thongBao }));
      } else if (ma === 'ND02') {
        setFieldErrors((prev) => ({ ...prev, maVaiTro: thongBao }));
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      open={open}
      size="lg"
      title="Tạo tài khoản người dùng mới"
      onClose={onClose}
      dismissible={!submitting}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={submitting}>
            Hủy
          </Button>
          <Button
            type="submit"
            form="create-user-form"
            variant="primary"
            loading={submitting}
            loadingText="Đang tạo..."
          >
            Tạo tài khoản
          </Button>
        </>
      }
    >
      {apiError && (
        <div className="mb-4">
          <Alert type="error" code={apiError.ma} message={apiError.thongBao} />
        </div>
      )}

      <form id="create-user-form" onSubmit={handleSubmit} noValidate>
        <div className="form-grid">
          <div className="form-group">
            <label className="form-label" htmlFor="create-ho-ten">
              Họ tên <span className="form-required">*</span>
            </label>
            <input
              id="create-ho-ten"
              type="text"
              className={`form-input ${fieldErrors.hoTen ? 'is-invalid' : ''}`}
              placeholder="Ví dụ: Trần Minh Hoàng"
              value={form.hoTen}
              onChange={handleChange('hoTen')}
              disabled={submitting}
              autoFocus
            />
            {fieldErrors.hoTen && <span className="form-error">{fieldErrors.hoTen}</span>}
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="create-email">
              Email <span className="form-required">*</span>
            </label>
            <input
              id="create-email"
              type="email"
              className={`form-input ${fieldErrors.email ? 'is-invalid' : ''}`}
              placeholder="hoang.tm@nhom1.vn"
              value={form.email}
              onChange={handleChange('email')}
              disabled={submitting}
              autoComplete="off"
            />
            {fieldErrors.email && <span className="form-error">{fieldErrors.email}</span>}
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="create-mat-khau">
              Mật khẩu <span className="form-required">*</span>
            </label>
            <div className="input-icon-wrap has-right">
              <input
                id="create-mat-khau"
                type={showPassword ? 'text' : 'password'}
                className={`form-input ${fieldErrors.matKhau ? 'is-invalid' : ''}`}
                style={{ paddingLeft: 12 }}
                placeholder="Nhập mật khẩu khởi tạo"
                value={form.matKhau}
                onChange={handleChange('matKhau')}
                disabled={submitting}
                autoComplete="new-password"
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

          <div className="form-group">
            <label className="form-label" htmlFor="create-sdt">
              Số điện thoại
            </label>
            <input
              id="create-sdt"
              type="tel"
              className={`form-input ${fieldErrors.soDienThoai ? 'is-invalid' : ''}`}
              placeholder="0901234567 (tùy chọn)"
              value={form.soDienThoai}
              onChange={handleChange('soDienThoai')}
              disabled={submitting}
            />
            {fieldErrors.soDienThoai ? (
              <span className="form-error">{fieldErrors.soDienThoai}</span>
            ) : (
              <span className="form-hint">Có thể bỏ trống nếu chưa có.</span>
            )}
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="create-phong-ban">
              Phòng ban <span className="form-required">*</span>
            </label>
            <select
              id="create-phong-ban"
              className={`form-select ${fieldErrors.maPhongBan ? 'is-invalid' : ''}`}
              value={form.maPhongBan}
              onChange={handleChange('maPhongBan')}
              disabled={submitting}
            >
              <option value="">-- Chọn phòng ban --</option>
              {departments.map((dept) => (
                <option key={dept.maPhongBan} value={dept.maPhongBan}>
                  {dept.tenPhongBan}
                </option>
              ))}
            </select>
            {fieldErrors.maPhongBan && (
              <span className="form-error">{fieldErrors.maPhongBan}</span>
            )}
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="create-vai-tro">
              Vai trò <span className="form-required">*</span>
            </label>
            <select
              id="create-vai-tro"
              className={`form-select ${fieldErrors.maVaiTro ? 'is-invalid' : ''}`}
              value={form.maVaiTro}
              onChange={handleChange('maVaiTro')}
              disabled={submitting}
            >
              <option value="">-- Chọn vai trò --</option>
              {roles.map((role) => (
                <option key={role.maVaiTro} value={role.maVaiTro}>
                  {ROLE_LABELS[role.tenVaiTro] || role.tenVaiTro}
                </option>
              ))}
            </select>
            {fieldErrors.maVaiTro && <span className="form-error">{fieldErrors.maVaiTro}</span>}
          </div>
        </div>
      </form>
    </Modal>
  );
}
