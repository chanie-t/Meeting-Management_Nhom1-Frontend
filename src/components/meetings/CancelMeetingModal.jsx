import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertTriangle, Building2, CalendarX2, Clock, Users } from 'lucide-react';
import Modal from '../common/Modal';
import Alert from '../common/Alert';
import Button from '../common/Button';
import { cancelMeeting } from '../../services/meetingService';
import { formatMeetingRange } from '../../utils/dateTime';

const MAX_REASON_LENGTH = 500;

const QUICK_REASONS = [
  'Thay đổi kế hoạch làm việc, dời lịch sang buổi khác',
  'Nhân sự chủ chốt bận công tác đột xuất',
  'Nội dung họp đã được xử lý xong qua trao đổi nhóm',
  'Cần thêm thời gian chuẩn bị tài liệu trước khi họp',
];

/**
 * CancelMeetingModal - Hop thoai xac nhan Huy cuoc hop (STT 13 - US2 / UC03)
 * - API: POST /api/cuoc-hop/{ma}/huy voi { lyDoHuy } (bat buoc RB33, <= 500 ky tu)
 * - Canh bao ro neu cuoc hop dang dat phong (se dong thoi huy phong + gui thong bao HUY_HOP)
 * - Xu ly du ma loi 400 CH04, 403 CH01, 409 CH02, 409 CH03, 401 -> hien nguyen van thongBao va giu form
 */
export default function CancelMeetingModal({ open, meeting, onClose, onCancelled }) {
  const navigate = useNavigate();

  const [lyDoHuy, setLyDoHuy] = useState('');
  const [fieldError, setFieldError] = useState('');
  const [apiError, setApiError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!open) return;
    setLyDoHuy('');
    setFieldError('');
    setApiError(null);
    setSubmitting(false);
  }, [open, meeting?.maCuocHop]);

  if (!meeting) return null;

  const remainingChars = MAX_REASON_LENGTH - lyDoHuy.length;
  const participantCount = meeting.dsNguoiThamDu?.length || 0;
  const booking = meeting.datPhong || null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;

    const trimmed = lyDoHuy.trim();
    if (!trimmed) {
      const msg = 'Vui lòng nhập lý do hủy cuộc họp.';
      setFieldError(msg);
      setApiError({ ma: 'CH04', thongBao: msg });
      return;
    }

    if (trimmed.length > MAX_REASON_LENGTH) {
      const msg = `Lý do hủy cuộc họp không được vượt quá ${MAX_REASON_LENGTH} ký tự.`;
      setFieldError(msg);
      setApiError({ ma: 'CH04', thongBao: msg });
      return;
    }

    setFieldError('');
    setApiError(null);
    setSubmitting(true);

    try {
      await cancelMeeting(meeting.maCuocHop, { lyDoHuy: trimmed });
      onCancelled?.({
        hadBooking: Boolean(booking),
        roomName: booking?.tenPhong || null,
      });
    } catch (err) {
      if (err?.status === 401) {
        onClose?.();
        navigate('/dang-nhap', { replace: true });
        return;
      }
      // Giu nguyen ly do da nhap va hien nguyen van thongBao tu API
      setApiError({
        ma: err?.ma,
        thongBao: err?.thongBao || 'Không thể hủy cuộc họp. Vui lòng thử lại.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      open={open}
      title="Xác nhận hủy cuộc họp"
      onClose={onClose}
      dismissible={!submitting}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={submitting}>
            Hủy bỏ
          </Button>
          <Button
            type="submit"
            form="cancel-meeting-form"
            variant="danger"
            loading={submitting}
            loadingText="Đang hủy..."
          >
            <CalendarX2 size={15} />
            <span>Xác nhận hủy cuộc họp</span>
          </Button>
        </>
      }
    >
      <form id="cancel-meeting-form" onSubmit={handleSubmit} noValidate>
        {/* Tom tat cuoc hop sap huy */}
        <div className="cancel-meeting-summary">
          <div className="cancel-meeting-summary-head">
            <span className="cancel-meeting-summary-title">{meeting.tieuDe}</span>
            <span className="text-muted text-xs">Mã #{meeting.maCuocHop}</span>
          </div>
          <div className="cancel-meeting-summary-meta">
            <span>
              <Clock size={14} aria-hidden="true" />
              {formatMeetingRange(meeting.thoiGianBatDau, meeting.thoiGianKetThuc)}
            </span>
            <span>
              <Users size={14} aria-hidden="true" />
              {participantCount} người tham dự
            </span>
          </div>
        </div>

        {/* Canh bao huy phong kem theo + gui thong bao HUY_HOP */}
        <div className={`cancel-meeting-warning ${booking ? 'has-booking' : ''}`}>
          <AlertTriangle size={17} aria-hidden="true" />
          <div>
            {booking ? (
              <>
                Cuộc họp này đang đặt phòng{' '}
                <strong>
                  <Building2 size={13} style={{ verticalAlign: 'middle', marginRight: 3 }} />
                  {booking.tenPhong}
                </strong>{' '}
                ({formatMeetingRange(booking.thoiGianNhanPhong, booking.thoiGianTraPhong)}). Việc
                hủy cuộc họp sẽ <strong>đồng thời hủy luôn lượt đặt phòng này</strong>, giải phóng
                phòng trống trở lại và gửi thông báo hủy tới toàn bộ người tham dự. Thao tác này{' '}
                <strong>không thể hoàn tác</strong>.
              </>
            ) : (
              <>
                Cuộc họp sẽ chuyển sang trạng thái <strong>Đã hủy</strong> và hệ thống sẽ gửi thông
                báo hủy tới toàn bộ người tham dự. Thao tác này{' '}
                <strong>không thể hoàn tác</strong>.
              </>
            )}
          </div>
        </div>

        {apiError && (
          <div className="mb-4">
            <Alert type="error" code={apiError.ma} message={apiError.thongBao} />
          </div>
        )}

        <div className="form-group">
          <label htmlFor="cancel-meeting-reason" className="form-label">
            Lý do hủy cuộc họp <span className="form-required">*</span>
          </label>
          <textarea
            id="cancel-meeting-reason"
            className={`form-textarea ${fieldError ? 'is-invalid' : ''}`}
            rows={4}
            maxLength={MAX_REASON_LENGTH}
            placeholder="Nhập lý do hủy cuộc họp (bắt buộc, tối đa 500 ký tự)..."
            value={lyDoHuy}
            onChange={(e) => {
              setLyDoHuy(e.target.value);
              if (fieldError) setFieldError('');
              if (apiError) setApiError(null);
            }}
            disabled={submitting}
            autoFocus
          />
          <div className="cancel-meeting-counter">
            {fieldError ? (
              <span className="form-error">{fieldError}</span>
            ) : (
              <span className="form-hint">Bắt buộc nhập lý do hủy (RB33).</span>
            )}
            <span className={`form-hint ${remainingChars < 50 ? 'text-danger' : ''}`}>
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
                  setFieldError('');
                  setApiError(null);
                }}
                disabled={submitting}
              >
                {reason}
              </button>
            ))}
          </div>
        </div>
      </form>
    </Modal>
  );
}
