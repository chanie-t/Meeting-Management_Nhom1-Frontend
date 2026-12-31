import { useCallback, useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Building2,
  CalendarClock,
  CalendarX2,
  Edit3,
  QrCode,
  RefreshCw,
  Trash2,
  User,
  UserPlus,
  X,
} from 'lucide-react';
import PageHeader from '../components/common/PageHeader';
import DataTable from '../components/common/DataTable';
import StatusBadge from '../components/common/StatusBadge';
import Alert from '../components/common/Alert';
import Button from '../components/common/Button';
import InviteParticipantsModal from '../components/meetings/InviteParticipantsModal';
import CancelMeetingModal from '../components/meetings/CancelMeetingModal';
import CancelBookingModal from '../components/rooms/CancelBookingModal';
import NotFoundPage from './NotFoundPage';
import { getMeetingDetail } from '../services/meetingService';
import { useAuth } from '../utils/authContext';
import { formatDisplayDateTimeVN, formatMeetingRange } from '../utils/dateTime';

/**
 * Trang Chi tiet cuoc hop (/cuoc-hop/:ma) - STT 8 (chua san slot cho STT 11, 12, 13, 14)
 * - Xu ly 403 (khong co quyen) va 404 (khong tim thay)
 * - datPhong !== null -> KHONG hien nut Dat phong (Ban 2 - CH09), chua slot nut Huy phong (STT 12 - TV4)
 * - maQrCheckin CHI hien khi laNguoiTao = true (chuan bi cho STT 14)
 */
