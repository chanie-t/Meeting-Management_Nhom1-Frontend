import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Building2, RefreshCw, Save, ShieldAlert } from 'lucide-react';
import PageHeader from '../components/common/PageHeader';
import Alert from '../components/common/Alert';
import Button from '../components/common/Button';
import StatusBadge from '../components/common/StatusBadge';
import ScheduleConflictModal from '../components/meetings/ScheduleConflictModal';
import NotFoundPage from './NotFoundPage';
import {
  checkScheduleConflicts,
  getMeetingDetail,
  updateMeeting,
} from '../services/meetingService';
import { useAuth } from '../utils/authContext';
import {
  apiToInputLocal,
  formatDisplayDateTimeVN,
  inputLocalToApi,
  isPastDateTime,
  parseApiDateTime,
} from '../utils/dateTime';

/**
 * Trang Sua lich hop (/cuoc-hop/:ma/sua) - STT 11 (US2 / UC02, UC09)
 * Quy tac bat buoc:
 * - Chi nguoi tao (403 CH01)
 * - Chi khi con trang thai DA_LEN_LICH (409 CH02)
 * - Neu doi gio -> goi POST /api/cuoc-hop/kiem-tra-trung-lich voi boQuaCuocHop = Number(ma)
 *   (trung lich chi canh bao "Chon gio khac" / "Van luu", khong chan)
 * - RB29 (409 CH06): Da dat phong -> gio hop moi phai nam trong khung gio nhan - tra phong
 * - Ban 2 (400 CH08): Gio bat dau moi khong o qua khu
 */
