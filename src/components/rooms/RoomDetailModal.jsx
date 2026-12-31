import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapPin, Pencil, Users } from 'lucide-react';
import Modal from '../common/Modal';
import Alert from '../common/Alert';
import Button from '../common/Button';
import StatusBadge from '../common/StatusBadge';
import { getRoomById } from '../../services/roomService';

/**
 * RoomDetailModal - Xem chi tiet 1 phong hop (GET /api/phong-hop/{ma}) - UC14.
 * Moi nguoi dung da dang nhap deu duoc xem; ADMIN co nut mo nhanh form Sua.
 */
export default function RoomDetailModal({ open, roomId, initialRoom, isAdmin, onClose, onEdit }) {
  const navigate = useNavigate();
  const [room, setRoom] = useState(initialRoom || null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!open || !roomId) return undefined;

    let cancelled = false;
    setRoom(initialRoom || null);
    setError(null);
    setLoading(true);

    getRoomById(roomId)
      .then((detail) => {
        if (!cancelled) setRoom(detail);
      })
      .catch((err) => {
        if (cancelled) return;
        if (err?.status === 401) {
          navigate('/dang-nhap', { replace: true });
          return;
        }
        setError({
          ma: err?.ma,
          thongBao: err?.thongBao || 'Không thể tải thông tin chi tiết phòng họp.',
        });
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [open, roomId, initialRoom, navigate]);

  return (
    <Modal
      open={open}
      title="Chi tiết phòng họp"
      onClose={onClose}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Đóng
          </Button>
          {isAdmin && room && (
            <Button
              variant="primary"
              onClick={() => {
                onClose?.();
                onEdit?.(room);
              }}
            >
              <Pencil size={15} />
              <span>Chỉnh sửa</span>
            </Button>
          )}
        </>
      }
    >
      {error && (
        <div className="mb-4">
          <Alert type="error" code={error.ma} message={error.thongBao} />
        </div>
      )}

      {loading && !room ? (
        <p className="text-muted">Đang tải thông tin phòng họp...</p>
      ) : room ? (
        <div>
          <div className="room-detail-hero">
            <div>
              <div className="room-detail-name">{room.tenPhong}</div>
              <div className="room-detail-code">Mã phòng: #{room.maPhong}</div>
            </div>
            <StatusBadge code={room.trangThai} />
          </div>

          <div className="room-detail-grid">
            <div className="room-detail-item">
              <span className="room-detail-label">Vị trí</span>
              <span className="room-detail-value room-location-cell">
                <MapPin size={15} aria-hidden="true" />
                <span>{room.viTri}</span>
              </span>
            </div>

            <div className="room-detail-item">
              <span className="room-detail-label">Sức chứa tối đa</span>
              <span className="room-detail-value">
                <span className="room-capacity-pill">
                  <Users size={14} aria-hidden="true" />
                  <span>{room.sucChua} người</span>
                </span>
              </span>
            </div>

            <div className="room-detail-item full-width">
              <span className="room-detail-label">Mô tả / Tiện ích cố định</span>
              <p className="room-detail-value">
                {room.moTa ? room.moTa : <span className="text-muted">Chưa có mô tả chi tiết.</span>}
              </p>
            </div>
          </div>
        </div>
      ) : null}
    </Modal>
  );
}
