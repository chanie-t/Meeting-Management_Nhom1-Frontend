import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Modal from '../common/Modal';
import Alert from '../common/Alert';
import Button from '../common/Button';
import StatusBadge from '../common/StatusBadge';
import { deactivateRoom } from '../../services/roomService';

/**
 * DeactivateRoomModal - Xac nhan ngung su dung phong hop (POST /api/phong-hop/{ma}/ngung-su-dung).
 * Quy tac: "Xoa" = chuyen trangThai sang NGUNG_SU_DUNG, khong xoa dong trong CSDL.
 */
export default function DeactivateRoomModal({ open, targetRoom, onClose, onDeactivated }) {
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const [apiError, setApiError] = useState(null);

  useEffect(() => {
    if (open) {
      setApiError(null);
      setSubmitting(false);
    }
  }, [open, targetRoom]);

  const handleConfirm = async () => {
    if (!targetRoom) return;
    setSubmitting(true);
    setApiError(null);

    try {
      const updated = await deactivateRoom(targetRoom.maPhong);
      onDeactivated?.(updated || { ...targetRoom, trangThai: 'NGUNG_SU_DUNG' });
    } catch (err) {
      if (err?.status === 401) {
        navigate('/dang-nhap', { replace: true });
        return;
      }
      setApiError({
        ma: err?.ma,
        thongBao: err?.thongBao || 'Không thể ngừng sử dụng phòng họp này. Vui lòng thử lại.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      open={open}
      title="Xác nhận ngừng sử dụng phòng họp"
      onClose={onClose}
      dismissible={!submitting}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={submitting}>
            Hủy bỏ
          </Button>
          <Button variant="danger" onClick={handleConfirm} loading={submitting}>
            Xác nhận ngừng sử dụng
          </Button>
        </>
      }
    >
      {apiError && (
        <div className="mb-4">
          <Alert type="error" code={apiError.ma} message={apiError.thongBao} />
        </div>
      )}

      {targetRoom && (
        <>
          <div className="room-deactivate-summary">
            <div>
              <div className="role-target-name">{targetRoom.tenPhong}</div>
              <div className="role-target-email">
                {targetRoom.viTri} • Sức chứa {targetRoom.sucChua} người
              </div>
            </div>
            <StatusBadge code={targetRoom.trangThai} />
          </div>

          <Alert
            type="warning"
            title="Lưu ý về thao tác xóa mềm"
            message="Phòng họp sẽ được chuyển sang trạng thái Ngừng sử dụng (NGUNG_SU_DUNG) và không thể đặt mới, nhưng toàn bộ lịch sử đặt phòng trước đây vẫn được giữ nguyên trong hệ thống."
          />
        </>
      )}
    </Modal>
  );
}
