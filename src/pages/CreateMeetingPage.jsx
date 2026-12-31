import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, CalendarPlus, Search, X } from 'lucide-react';
import PageHeader from '../components/common/PageHeader';
import Alert from '../components/common/Alert';
import Button from '../components/common/Button';
import ScheduleConflictModal from '../components/meetings/ScheduleConflictModal';
import {
  checkScheduleConflicts,
  createMeeting,
  searchEmployees,
} from '../services/meetingService';
import { useAuth } from '../utils/authContext';
import {
  getDefaultMeetingInputs,
  inputLocalToApi,
  isPastDateTime,
  parseApiDateTime,
} from '../utils/dateTime';

/**
 * Trang Tao lich hop (/cuoc-hop/tao) - STT 8 (UC01, UC05)
 * Chi danh cho NGUOI_DAT_LICH tro len (da boc ProtectedRoute).
 * Luong 3 buoc:
 *   1. Goi POST /api/cuoc-hop/kiem-tra-trung-lich (boQuaCuocHop: null)
 *   2. Neu co nguoi ban -> bat Modal Canh bao trung lich ("Chon gio khac" / "Van tao")
 *   3. Goi POST /api/cuoc-hop (datPhong: null, KHONG gui maNguoiTao) -> chuyen /cuoc-hop/:ma
 */
