import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Building2, CalendarX2, Clock, Info } from 'lucide-react';
import Modal from '../common/Modal';
import Alert from '../common/Alert';
import Button from '../common/Button';
import { cancelRoomBooking } from '../../services/roomService';
import { formatMeetingRange } from '../../utils/dateTime';

const MAX_REASON_LENGTH = 500;

const QUICK_REASONS = [
  'Chuyển sang họp trực tuyến',
  'Đổi sang phòng họp khác phù hợp hơn',
  'Thay đổi số lượng người tham dự',
  'Thay đổi kế hoạch sử dụng phòng',
];

/**
 * CancelBookingModal - Hop thoai Huy dat phong (STT 12 - US9 / UC16)
 * - API: POST /api/dat-phong/{ma}/huy voi { lyDoHuy } (bat buoc RB35, <= 500 ky tu)
 * - Chi doi dat_phong sang DA_HUY, cuoc hop giu nguyen.
 * - Gap 400/403/409 -> hien nguyen van thongBao va giu nguyen noi dung da nhap.
 */
export default function CancelBookingModal({ open, meeting, onClose, onCancelled }) {
  const navigate = useNavigate();
  const booking = meeting?.datPhong || null;

  const [lyDoHuy, setLyDoHuy] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [apiError, setApiError] = useState(null);

  useEffect(() => {
    if (!open) return;
    setLyDoHuy('');
    setApiError(null);
    setSubmitting(false);
  }, [open, booking?.maDatPhong]);

  if (!booking) return null;

  const remainingChars = MAX_REASON_LENGTH - lyDoHuy.length;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setApiError(null);

    try {
      await cancelRoomBooking(booking.maDatPhong, { lyDoHuy });
      onCancelled(booking);
    } catch (err) {
      if (err?.status === 401) {
        onClose();
        navigate('/dang-nhap', { replace: true });
        return;
      }
      // Giu nguyen ly do da nhap va hien nguyen van thongBao
      setApiError({
        ma: err?.ma,
        thongBao: err?.thongBao || 'Không thể hủy đặt phòng. Vui lòng thử lại.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      open={open}
      title="Hủy đặt phòng họp"
      onClose={onClose}
      dismissible={!submitting}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={submitting}>
            Giữ nguyên phòng
          </Button>
          <Button
            type="submit"
            form="cancel-booking-form"
            variant="danger"
            loading={submitting}
          >
            <CalendarX2 size={15} />
            <span>Xác nhận hủy đặt phòng</span>
          </Button>
        </>
      }
    >
      <form id="cancel-booking-form" onSubmit={handleSubmit} noValidate>
        <div className="avail-selected-room-box">
          <div className="avail-selected-room-header">
            <div className="avail-selected-room-title">
              <Building2 size={17} />
              <span>{booking.tenPhong}</span>
            </div>
            <span className="text-muted text-xs">Mã đặt #{booking.maDatPhong}</span>
          </div>
          <div className="avail-selected-room-meta">
            <span>
              <Clock size={14} />{' '}
              {formatMeetingRange(booking.thoiGianNhanPhong, booking.thoiGianTraPhong)}
            </span>
          </div>
        </div>

        <div className="cancel-booking-note">
          <Info size={16} />
          <span>
            Thao tác này chỉ <strong>giải phóng phòng họp</strong> về trạng thái trống. Cuộc họp{' '}
            <strong>&ldquo;{meeting.tieuDe}&rdquo;</strong> và danh sách người tham dự vẫn được giữ
            nguyên.
          </span>
        </div>

        <div className="form-group">
          <label htmlFor="cancel-booking-reason" className="form-label required">
            Lý do hủy đặt phòng
          </label>
          <textarea
            id="cancel-booking-reason"
            className="form-textarea"
            rows={4}
            maxLength={MAX_REASON_LENGTH}
            placeholder="Nhập lý do hủy đặt phòng (bắt buộc, tối đa 500 ký tự)..."
            value={lyDoHuy}
            onChange={(e) => {
              setLyDoHuy(e.target.value);
              if (apiError) setApiError(null);
            }}
            disabled={submitting}
          />
          <div className="room-char-counter">
            <span className="form-hint">Bắt buộc nhập lý do hủy (RB35).</span>
            <span className={`form-hint${remainingChars < 50 ? ' text-danger' : ''}`}>
              {lyDoHuy.length} / {MAX_REASON_LENGTH} ký tự
            </span>
          </div>
        </div>

        <div className="cancel-reason-chips">
          <span className="avail-presets-label">Gợi ý nhanh:</span>
          <div className="avail-presets-list">
            {QUICK_REASONS.map((reason) => (
              <button
                key={reason}
                type="button"
                className={`avail-chip avail-chip-subtle${lyDoHuy === reason ? ' is-active' : ''}`}
                onClick={() => {
                  setLyDoHuy(reason);
                  setApiError(null);
                }}
                disabled={submitting}
              >
                {reason}
              </button>
            ))}
          </div>
        </div>

        {apiError && (
          <div className="avail-error-wrap">
            <Alert type="error" code={apiError.ma} message={apiError.thongBao} />
          </div>
        )}
      </form>
    </Modal>
  );
}