export default function EditMeetingPage() {
  const { ma } = useParams();
  const navigate = useNavigate();
  const { user: currentUser } = useAuth();

  const [meeting, setMeeting] = useState(null);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState(null);

  // Du lieu form
  const [tieuDe, setTieuDe] = useState('');
  const [noiDung, setNoiDung] = useState('');
  const [thoiGianBatDau, setThoiGianBatDau] = useState('');
  const [thoiGianKetThuc, setThoiGianKetThuc] = useState('');

  // Loi & trang thai luu
  const [fieldErrors, setFieldErrors] = useState({});
  const [apiError, setApiError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  // Modal canh bao trung lich
  const [conflictOpen, setConflictOpen] = useState(false);
  const [conflicts, setConflicts] = useState([]);

  const loadMeeting = useCallback(async () => {
    setLoading(true);
    setFetchError(null);
    try {
      const data = await getMeetingDetail(ma);
      setMeeting(data);
      setTieuDe(data.tieuDe || '');
      setNoiDung(data.noiDung || '');
      setThoiGianBatDau(apiToInputLocal(data.thoiGianBatDau));
      setThoiGianKetThuc(apiToInputLocal(data.thoiGianKetThuc));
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
    loadMeeting();
  }, [loadMeeting, currentUser?.maNguoiDung]);

  if (loading) {
    return (
      <div className="card">
        <div className="card-body">
          <p className="text-muted">Đang tải thông tin cuộc họp để chỉnh sửa...</p>
        </div>
      </div>
    );
  }

  if (fetchError?.status === 404) {
    return <NotFoundPage />;
  }

  if (fetchError) {
    return (
      <div className="create-meeting-wrap">
        <PageHeader
          title="Sửa lịch họp"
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
                <Button variant="secondary" size="sm" onClick={loadMeeting}>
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

  // Chan nguoi khong phai nguoi tao (403 CH01)
  if (!meeting.laNguoiTao) {
    return (
      <div className="forbidden-wrap">
        <div className="forbidden-card">
          <div className="forbidden-icon" aria-hidden="true">
            <ShieldAlert size={28} />
          </div>
          <span className="forbidden-code">Lỗi 403 • CH01</span>
          <h1 className="forbidden-title">Bạn không có quyền sửa cuộc họp này</h1>
          <p className="forbidden-desc">
            Chỉ người tạo cuộc họp (<strong>{meeting.tenNguoiTao}</strong>) mới có quyền chỉnh sửa
            thông tin và thời gian của cuộc họp này.
          </p>
          <div className="forbidden-actions">
            <Link to={`/cuoc-hop/${meeting.maCuocHop}`} className="btn btn-secondary">
              <ArrowLeft size={16} />
              <span>Về chi tiết cuộc họp</span>
            </Link>
            <Link to="/" className="btn btn-primary">
              <span>Về danh sách cuộc họp</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // Chan khi cuoc hop khong con trang thai DA_LEN_LICH (409 CH02)
  if (meeting.trangThai !== 'DA_LEN_LICH') {
    return (
      <div className="create-meeting-wrap">
        <PageHeader
          title="Không thể sửa lịch họp"
          subtitle={`Cuộc họp #${meeting.maCuocHop}: ${meeting.tieuDe}`}
          actions={
            <Link to={`/cuoc-hop/${meeting.maCuocHop}`} className="btn btn-secondary">
              <ArrowLeft size={16} />
              <span>Về chi tiết cuộc họp</span>
            </Link>
          }
        />
        <div className="card">
          <div className="card-body">
            <Alert
              type="warning"
              code="CH02"
              message="Chỉ có thể sửa lịch họp khi cuộc họp đang ở trạng thái Đã lên lịch."
            />
            <div className="mt-4" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span className="text-muted">Trạng thái hiện tại:</span>
              <StatusBadge code={meeting.trangThai} />
            </div>
          </div>
        </div>
      </div>
    );
  }

  const startApi = inputLocalToApi(thoiGianBatDau);
  const endApi = inputLocalToApi(thoiGianKetThuc);

  const hasChanged =
    tieuDe.trim() !== (meeting.tieuDe || '').trim() ||
    noiDung.trim() !== (meeting.noiDung || '').trim() ||
    startApi !== meeting.thoiGianBatDau ||
    endApi !== meeting.thoiGianKetThuc;

  const isTimeChanged =
    startApi !== meeting.thoiGianBatDau || endApi !== meeting.thoiGianKetThuc;

  const validateForm = () => {
    const errors = {};

    if (!tieuDe.trim()) {
      errors.tieuDe = 'Vui lòng nhập tiêu đề cuộc họp.';
    }
    if (!startApi) {
      errors.thoiGianBatDau = 'Vui lòng chọn thời gian bắt đầu.';
    }
    if (!endApi) {
      errors.thoiGianKetThuc = 'Vui lòng chọn thời gian kết thúc.';
    }

    const startDate = parseApiDateTime(startApi);
    const endDate = parseApiDateTime(endApi);

    if (startDate && endDate && endDate.getTime() <= startDate.getTime()) {
      errors.thoiGianKetThuc = 'Thời gian kết thúc phải lớn hơn thời gian bắt đầu.';
    }

    if (startApi && isPastDateTime(startApi)) {
      errors.thoiGianBatDau = 'Không thể đặt giờ bắt đầu cuộc họp ở thời điểm đã qua.';
    }

    // RB29 (CH06): Da dat phong -> gio hop moi van phai nam trong khung gio nhan - tra phong
    if (meeting.datPhong && startDate && endDate && !errors.thoiGianBatDau && !errors.thoiGianKetThuc) {
      const roomStart = parseApiDateTime(meeting.datPhong.thoiGianNhanPhong);
      const roomEnd = parseApiDateTime(meeting.datPhong.thoiGianTraPhong);
      if (roomStart && startDate.getTime() < roomStart.getTime()) {
        errors.thoiGianBatDau = `Giờ bắt đầu không được sớm hơn giờ nhận phòng (${formatDisplayDateTimeVN(
          meeting.datPhong.thoiGianNhanPhong
        )}).`;
      }
      if (roomEnd && endDate.getTime() > roomEnd.getTime()) {
        errors.thoiGianKetThuc = `Giờ kết thúc không được muộn hơn giờ trả phòng (${formatDisplayDateTimeVN(
          meeting.datPhong.thoiGianTraPhong
        )}).`;
      }
    }

    return errors;
  };

  const performSave = async () => {
    setSubmitting(true);
    setApiError(null);
    try {
      await updateMeeting(meeting.maCuocHop, {
        tieuDe: tieuDe.trim(),
        noiDung: noiDung.trim(),
        thoiGianBatDau: startApi,
        thoiGianKetThuc: endApi,
      });

      setConflictOpen(false);
      navigate(`/cuoc-hop/${meeting.maCuocHop}`, {
        replace: true,
        state: {
          successMessage: isTimeChanged
            ? 'Cập nhật lịch họp thành công và đã gửi thông báo thay đổi thời gian tới người tham dự.'
            : 'Cập nhật thông tin cuộc họp thành công.',
        },
      });
    } catch (err) {
      setConflictOpen(false);
      // Hien nguyen van thongBao va giu nguyen du lieu form
      setApiError({
        ma: err?.ma,
        thongBao: err?.thongBao || 'Không thể cập nhật lịch họp. Vui lòng thử lại.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;

    const errors = validateForm();
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      if (
        meeting.datPhong &&
        ((errors.thoiGianBatDau && errors.thoiGianBatDau.includes('giờ nhận phòng')) ||
          (errors.thoiGianKetThuc && errors.thoiGianKetThuc.includes('giờ trả phòng')))
      ) {
        setApiError({
          ma: 'CH06',
          thongBao:
            'Giờ họp mới vượt quá khung giờ nhận – trả phòng đã đặt. Vui lòng chọn giờ trong khung phòng đã đặt hoặc hủy phòng trước.',
        });
      } else if (errors.thoiGianBatDau && isPastDateTime(startApi)) {
        setApiError({ ma: 'CH08', thongBao: errors.thoiGianBatDau });
      } else if (errors.thoiGianKetThuc) {
        setApiError({ ma: 'RB08', thongBao: errors.thoiGianKetThuc });
      } else {
        setApiError({
          ma: 'DL01',
          thongBao: 'Vui lòng kiểm tra và điền đầy đủ thông tin bắt buộc.',
        });
      }
      return;
    }

    setFieldErrors({});
    setApiError(null);

    // Neu doi gio -> goi POST /api/cuoc-hop/kiem-tra-trung-lich voi boQuaCuocHop = Number(ma)
    if (isTimeChanged) {
      const participantIds = (meeting.dsNguoiThamDu || [])
        .filter((p) => p.trangThaiPhanHoi !== 'TU_CHOI')
        .map((p) => p.maNguoiDung);

      if (participantIds.length > 0) {
        setSubmitting(true);
        try {
          const conflictList = await checkScheduleConflicts({
            thoiGianBatDau: startApi,
            thoiGianKetThuc: endApi,
            dsNguoiMoi: participantIds,
            boQuaCuocHop: Number(meeting.maCuocHop),
          });

          if (Array.isArray(conflictList) && conflictList.length > 0) {
            setConflicts(conflictList);
            setConflictOpen(true);
            setSubmitting(false);
            return;
          }
        } catch (err) {
          setApiError({
            ma: err?.ma,
            thongBao: err?.thongBao || 'Không thể kiểm tra trùng lịch. Vui lòng thử lại.',
          });
          setSubmitting(false);
          return;
        }
      }
    }

    await performSave();
  };

  return (
    <div className="create-meeting-wrap">
      <PageHeader
        title="Sửa lịch họp"
        subtitle={`Chỉnh sửa thông tin cuộc họp #${meeting.maCuocHop}. Khi lưu, hệ thống sẽ thông báo tới người tham dự.`}
        actions={
          <Link to={`/cuoc-hop/${meeting.maCuocHop}`} className="btn btn-secondary">
            <ArrowLeft size={16} />
            <span>Về chi tiết</span>
          </Link>
        }
      />

      {meeting.datPhong && (
        <div className="mb-4">
          <div className="edit-room-constraint-banner">
            <div className="edit-room-constraint-head">
              <Building2 size={16} aria-hidden="true" />
              <span>
                Cuộc họp đã đặt phòng: <strong>{meeting.datPhong.tenPhong}</strong>
              </span>
              <StatusBadge code="DA_DAT" />
            </div>
            <p className="edit-room-constraint-desc">
              Theo quy tắc <strong>RB29</strong>, thời gian họp mới phải nằm trong khung giờ nhận –
              trả phòng đã đặt:{' '}
              <strong>
                {formatDisplayDateTimeVN(meeting.datPhong.thoiGianNhanPhong)} –{' '}
                {formatDisplayDateTimeVN(meeting.datPhong.thoiGianTraPhong)}
              </strong>
              .
            </p>
          </div>
        </div>
      )}

      <div className="card">
        <div className="card-header">
          <h2 className="card-title">Thông tin cuộc họp</h2>
          <StatusBadge code={meeting.trangThai} />
        </div>

        <div className="card-body">
          {apiError && (
            <div className="mb-4">
              <Alert type="error" code={apiError.ma} message={apiError.thongBao} />
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate>
            <div className="form-grid">
              <div className="form-group full-width">
                <label className="form-label" htmlFor="edit-meeting-title">
                  Tiêu đề cuộc họp <span className="form-required">*</span>
                </label>
                <input
                  id="edit-meeting-title"
                  type="text"
                  className={`form-input ${fieldErrors.tieuDe ? 'is-invalid' : ''}`}
                  placeholder="Nhập tiêu đề cuộc họp"
                  value={tieuDe}
                  onChange={(e) => {
                    setTieuDe(e.target.value);
                    if (fieldErrors.tieuDe) setFieldErrors((p) => ({ ...p, tieuDe: '' }));
                  }}
                  disabled={submitting}
                  autoFocus
                />
                {fieldErrors.tieuDe && <span className="form-error">{fieldErrors.tieuDe}</span>}
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="edit-meeting-start">
                  Thời gian bắt đầu <span className="form-required">*</span>
                </label>
                <input
                  id="edit-meeting-start"
                  type="datetime-local"
                  className={`form-input ${fieldErrors.thoiGianBatDau ? 'is-invalid' : ''}`}
                  value={thoiGianBatDau}
                  onChange={(e) => {
                    setThoiGianBatDau(e.target.value);
                    if (fieldErrors.thoiGianBatDau) {
                      setFieldErrors((p) => ({ ...p, thoiGianBatDau: '' }));
                    }
                  }}
                  disabled={submitting}
                />
                {fieldErrors.thoiGianBatDau ? (
                  <span className="form-error">{fieldErrors.thoiGianBatDau}</span>
                ) : (
                  <span className="form-hint">Giờ Việt Nam, không chọn thời điểm đã qua.</span>
                )}
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="edit-meeting-end">
                  Thời gian kết thúc <span className="form-required">*</span>
                </label>
                <input
                  id="edit-meeting-end"
                  type="datetime-local"
                  className={`form-input ${fieldErrors.thoiGianKetThuc ? 'is-invalid' : ''}`}
                  value={thoiGianKetThuc}
                  onChange={(e) => {
                    setThoiGianKetThuc(e.target.value);
                    if (fieldErrors.thoiGianKetThuc) {
                      setFieldErrors((p) => ({ ...p, thoiGianKetThuc: '' }));
                    }
                  }}
                  disabled={submitting}
                />
                {fieldErrors.thoiGianKetThuc && (
                  <span className="form-error">{fieldErrors.thoiGianKetThuc}</span>
                )}
              </div>

              <div className="form-group full-width">
                <label className="form-label" htmlFor="edit-meeting-content">
                  Nội dung / Ghi chú
                </label>
                <textarea
                  id="edit-meeting-content"
                  className="form-textarea"
                  placeholder="Nhập chương trình họp, tài liệu cần chuẩn bị hoặc ghi chú..."
                  value={noiDung}
                  onChange={(e) => setNoiDung(e.target.value)}
                  disabled={submitting}
                />
              </div>
            </div>

            <div className="form-actions">
              <Link to={`/cuoc-hop/${meeting.maCuocHop}`} className="btn btn-secondary">
                Hủy
              </Link>
              <Button
                type="submit"
                variant="primary"
                loading={submitting}
                loadingText="Đang lưu..."
                disabled={!hasChanged}
              >
                <Save size={16} />
                <span>Lưu thay đổi</span>
              </Button>
            </div>
          </form>
        </div>
      </div>

      <ScheduleConflictModal
        open={conflictOpen}
        conflicts={conflicts}
        title="Cảnh báo trùng lịch khi đổi giờ họp"
        description="Một số người tham dự đã có cuộc họp khác trùng khung giờ mới. Bạn có muốn chọn giờ khác hay vẫn lưu thay đổi?"
        cancelLabel="Chọn giờ khác"
        confirmLabel="Vẫn lưu"
        loading={submitting}
        onCancel={() => setConflictOpen(false)}
        onConfirm={performSave}
      />
    </div>
  );
}