export default function CreateMeetingPage() {
  const { user: currentUser } = useAuth();
  const navigate = useNavigate();

  const defaults = getDefaultMeetingInputs();
  const [tieuDe, setTieuDe] = useState('');
  const [noiDung, setNoiDung] = useState('');
  const [thoiGianBatDau, setThoiGianBatDau] = useState(defaults.thoiGianBatDau);
  const [thoiGianKetThuc, setThoiGianKetThuc] = useState(defaults.thoiGianKetThuc);

  // Tim & chon nguoi tham du
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [selectedInvitees, setSelectedInvitees] = useState([]);
  const pickerRef = useRef(null);

  useEffect(() => {
    if (!dropdownOpen) return undefined;
    const handleOutsideClick = (e) => {
      if (pickerRef.current && !pickerRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, [dropdownOpen]);

  // Loi & trang thai submit
  const [fieldErrors, setFieldErrors] = useState({});
  const [apiError, setApiError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  // Modal canh bao trung lich
  const [conflictOpen, setConflictOpen] = useState(false);
  const [conflicts, setConflicts] = useState([]);

  // Debounce tim nhan vien qua GET /api/nhan-vien?tuKhoa=
  useEffect(() => {
    if (!dropdownOpen && !searchQuery.trim()) return undefined;

    let active = true;
    const timer = setTimeout(async () => {
      setSearching(true);
      try {
        const list = await searchEmployees(searchQuery);
        if (!active) return;
        const filtered = (Array.isArray(list) ? list : []).filter(
          (emp) => emp.maNguoiDung !== currentUser?.maNguoiDung
        );
        setSearchResults(filtered);
      } catch {
        if (active) setSearchResults([]);
      } finally {
        if (active) setSearching(false);
      }
    }, 250);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [searchQuery, dropdownOpen, currentUser?.maNguoiDung]);

  const selectedIds = new Set(selectedInvitees.map((u) => u.maNguoiDung));

  const handleAddInvitee = (emp) => {
    if (selectedIds.has(emp.maNguoiDung)) return;
    setSelectedInvitees((prev) => [...prev, emp]);
    setSearchQuery('');
  };

  const handleRemoveInvitee = (maNguoiDung) => {
    setSelectedInvitees((prev) => prev.filter((u) => u.maNguoiDung !== maNguoiDung));
  };

  const validateForm = () => {
    const errors = {};
    const startApi = inputLocalToApi(thoiGianBatDau);
    const endApi = inputLocalToApi(thoiGianKetThuc);

    if (!tieuDe.trim()) {
      errors.tieuDe = 'Vui lòng nhập tiêu đề cuộc họp.';
    }
    if (!startApi) {
      errors.thoiGianBatDau = 'Vui lòng chọn thời gian bắt đầu.';
    }
    if (!endApi) {
      errors.thoiGianKetThuc = 'Vui lòng chọn thời gian kết thúc.';
    }

    if (startApi && endApi) {
      const startDate = parseApiDateTime(startApi);
      const endDate = parseApiDateTime(endApi);
      if (startDate && endDate && endDate.getTime() <= startDate.getTime()) {
        errors.thoiGianKetThuc = 'Thời gian kết thúc phải lớn hơn thời gian bắt đầu.';
      }
    }

    if (startApi && isPastDateTime(startApi)) {
      errors.thoiGianBatDau = 'Không thể tạo cuộc họp ở thời điểm đã qua.';
    }

    return { errors, startApi, endApi };
  };

  const performCreateMeeting = async (startApi, endApi) => {
    setSubmitting(true);
    setApiError(null);
    try {
      const result = await createMeeting({
        tieuDe: tieuDe.trim(),
        noiDung: noiDung.trim(),
        thoiGianBatDau: startApi,
        thoiGianKetThuc: endApi,
        dsNguoiMoi: selectedInvitees.map((u) => u.maNguoiDung),
        datPhong: null,
      });

      setConflictOpen(false);
      navigate(`/cuoc-hop/${result.maCuocHop}`, {
        replace: true,
        state: {
          successMessage: 'Tạo lịch họp thành công.',
          warningMessage: result?.canhBao || null,
        },
      });
    } catch (err) {
      setConflictOpen(false);
      // Hien nguyen van thongBao va giu nguyen toan bo form
      setApiError({
        ma: err?.ma,
        thongBao: err?.thongBao || 'Không thể tạo lịch họp. Vui lòng thử lại.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;

    const { errors, startApi, endApi } = validateForm();
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      if (errors.thoiGianBatDau && isPastDateTime(startApi)) {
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
    setSubmitting(true);

    try {
      // Buoc 1: Kiem tra trung lich truoc (boQuaCuocHop: null)
      const dsNguoiMoi = selectedInvitees.map((u) => u.maNguoiDung);
      const conflictList = await checkScheduleConflicts({
        thoiGianBatDau: startApi,
        thoiGianKetThuc: endApi,
        dsNguoiMoi,
        boQuaCuocHop: null,
      });

      // Buoc 2: Co nguoi ban -> bat Modal canh bao ("Chon gio khac" / "Van tao")
      if (Array.isArray(conflictList) && conflictList.length > 0) {
        setConflicts(conflictList);
        setConflictOpen(true);
        setSubmitting(false);
        return;
      }

      // Buoc 3: Khong ai ban -> tao cuoc hop ngay
      await performCreateMeeting(startApi, endApi);
    } catch (err) {
      setApiError({
        ma: err?.ma,
        thongBao: err?.thongBao || 'Không thể kiểm tra trùng lịch. Vui lòng thử lại.',
      });
      setSubmitting(false);
    }
  };

  return (
    <div className="create-meeting-wrap">
      <PageHeader
        title="Tạo lịch họp mới"
        subtitle="Điền thông tin cuộc họp và chọn người tham dự. Bạn có thể đặt phòng họp ngay sau khi tạo."
        actions={
          <Link to="/" className="btn btn-secondary">
            <ArrowLeft size={16} />
            <span>Về danh sách</span>
          </Link>
        }
      />

      <div className="card">
        <div className="card-header">
          <h2 className="card-title">Thông tin cuộc họp</h2>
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
                <label className="form-label" htmlFor="meeting-title">
                  Tiêu đề cuộc họp <span className="form-required">*</span>
                </label>
                <input
                  id="meeting-title"
                  type="text"
                  className={`form-input ${fieldErrors.tieuDe ? 'is-invalid' : ''}`}
                  placeholder="Ví dụ: Họp giao ban đầu tuần Nhóm 1"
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
                <label className="form-label" htmlFor="meeting-start">
                  Thời gian bắt đầu <span className="form-required">*</span>
                </label>
                <input
                  id="meeting-start"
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
                <label className="form-label" htmlFor="meeting-end">
                  Thời gian kết thúc <span className="form-required">*</span>
                </label>
                <input
                  id="meeting-end"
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
                <label className="form-label" htmlFor="meeting-content">
                  Nội dung / Ghi chú
                </label>
                <textarea
                  id="meeting-content"
                  className="form-textarea"
                  placeholder="Nhập chương trình họp, tài liệu cần chuẩn bị hoặc ghi chú..."
                  value={noiDung}
                  onChange={(e) => setNoiDung(e.target.value)}
                  disabled={submitting}
                />
              </div>

              {/* Khoi chon nguoi tham du */}
              <div className="form-group full-width">
                <label className="form-label" htmlFor="meeting-invitee-search">
                  Mời người tham dự
                </label>
                <div className="employee-picker" ref={pickerRef}>
                  <div className="employee-search-wrap">
                    <span className="employee-search-icon" aria-hidden="true">
                      <Search size={16} />
                    </span>
                    <input
                      id="meeting-invitee-search"
                      type="text"
                      className="form-input employee-search-input"
                      placeholder="Tìm nhân viên theo tên, email hoặc phòng ban..."
                      value={searchQuery}
                      onFocus={() => setDropdownOpen(true)}
                      onChange={(e) => {
                        setSearchQuery(e.target.value);
                        setDropdownOpen(true);
                      }}
                      disabled={submitting}
                    />
                  </div>

                  {dropdownOpen && (
                    <div className="employee-dropdown">
                      {searching ? (
                        <div className="employee-dropdown-empty">Đang tìm kiếm nhân viên...</div>
                      ) : searchResults.length === 0 ? (
                        <div className="employee-dropdown-empty">
                          Không tìm thấy nhân viên đang hoạt động phù hợp.
                        </div>
                      ) : (
                        searchResults.map((emp) => {
                          const isAdded = selectedIds.has(emp.maNguoiDung);
                          return (
                            <button
                              key={emp.maNguoiDung}
                              type="button"
                              className="employee-dropdown-item"
                              disabled={isAdded}
                              onClick={() => handleAddInvitee(emp)}
                            >
                              <span className="employee-item-main">
                                <span className="employee-item-name">{emp.hoTen}</span>
                                <span className="employee-item-sub">
                                  {emp.email} • {emp.tenPhongBan}
                                </span>
                              </span>
                              <span className="text-muted">
                                {isAdded ? 'Đã chọn' : '+ Chọn'}
                              </span>
                            </button>
                          );
                        })
                      )}
                    </div>
                  )}
                </div>

                <span className="form-hint">
                  Bạn ({currentUser?.hoTen}) tự động là Người chủ trì, không cần chọn lại.
                </span>

                {selectedInvitees.length > 0 && (
                  <div className="invitee-chips">
                    {selectedInvitees.map((emp) => (
                      <span key={emp.maNguoiDung} className="invitee-chip">
                        <span>
                          {emp.hoTen}{' '}
                          <span className="invitee-chip-dept">({emp.tenPhongBan})</span>
                        </span>
                        <button
                          type="button"
                          className="invitee-chip-remove"
                          onClick={() => handleRemoveInvitee(emp.maNguoiDung)}
                          aria-label={`Gỡ ${emp.hoTen}`}
                          disabled={submitting}
                        >
                          <X size={12} />
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="form-actions">
              <Link to="/" className="btn btn-secondary">
                Hủy
              </Link>
              <Button
                type="submit"
                variant="primary"
                loading={submitting}
                loadingText="Đang xử lý..."
              >
                <CalendarPlus size={16} />
                <span>Tạo lịch họp</span>
              </Button>
            </div>
          </form>
        </div>
      </div>

      <ScheduleConflictModal
        open={conflictOpen}
        conflicts={conflicts}
        cancelLabel="Chọn giờ khác"
        confirmLabel="Vẫn tạo"
        loading={submitting}
        onCancel={() => setConflictOpen(false)}
        onConfirm={() =>
          performCreateMeeting(inputLocalToApi(thoiGianBatDau), inputLocalToApi(thoiGianKetThuc))
        }
      />
    </div>
  );
}
