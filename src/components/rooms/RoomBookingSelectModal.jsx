import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Building2,
  CalendarClock,
  CalendarPlus,
  Clock,
  MapPin,
  Users,
} from 'lucide-react';
import Modal from '../common/Modal';
import Alert from '../common/Alert';
import Button from '../common/Button';
import { getMyMeetings } from '../../services/meetingService';
import { formatMeetingRange } from '../../utils/dateTime';

/**
 * RoomBookingSelectModal
 * Khi nguoi dung bam "Dat phong" tu trang Xem phong trong (/phong-trong):
 *   - Hien cac cuoc hop DA_LEN_LICH do chinh ho tao va CHUA dat phong
 *     de chon nhanh -> chuyen sang /cuoc-hop/:ma/dat-phong (STT 10) kem phong & gio da chon.
 *   - Hoac cho phep di tao cuoc hop moi tai /cuoc-hop/tao.
 */
export default function RoomBookingSelectModal({ open, room, gioNhan, gioTra, onClose }) {
  const navigate = useNavigate();
  const [eligibleMeetings, setEligibleMeetings] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!open || !room) return;
    let active = true;
    setLoading(true);
    setError(null);

    getMyMeetings()
      .then((list) => {
        if (!active) return;
        const filtered = (Array.isArray(list) ? list : []).filter(
          (m) => m.laNguoiTao && m.trangThai === 'DA_LEN_LICH' && !m.tenPhong
        );
        setEligibleMeetings(filtered);
      })
      .catch((err) => {
        if (!active) return;
        if (err?.status === 401) {
          navigate('/dang-nhap', { replace: true });
          return;
        }
        setError({
          ma: err?.ma,
          thongBao: err?.thongBao || 'Không thể tải danh sách cuộc họp của bạn.',
        });
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [open, room, navigate]);

  if (!room) return null;

  const handleSelectMeeting = (meeting) => {
    onClose();
    navigate(`/cuoc-hop/${meeting.maCuocHop}/dat-phong`, {
      state: {
        preselectedRoom: room,
        gioNhan,
        gioTra,
      },
    });
  };

  return (
    <Modal
      open={open}
      title="Chọn cuộc họp để đặt phòng"
      onClose={onClose}
      size="lg"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Đóng
          </Button>
          <Link to="/cuoc-hop/tao" className="btn btn-primary" onClick={onClose}>
            <CalendarPlus size={16} />
            <span>Tạo lịch họp mới</span>
          </Link>
        </>
      }
    >
      <div className="avail-selected-room-box">
        <div className="avail-selected-room-header">
          <div className="avail-selected-room-title">
            <Building2 size={18} />
            <span>{room.tenPhong}</span>
          </div>
          <span className="room-capacity-pill">
            <Users size={13} />
            {room.sucChua} chỗ
          </span>
        </div>
        <div className="avail-selected-room-meta">
          <span>
            <MapPin size={14} /> {room.viTri}
          </span>
          <span>
            <Clock size={14} /> {formatMeetingRange(gioNhan, gioTra)}
          </span>
        </div>
      </div>

      {error && (
        <div className="avail-error-wrap">
          <Alert type="error" code={error.ma} message={error.thongBao} />
        </div>
      )}

      <div className="avail-pick-section">
        <div className="avail-pick-heading">
          Cuộc họp đã lên lịch của bạn chưa có phòng ({eligibleMeetings.length})
        </div>

        {loading ? (
          <p className="text-muted text-sm">Đang tải danh sách cuộc họp của bạn...</p>
        ) : eligibleMeetings.length === 0 ? (
          <div className="avail-pick-empty">
            <CalendarClock size={20} />
            <div>
              <strong>Hiện chưa có cuộc họp nào chờ đặt phòng.</strong>
              <p className="text-muted text-sm">
                Bạn hãy tạo lịch họp mới trước, sau đó đặt phòng này từ trang chi tiết cuộc họp.
              </p>
            </div>
          </div>
        ) : (
          <div className="avail-pick-list">
            {eligibleMeetings.map((meeting) => (
              <button
                key={meeting.maCuocHop}
                type="button"
                className="avail-pick-item"
                onClick={() => handleSelectMeeting(meeting)}
              >
                <div className="avail-pick-info">
                  <div className="avail-pick-title">
                    #{meeting.maCuocHop} • {meeting.tieuDe}
                  </div>
                  <div className="avail-pick-time">
                    <CalendarClock size={13} />
                    <span>
                      {formatMeetingRange(meeting.thoiGianBatDau, meeting.thoiGianKetThuc)}
                    </span>
                  </div>
                </div>
                <span className="avail-pick-action">
                  Đặt phòng này
                  <ArrowRight size={14} />
                </span>
              </button>
            ))}
          </div>
        )}
      </div>
    </Modal>
  );
}
