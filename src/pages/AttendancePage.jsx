import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  Clock,
  FlaskConical,
  LogIn,
  LogOut,
  QrCode,
  X,
} from 'lucide-react';
import PageHeader from '../components/common/PageHeader';
import Alert from '../components/common/Alert';
import Button from '../components/common/Button';
import StatusBadge from '../components/common/StatusBadge';
import {
  checkInByQr,
  checkOutByQr,
  getMockQuickQrCodes,
} from '../services/attendanceService';
import { useAuth } from '../utils/authContext';
import {
  formatDateTimeForApi,
  formatDisplayDateTimeVN,
  formatMeetingRange,
} from '../utils/dateTime';

function getInitials(name) {
  if (!name) return '?';
  const parts = name.trim().split(/\s+/);
  return parts[parts.length - 1].charAt(0).toUpperCase();
}

/**
 * Trang Diem danh QR (/diem-danh & /diem-danh?ma=QR-...) - STT 14 (US27 / UC10, UC11)
 * Mo cho moi vai tro da dang nhap (NGUOI_THAM_DU tro len).
 * - Tu dong doc query ?ma=... de dien san vao o Ma QR
 * - 2 nut ro rang: Check-in (POST /api/diem-danh/check-in) & Check-out (POST /api/diem-danh/check-out)
 * - Hien thi nguyen van thongBao cho cac ma loi DD01, DD02, DD03, DD04, DD05, DL02 va giu nguyen ma QR
 */
