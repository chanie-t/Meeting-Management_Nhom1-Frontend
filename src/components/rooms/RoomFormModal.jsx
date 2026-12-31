import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Modal from '../common/Modal';
import Alert from '../common/Alert';
import Button from '../common/Button';
import { createRoom, updateRoom } from '../../services/roomService';

const EMPTY_FORM = {
  tenPhong: '',
  viTri: '',
  sucChua: '',
  trangThai: 'HOAT_DONG',
  moTa: '',
};

/**
 * RoomFormModal - Dung chung cho Them phong (POST /api/phong-hop)
 * va Sua phong (PUT /api/phong-hop/{ma}) danh cho ADMIN (STT 7 - UC17).
 * Quy tac: Gap 400/409 -> hien thi nguyen van thongBao, giu nguyen form da nhap.
 */
export default function RoomFormModal({ open, editingRoom, onClose, onSaved }) {
  const navigate = useNavigate();
  const isEdit = Boolean(editingRoom);

  const [form, setForm] = useState(EMPTY_FORM);
  const [fieldErrors, setFieldErrors] = useState({});
  const [apiError, setApiError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!open) return;
    if (editingRoom) {
      setForm({
        tenPhong: editingRoom.tenPhong || '',
        viTri: editingRoom.viTri || '',
        sucChua:
          editingRoom.sucChua !== null && editingRoom.sucChua !== undefined
            ? String(editingRoom.sucChua)
            : '',
        trangThai: editingRoom.trangThai || 'HOAT_DONG',
        moTa: editingRoom.moTa || '',
      });
    } else {
      setForm(EMPTY_FORM);
    }
    setFieldErrors({});
    setApiError(null);
  }, [open, editingRoom]);

  const handleChange = (field) => (e) => {
    const value = e.target.value;
    setForm((prev) => ({ ...prev, [field]: value }));
    if (fieldErrors[field]) {
      setFieldErrors((prev) => ({ ...prev, [field]: '' }));
    }
    if (apiError) {
      setApiError(null);
    }
  };

  const validateClient = () => {
    const errors = {};
    const tenPhong = form.tenPhong.trim();
    const viTri = form.viTri.trim();
    const sucChua = Number(form.sucChua);

    if (!tenPhong) {
      errors.tenPhong = 'Vui lòng nhập tên phòng họp.';
    } else if (tenPhong.length > 100) {
      errors.tenPhong = 'Tên phòng không được vượt quá 100 ký tự.';
    }

    if (!viTri) {
      errors.viTri = 'Vui lòng nhập vị trí phòng họp.';
    } else if (viTri.length > 150) {
      errors.viTri = 'Vị trí không được vượt quá 150 ký tự.';
    }

    if (form.sucChua === '' || !Number.isInteger(sucChua) || sucChua <= 0) {
      errors.sucChua = 'Sức chứa phải là số nguyên dương lớn hơn 0 (RB07).';
    }

    if (form.moTa.trim().length > 500) {
      errors.moTa = 'Mô tả tiện ích không được vượt quá 500 ký tự.';
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setApiError(null);

    if (!validateClient()) return;

    setSubmitting(true);
    try {
      const payload = {
        tenPhong: form.tenPhong.trim(),
        viTri: form.viTri.trim(),
        sucChua: Number(form.sucChua),
        moTa: form.moTa.trim() || null,
        trangThai: form.trangThai,
      };

      const saved = isEdit
        ? await updateRoom(editingRoom.maPhong, payload)
        : await createRoom(payload);

      onSaved?.(saved, isEdit);
    } catch (err) {
      if (err?.status === 401) {
        navigate('/dang-nhap', { replace: true });
        return;
      }
      // Giu nguyen form da nhap va hien nguyen van thongBao tu API (PH01, PH02, Q02...)
      setApiError({
        ma: err?.ma,
        thongBao:
          err?.thongBao ||
          (isEdit
            ? 'Không thể cập nhật thông tin phòng họp. Vui lòng thử lại.'
            : 'Không thể thêm phòng họp mới. Vui lòng thử lại.'),
      });
    } finally {
      setSubmitting(false);
    }
  };

  const formId = 'room-form-modal';

  return (
    <Modal
      open={open}
      size="lg"
      title={isEdit ? `Chỉnh sửa phòng họp #${editingRoom.maPhong}` : 'Thêm phòng họp mới'}
      onClose={onClose}
      dismissible={!submitting}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={submitting}>
            Hủy
          </Button>
          <Button type="submit" form={formId} variant="primary" loading={submitting}>
            {isEdit ? 'Lưu thay đổi' : 'Thêm phòng họp'}
          </Button>
        </>
      }
    >
      {apiError && (
        <div className="mb-4">
          <Alert type="error" code={apiError.ma} message={apiError.thongBao} />
        </div>
      )}

      <form id={formId} onSubmit={handleSubmit} noValidate>
        <div className="form-grid">
          <div className="form-group full-width">
            <label className="form-label" htmlFor="room-ten-phong">
              Tên phòng họp <span className="form-required">*</span>
            </label>
            <input
              id="room-ten-phong"
              type="text"
              maxLength={100}
              className={`form-input ${fieldErrors.tenPhong ? 'is-invalid' : ''}`}
              placeholder="Ví dụ: Phòng họp A301"
              value={form.tenPhong}
              onChange={handleChange('tenPhong')}
              disabled={submitting}
              autoFocus
            />
            {fieldErrors.tenPhong ? (
              <span className="form-error">{fieldErrors.tenPhong}</span>
            ) : (
              <span className="form-hint">Tên phòng là duy nhất trong hệ thống (không được trùng).</span>
            )}
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="room-vi-tri">
              Vị trí <span className="form-required">*</span>
            </label>
            <input
              id="room-vi-tri"
              type="text"
              maxLength={150}
              className={`form-input ${fieldErrors.viTri ? 'is-invalid' : ''}`}
              placeholder="Ví dụ: Tầng 3 - Tòa nhà A"
              value={form.viTri}
              onChange={handleChange('viTri')}
              disabled={submitting}
            />
            {fieldErrors.viTri && <span className="form-error">{fieldErrors.viTri}</span>}
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="room-suc-chua">
              Sức chứa (số người) <span className="form-required">*</span>
            </label>
            <input
              id="room-suc-chua"
              type="number"
              min={1}
              step={1}
              className={`form-input ${fieldErrors.sucChua ? 'is-invalid' : ''}`}
              placeholder="Ví dụ: 12"
              value={form.sucChua}
              onChange={handleChange('sucChua')}
              disabled={submitting}
            />
            {fieldErrors.sucChua ? (
              <span className="form-error">{fieldErrors.sucChua}</span>
            ) : (
              <span className="form-hint">Số nguyên lớn hơn 0.</span>
            )}
          </div>

          <div className="form-group full-width">
            <label className="form-label" htmlFor="room-trang-thai">
              Trạng thái vận hành <span className="form-required">*</span>
            </label>
            <select
              id="room-trang-thai"
              className="form-select"
              value={form.trangThai}
              onChange={handleChange('trangThai')}
              disabled={submitting}
            >
              <option value="HOAT_DONG">Hoạt động (có thể đặt phòng)</option>
              <option value="BAO_TRI">Bảo trì (tạm khóa đặt phòng)</option>
              <option value="NGUNG_SU_DUNG">Ngừng sử dụng</option>
            </select>
          </div>

          <div className="form-group full-width">
            <label className="form-label" htmlFor="room-mo-ta">
              Mô tả tiện ích cố định
            </label>
            <textarea
              id="room-mo-ta"
              maxLength={500}
              className={`form-textarea ${fieldErrors.moTa ? 'is-invalid' : ''}`}
              placeholder="Ví dụ: Cửa kính cách âm, bảng kính từ tính, TV 65 inch..."
              value={form.moTa}
              onChange={handleChange('moTa')}
              disabled={submitting}
            />
            <div className="room-char-counter">
              {fieldErrors.moTa ? (
                <span className="form-error">{fieldErrors.moTa}</span>
              ) : (
                <span className="form-hint">Không bắt buộc, tối đa 500 ký tự.</span>
              )}
              <span className="form-hint">{form.moTa.length}/500</span>
            </div>
          </div>
        </div>
      </form>
    </Modal>
  );
}
