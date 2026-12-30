import { useEffect, useState } from 'react';
import Modal from '../common/Modal';
import Alert from '../common/Alert';
import Button from '../common/Button';
import StatusBadge from '../common/StatusBadge';
import { updateUserRole } from '../../services/userService';
import { ROLE_LABELS, ROLES } from '../../utils/constants';

function getInitials(name) {
  if (!name) return '?';
  const parts = name.trim().split(/\s+/);
  return parts[parts.length - 1].charAt(0).toUpperCase();
}

/**
 * Modal Doi vai tro nguoi dung (UC31 - PUT /api/nguoi-dung/{ma}/vai-tro)
 * - Hien thi ro ten, email va vai tro hien tai
 * - Chon maVaiTro moi tu GET /api/vai-tro va hien loi nguyen van thongBao neu nhan ND02 / 403
 */
export default function ChangeRoleModal({
  open,
  targetUser,
  currentUserId,
  roles,
  onClose,
  onUpdated,
}) {
  const [selectedRoleId, setSelectedRoleId] = useState('');
  const [apiError, setApiError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (open && targetUser) {
      setSelectedRoleId(String(targetUser.maVaiTro || ''));
      setApiError(null);
      setSubmitting(false);
    }
  }, [open, targetUser]);

  if (!targetUser) return null;

  const isUnchanged = Number(selectedRoleId) === Number(targetUser.maVaiTro);
  const selectedRoleObj = roles.find((r) => r.maVaiTro === Number(selectedRoleId));
  const isSelfDowngrade =
    targetUser.maNguoiDung === currentUserId &&
    selectedRoleObj &&
    selectedRoleObj.tenVaiTro !== ROLES.ADMIN;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;

    if (!selectedRoleId) {
      setApiError({
        ma: 'ND02',
        thongBao: 'Vui lòng chọn vai trò hợp lệ.',
      });
      return;
    }

    setApiError(null);
    setSubmitting(true);

    try {
      const updated = await updateUserRole(targetUser.maNguoiDung, Number(selectedRoleId));
      onUpdated?.(updated, selectedRoleObj);
    } catch (err) {
      setApiError({
        ma: err?.ma,
        thongBao: err?.thongBao || 'Không thể cập nhật vai trò. Vui lòng thử lại.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      open={open}
      title="Đổi vai trò người dùng"
      onClose={onClose}
      dismissible={!submitting}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={submitting}>
            Hủy
          </Button>
          <Button
            type="submit"
            form="change-role-form"
            variant="primary"
            loading={submitting}
            loadingText="Đang lưu..."
            disabled={isUnchanged}
          >
            Lưu thay đổi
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
        <div className="role-current-row">
          <span>Hiện tại:</span>
          <StatusBadge code={targetUser.tenVaiTro} />
        </div>
      </div>

      {apiError && (
        <div className="mb-4">
          <Alert type="error" code={apiError.ma} message={apiError.thongBao} />
        </div>
      )}

      {isSelfDowngrade && (
        <div className="mb-4">
          <Alert
            type="warning"
            message="Bạn đang thay đổi vai trò của chính mình sang quyền thấp hơn Quản trị viên. Sau khi lưu, bạn sẽ không còn quyền truy cập trang này."
          />
        </div>
      )}

      <form id="change-role-form" onSubmit={handleSubmit} noValidate>
        <div className="form-group">
          <label className="form-label" htmlFor="change-role-select">
            Vai trò mới <span className="form-required">*</span>
          </label>
          <select
            id="change-role-select"
            className={`form-select ${apiError?.ma === 'ND02' ? 'is-invalid' : ''}`}
            value={selectedRoleId}
            onChange={(e) => {
              setSelectedRoleId(e.target.value);
              if (apiError) setApiError(null);
            }}
            disabled={submitting}
          >
            <option value="">-- Chọn vai trò --</option>
            {roles.map((role) => (
              <option key={role.maVaiTro} value={role.maVaiTro}>
                {ROLE_LABELS[role.tenVaiTro] || role.tenVaiTro}
              </option>
            ))}
          </select>
          <span className="form-hint">
            Cấp bậc phân quyền: Quản trị viên &gt; Người đặt lịch &gt; Người tham dự.
          </span>
        </div>
      </form>
    </Modal>
  );
}