export default function AttendancePage() {
  const { user, isMockMode } = useAuth();
  const [searchParams] = useSearchParams();
  const qrFromUrl = (searchParams.get('ma') || '').trim();

  const [maQrCheckin, setMaQrCheckin] = useState(qrFromUrl);
  const [fieldError, setFieldError] = useState('');
  const [activeAction, setActiveAction] = useState(null); // 'checkin' | 'checkout' | null
  const [apiError, setApiError] = useState(null);
  const [successResult, setSuccessResult] = useState(null);

  // Dong bo neu nguoi dung mo link /diem-danh?ma=... moi
  useEffect(() => {
    if (qrFromUrl) {
      setMaQrCheckin(qrFromUrl);
      setFieldError('');
      setApiError(null);
      setSuccessResult(null);
    }
  }, [qrFromUrl]);

  // Xoa thong bao cu khi doi tai khoan thu tren Header (Mock Mode)
  useEffect(() => {
    setApiError(null);
    setSuccessResult(null);
  }, [user?.maNguoiDung]);

  const isBusy = activeAction !== null;
  const quickQrList = isMockMode ? getMockQuickQrCodes() : [];

  const handleAttendanceAction = async (type) => {
    if (isBusy) return;

    const trimmed = maQrCheckin.trim();
    if (!trimmed) {
      setFieldError('Vui lòng nhập hoặc dán mã QR điểm danh.');
      setApiError(null);
      setSuccessResult(null);
      return;
    }

    setFieldError('');
    setApiError(null);
    setSuccessResult(null);
    setActiveAction(type);

    try {
      const response =
        type === 'checkin' ? await checkInByQr(trimmed) : await checkOutByQr(trimmed);

      const fallbackTime = formatDateTimeForApi(new Date());
      const recordedTime =
        type === 'checkin'
          ? response?.thoiGianCheckin || fallbackTime
          : response?.thoiGianCheckout || fallbackTime;

      setSuccessResult({
        type,
        title: type === 'checkin' ? 'Check-in thành công' : 'Check-out thành công',
        message:
          response?.thongBao ||
          (type === 'checkin'
            ? 'Hệ thống đã ghi nhận thời gian check-in của bạn.'
            : 'Hệ thống đã ghi nhận thời gian check-out của bạn.'),
        meetingTitle: response?.tieuDe || null,
        maCuocHop: response?.maCuocHop || null,
        recordedTime,
      });
    } catch (err) {
      setApiError({
        ma: err?.ma,
        thongBao:
          err?.thongBao ||
          (type === 'checkin'
            ? 'Không thể thực hiện check-in. Vui lòng thử lại.'
            : 'Không thể thực hiện check-out. Vui lòng thử lại.'),
      });
    } finally {
      setActiveAction(null);
    }
  };

  return (
    <div className="attendance-page">
      <PageHeader
        title="Điểm danh QR (Check-in / Check-out)"
        subtitle="Ghi nhận thời gian tham dự cuộc họp bằng mã điểm danh từ link QR hoặc nhập trực tiếp."
        actions={
          <Link to="/" className="btn btn-secondary">
            <ArrowLeft size={16} />
            <span>Về danh sách cuộc họp</span>
          </Link>
        }
      />

      <div className="card">
        <div className="card-header">
          <div className="attendance-card-heading">
            <QrCode size={18} aria-hidden="true" />
            <h2 className="card-title">Thực hiện điểm danh</h2>
          </div>
          {qrFromUrl && <StatusBadge code="DA_LEN_LICH" customLabel="Đã nhận mã từ link QR" />}
        </div>

        <div className="card-body">
          {/* Thong tin tai khoan dang diem danh */}
          {user && (
            <div className="role-target-card">
              <div className="user-row-person">
                <div className="user-row-avatar" aria-hidden="true">
                  {getInitials(user.hoTen)}
                </div>
                <div className="role-target-meta">
                  <span className="role-target-name">{user.hoTen}</span>
                  <span className="role-target-email">{user.email}</span>
                </div>
              </div>
              <StatusBadge code={user.vaiTro} />
            </div>
          )}

          {successResult && (
            <div className="mb-4">
              <Alert type="success" title={successResult.title}>
                <div>
                  <div>{successResult.message}</div>
                  <div className="attendance-result-meta">
                    {successResult.meetingTitle && (
                      <span>
                        Cuộc họp: <strong>{successResult.meetingTitle}</strong>
                      </span>
                    )}
                    <span>
                      Thời gian ghi nhận:{' '}
                      <strong>{formatDisplayDateTimeVN(successResult.recordedTime)}</strong>
                    </span>
                  </div>
                  {successResult.maCuocHop && (
                    <div className="mt-3">
                      <Link
                        to={`/cuoc-hop/${successResult.maCuocHop}`}
                        className="btn btn-secondary btn-sm"
                      >
                        Xem chi tiết cuộc họp
                      </Link>
                    </div>
                  )}
                </div>
              </Alert>
            </div>
          )}

          {apiError && (
            <div className="mb-4">
              <Alert type="error" code={apiError.ma} message={apiError.thongBao} />
            </div>
          )}

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleAttendanceAction('checkin');
            }}
            noValidate
          >
            <div className="form-group">
              <label className="form-label" htmlFor="attendance-qr-input">
                Mã QR điểm danh <span className="form-required">*</span>
              </label>
              <div className="attendance-input-wrap">
                <span className="attendance-input-icon" aria-hidden="true">
                  <QrCode size={16} />
                </span>
                <input
                  id="attendance-qr-input"
                  type="text"
                  className={`form-input attendance-qr-input ${fieldError ? 'is-invalid' : ''}`}
                  placeholder="Nhập hoặc dán mã QR (ví dụ: QR-NHOM1-106-T5R2)"
                  value={maQrCheckin}
                  onChange={(e) => {
                    setMaQrCheckin(e.target.value);
                    if (fieldError) setFieldError('');
                    if (apiError) setApiError(null);
                  }}
                  disabled={isBusy}
                  autoFocus={!qrFromUrl}
                />
                {maQrCheckin && !isBusy && (
                  <button
                    type="button"
                    className="users-search-clear"
                    onClick={() => {
                      setMaQrCheckin('');
                      setFieldError('');
                      setApiError(null);
                      setSuccessResult(null);
                    }}
                    aria-label="Xóa mã QR"
                  >
                    <X size={15} />
                  </button>
                )}
              </div>
              {fieldError && <span className="form-error">{fieldError}</span>}
            </div>

            <div className="attendance-rules-box mt-4">
              <Clock size={15} aria-hidden="true" />
              <div>
                <div>
                  <strong>Check-in (RB36):</strong> Trong vòng <strong>15 phút</strong> tính từ giờ
                  bắt đầu cuộc họp (tài khoản đã Từ chối lời mời không thể check-in).
                </div>
                <div>
                  <strong>Check-out (RB37):</strong> Trong vòng <strong>15 phút</strong> sau giờ kết
                  thúc cuộc họp và yêu cầu đã check-in trước đó.
                </div>
              </div>
            </div>

            <div className="attendance-action-row">
              <Button
                type="submit"
                variant="primary"
                loading={activeAction === 'checkin'}
                loadingText="Đang check-in..."
                disabled={isBusy}
                className="attendance-action-btn"
              >
                <LogIn size={16} />
                <span>Check-in</span>
              </Button>

              <Button
                type="button"
                variant="secondary"
                loading={activeAction === 'checkout'}
                loadingText="Đang check-out..."
                disabled={isBusy}
                onClick={() => handleAttendanceAction('checkout')}
                className="attendance-action-btn"
              >
                <LogOut size={16} />
                <span>Check-out</span>
              </Button>
            </div>
          </form>
        </div>
      </div>

      {/* Hop ma QR test nhanh (chi hien trong Mock Mode) */}
      {isMockMode && quickQrList.length > 0 && (
        <div className="mock-accounts-card mt-5">
          <div className="mock-accounts-header">
            <span className="mock-accounts-title">
              <FlaskConical size={14} aria-hidden="true" />
              Mã QR test nhanh (Mock)
            </span>
            <span className="mock-accounts-pass">
              Bấm chọn để điền sẵn mã QR vào ô điểm danh
            </span>
          </div>

          <div className="mock-accounts-list">
            {quickQrList.map((item) => (
              <button
                key={item.maCuocHop}
                type="button"
                className={`mock-account-btn ${maQrCheckin.trim() === item.maQrCheckin ? 'is-selected' : ''}`}
                disabled={isBusy}
                onClick={() => {
                  setMaQrCheckin(item.maQrCheckin);
                  setFieldError('');
                  setApiError(null);
                  setSuccessResult(null);
                }}
              >
                <span className="mock-account-info">
                  <span className="mock-account-name">
                    #{item.maCuocHop} • {item.tieuDe}
                  </span>
                  <span className="mock-account-email">
                    <code>{item.maQrCheckin}</code> •{' '}
                    {formatMeetingRange(item.thoiGianBatDau, item.thoiGianKetThuc)}
                  </span>
                  <span className="mock-qr-hint">{item.hint}</span>
                </span>
                <StatusBadge code="DA_LEN_LICH" customLabel={item.tag} />
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
