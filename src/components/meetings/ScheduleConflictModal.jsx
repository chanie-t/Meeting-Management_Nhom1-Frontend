import Modal from '../common/Modal';
import Alert from '../common/Alert';
import Button from '../common/Button';
import { formatMeetingRange } from '../../utils/dateTime';

/**
 * Modal Canh bao trung lich dung chung cho:
 * - Tao lich hop (/cuoc-hop/tao): "Chon gio khac" / "Van tao"
 * - Moi them nguoi (/cuoc-hop/:ma): "Chon lai" / "Van moi"
 * Quy uoc Danh_sach_API.md: Trung lich CHI canh bao, KHONG chan thao tac.
 */
export default function ScheduleConflictModal({
  open,
  conflicts = [],
  title = 'Cảnh báo trùng lịch người tham dự',
  description = 'Một số người được mời đã có lịch họp khác trùng khung giờ này. Bạn vẫn có thể tiếp tục hoặc điều chỉnh lại.',
  cancelLabel = 'Chọn giờ khác',
  confirmLabel = 'Vẫn tạo',
  loading = false,
  onCancel,
  onConfirm,
}) {
  return (
    <Modal
      open={open}
      title={title}
      onClose={onCancel}
      dismissible={!loading}
      footer={
        <>
          <Button variant="secondary" onClick={onCancel} disabled={loading}>
            {cancelLabel}
          </Button>
          <Button
            variant="primary"
            onClick={onConfirm}
            loading={loading}
            loadingText="Đang xử lý..."
          >
            {confirmLabel}
          </Button>
        </>
      }
    >
      <Alert type="warning" title="Phát hiện người bận trong khung giờ đã chọn" message={description} />

      <div className="conflict-list">
        {conflicts.map((item, index) => (
          <div key={`${item.maNguoiDung}-${index}`} className="conflict-item">
            <span className="conflict-item-name">{item.hoTen}</span>
            <span className="conflict-item-time">
              {formatMeetingRange(item.batDau, item.ketThuc)}
            </span>
          </div>
        ))}
      </div>
    </Modal>
  );
}