export default function MeetingDetailPage() {
  const { ma } = useParams();
  const location = useLocation();
  const { user: currentUser } = useAuth();

  const [meeting, setMeeting] = useState(null);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState(null);

  const [successMessage, setSuccessMessage] = useState(location.state?.successMessage || '');
  const [warningMessage, setWarningMessage] = useState(location.state?.warningMessage || '');
  const [inviteOpen, setInviteOpen] = useState(false);
  const [cancelBookingOpen, setCancelBookingOpen] = useState(false);
  const [cancelMeetingOpen, setCancelMeetingOpen] = useState(false);

  const loadDetail = useCallback(async () => {
    setLoading(true);
    setFetchError(null);
    try {
      const data = await getMeetingDetail(ma);
      setMeeting(data);
    } catch (err) {
      setMeeting(null);
      setFetchError({
        status: err?.status,
        ma: err?.ma,
        thongBao: err?.thongBao || 'Không thể tải thông tin cuộc họp.',
      });
    } finally {
      setLoading(false);
    }
  }, [ma]);

  useEffect(() => {
    loadDetail();
  }, [loadDetail, currentUser?.maNguoiDung]);

  const handleInvited = async (addedCount) => {
    setInviteOpen(false);
    setSuccessMessage(`Đã mời thêm ${addedCount} người tham dự vào cuộc họp.`);
    await loadDetail();
  };

  const handleBookingCancelled = async (cancelledBooking) => {
    setCancelBookingOpen(false);
    setSuccessMessage(
      `Đã hủy đặt phòng "${cancelledBooking.tenPhong}". Cuộc họp vẫn được giữ nguyên và phòng đã trống trở lại.`
    );
    await loadDetail();
  };

  const handleMeetingCancelled = async ({ hadBooking, roomName }) => {
    setCancelMeetingOpen(false);
    setSuccessMessage(
      hadBooking && roomName
        ? `Đã hủy cuộc họp thành công, đồng thời hủy lượt đặt phòng "${roomName}" và gửi thông báo hủy tới người tham dự.`
        : 'Đã hủy cuộc họp thành công và gửi thông báo hủy tới người tham dự.'
    );
    await loadDetail();
  };

  if (loading) {
    return (
      <div className="card">
        <div className="card-body">
          <p className="text-muted">Đang tải thông tin chi tiết cuộc họp...</p>
        </div>
      </div>
    );
  }

  if (fetchError?.status === 404) {
    return <NotFoundPage />;
  }

  if (fetchError) {
    return (
      <div>
        <PageHeader
          title="Chi tiết cuộc họp"
          actions={
            <Link to="/" className="btn btn-secondary">
              <ArrowLeft size={16} />
              <span>Về danh sách</span>
            </Link>
          }
        />
        <div className="card">
          <div className="users-error-box">
            <Alert type="error" code={fetchError.ma} message={fetchError.thongBao} />
            {fetchError.status !== 403 && (
              <div className="users-error-actions">
                <Button variant="secondary" size="sm" onClick={loadDetail}>
                  <RefreshCw size={14} />
                  <span>Thử lại</span>
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  if (!meeting) return null;

  const isScheduledCreator = meeting.laNguoiTao && meeting.trangThai === 'DA_LEN_LICH';

  const participantColumns = [
    {
      key: 'hoTen',
      title: 'Họ tên',
      render: (row) => <strong>{row.hoTen}</strong>,
    },
    {
      key: 'vaiTroHop',
      title: 'Vai trò họp',
      render: (row) => <StatusBadge code={row.vaiTroHop} />,
    },
    {
      key: 'trangThaiPhanHoi',
      title: 'Phản hồi',
      render: (row) => <StatusBadge code={row.trangThaiPhanHoi} />,
    },
  ];

  return (
    <div>
      <PageHeader
        title={meeting.tieuDe}
        subtitle={`Mã cuộc họp #${meeting.maCuocHop}`}
        actions={
          <Link to="/" className="btn btn-secondary">
            <ArrowLeft size={16} />
            <span>Về danh sách</span>
          </Link>
        }
      />

      {successMessage && (
        <div className="mb-4">
          <Alert type="success">
            <div className="alert-bar">
              <span>{successMessage}</span>
              <button
                type="button"
                className="alert-dismiss-btn"
                onClick={() => setSuccessMessage('')}
                aria-label="Đóng thông báo"
              >
                <X size={16} />
              </button>
            </div>
          </Alert>
        </div>
      )}

      {warningMessage && (
        <div className="mb-4">
          <Alert type="warning" message={warningMessage} />
        </div>
      )}

      <div className="meeting-detail-grid">
        {/* Cot chinh */}
        <div className="meeting-detail-main">
          <div className="card">
            <div className="card-header">
              <h2 className="card-title">Thông tin chung</h2>
              <StatusBadge code={meeting.trangThai} />
            </div>

            <div className="card-body">
              {meeting.trangThai === 'DA_HUY' && meeting.lyDoHuy && (
                <div className="mb-4">
                  <Alert
                    type="error"
                    title="Cuộc họp đã bị hủy"
                    message={`Lý do hủy: ${meeting.lyDoHuy}`}
                  />
                </div>
              )}

              <div className="meeting-meta-grid">
                <div className="meeting-meta-item">
                  <div className="meeting-meta-icon" aria-hidden="true">
                    <CalendarClock size={18} />
                  </div>
                  <div>
                    <div className="meeting-meta-label">Thời gian họp</div>
                    <div className="meeting-meta-value">
                      {formatMeetingRange(meeting.thoiGianBatDau, meeting.thoiGianKetThuc)}
                    </div>
                  </div>
                </div>

                <div className="meeting-meta-item">
                  <div className="meeting-meta-icon" aria-hidden="true">
                    <User size={18} />
                  </div>
                  <div>
                    <div className="meeting-meta-label">Người chủ trì</div>
                    <div className="meeting-meta-value">{meeting.tenNguoiTao}</div>
                  </div>
                </div>
              </div>

              <div>
                <div className="meeting-desc-label">Nội dung cuộc họp</div>
                <p className="meeting-desc-body">
                  {meeting.noiDung || (
                    <span className="text-muted">Không có nội dung mô tả thêm.</span>
                  )}
                </p>
              </div>
            </div>
          </div>

          {/* Danh sach nguoi tham du */}
          <div className="card">
            <div className="card-header">
              <h2 className="card-title">
                Danh sách người tham dự ({meeting.dsNguoiThamDu?.length || 0})
              </h2>
              {isScheduledCreator && (
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    setSuccessMessage('');
                    setInviteOpen(true);
                  }}
                >
                  <UserPlus size={14} />
                  <span>Mời thêm người</span>
                </Button>
              )}
            </div>
            <DataTable
              columns={participantColumns}
              rows={meeting.dsNguoiThamDu || []}
              rowKey="maNguoiDung"
              emptyMessage="Chưa có người tham dự nào."
            />
          </div>

          {/* SLOT STT 14 (TV5 - Diem danh QR): chi hien khi laNguoiTao = true va co maQrCheckin */}
          {meeting.laNguoiTao && meeting.maQrCheckin && (
            <div className="card">
              <div className="card-header">
                <h2 className="card-title">Điểm danh QR (dành cho người chủ trì)</h2>
              </div>
              <div className="card-body">
                <div className="meeting-qr-box">
                  <div className="meeting-meta-label">
                    <QrCode size={14} style={{ verticalAlign: 'middle', marginRight: 6 }} />
                    Mã điểm danh cuộc họp
                  </div>
                  <div className="meeting-qr-code">{meeting.maQrCheckin}</div>
                  <span className="form-hint">
                    Khu vực hiển thị mã QR, link check-in và bảng trạng thái điểm danh sẽ được hoàn
                    thiện ở STT 14.
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Cot phai: Phong hop & Thao tac */}
        <div className="meeting-detail-side">
          <div className="card">
            <div className="card-header">
              <h2 className="card-title">Phòng họp</h2>
              {meeting.datPhong && <StatusBadge code="DA_DAT" />}
            </div>

            <div className="card-body">
              {meeting.datPhong ? (
                <div className="meeting-room-box">
                  <div className="meeting-room-name">
                    <Building2 size={18} aria-hidden="true" />
                    <span>{meeting.datPhong.tenPhong}</span>
                  </div>
                  <div className="meeting-room-times">
                    <span>
                      Nhận phòng: <strong>{formatDisplayDateTimeVN(meeting.datPhong.thoiGianNhanPhong)}</strong>
                    </span>
                    <span>
                      Trả phòng: <strong>{formatDisplayDateTimeVN(meeting.datPhong.thoiGianTraPhong)}</strong>
                    </span>
                  </div>
                  {isScheduledCreator && (
                    <div className="cancel-booking-trigger">
                      <Button
                        variant="danger"
                        size="sm"
                        onClick={() => {
                          setSuccessMessage('');
                          setCancelBookingOpen(true);
                        }}
                      >
                        <CalendarX2 size={15} />
                        <span>Hủy đặt phòng</span>
                      </Button>
                    </div>
                  )}
                </div>
              ) : (
                <div className="meeting-room-box">
                  <p className="text-muted">
                    {meeting.trangThai === 'DA_HUY'
                      ? 'Cuộc họp đã bị hủy (lượt đặt phòng kèm theo, nếu có, đã được giải phóng).'
                      : 'Cuộc họp này hiện chưa đặt phòng họp.'}
                  </p>
                  {isScheduledCreator && (
                    <Link
                      to={`/cuoc-hop/${meeting.maCuocHop}/dat-phong`}
                      className="btn btn-primary"
                    >
                      <Building2 size={16} />
                      <span>Đặt phòng họp</span>
                    </Link>
                  )}
                </div>
              )}
            </div>
          </div>

          {isScheduledCreator && (
            <div className="card">
              <div className="card-header">
                <h2 className="card-title">Thao tác người chủ trì</h2>
              </div>
              <div className="card-body">
                <div className="meeting-action-stack">
                  <Button
                    variant="primary"
                    onClick={() => {
                      setSuccessMessage('');
                      setInviteOpen(true);
                    }}
                  >
                    <UserPlus size={16} />
                    <span>Mời thêm người</span>
                  </Button>

                  <Link
                    to={`/cuoc-hop/${meeting.maCuocHop}/sua`}
                    className="btn btn-secondary"
                  >
                    <Edit3 size={16} />
                    <span>Sửa lịch họp</span>
                  </Link>

                  <div className="meeting-action-divider" aria-hidden="true" />

                  <Button
                    variant="danger-outline"
                    onClick={() => {
                      setSuccessMessage('');
                      setCancelMeetingOpen(true);
                    }}
                  >
                    <Trash2 size={16} />
                    <span>Hủy cuộc họp</span>
                  </Button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      <InviteParticipantsModal
        open={inviteOpen}
        meeting={meeting}
        onClose={() => setInviteOpen(false)}
        onInvited={handleInvited}
      />

      <CancelBookingModal
        open={cancelBookingOpen}
        meeting={meeting}
        onClose={() => setCancelBookingOpen(false)}
        onCancelled={handleBookingCancelled}
      />

      <CancelMeetingModal
        open={cancelMeetingOpen}
        meeting={meeting}
        onClose={() => setCancelMeetingOpen(false)}
        onCancelled={handleMeetingCancelled}
      />
    </div>
  );
}
