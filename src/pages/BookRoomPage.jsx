import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  Building2,
  CalendarCheck2,
  CalendarClock,
  Check,
  CheckCircle2,
  Clock,
  Eye,
  Lock,
  MapPin,
  RefreshCw,
  Search,
  ShieldAlert,
  User,
  Users,
} from 'lucide-react';
import PageHeader from '../components/common/PageHeader';
import StatusBadge from '../components/common/StatusBadge';
import Alert from '../components/common/Alert';
import Button from '../components/common/Button';
import RoomDetailModal from '../components/rooms/RoomDetailModal';
import NotFoundPage from './NotFoundPage';
import { getMeetingDetail } from '../services/meetingService';
import {
  bookRoomForMeeting,
  getAvailableRooms,
  getRooms,
} from '../services/roomService';
import {
  apiToInputLocal,
  formatDateTimeForApi,
  formatDisplayDateTimeVN,
  formatMeetingRange,
  inputLocalToApi,
  isPastDateTime,
  parseApiDateTime,
} from '../utils/dateTime';

const BUFFER_PRESETS = [
  { minutes: 0, label: 'Đúng giờ họp (±0p)' },
  { minutes: 15, label: 'Đệm ±15 phút (Khuyên dùng)' },
  { minutes: 30, label: 'Đệm ±30 phút' },
];

function computeBufferedInputs(startApiStr, endApiStr, bufferMinutes) {
  const startDate = parseApiDateTime(startApiStr);
  const endDate = parseApiDateTime(endApiStr);
  if (!startDate || !endDate) {
    return { gioNhan: '', gioTra: '' };
  }
  const offsetMs = bufferMinutes * 60 * 1000;
  let receive = new Date(startDate.getTime() - offsetMs);
  const somNhat = Date.now() + 60 * 1000;
  if (receive.getTime() < somNhat) {
    // Giờ nhận đã qua: lấy mốc 5 phút kế tiếp, không muộn hơn giờ họp
    const namPhut = 5 * 60 * 1000;
    const tiepTheo = new Date(Math.ceil(somNhat / namPhut) * namPhut);
    receive = tiepTheo < startDate ? tiepTheo : startDate;
  }
  const returnTime = new Date(endDate.getTime() + offsetMs);
  return {
    gioNhan: apiToInputLocal(formatDateTimeForApi(receive)),
    gioTra: apiToInputLocal(formatDateTimeForApi(returnTime)),
  };
}

/**
 * Trang Dat phong cho cuoc hop (/cuoc-hop/:ma/dat-phong) - STT 10 (US8 / UC15, UC18, UC19)
 * - Quyen: Nguoi tao cuoc hop (va NGUOI_DAT_LICH tro len).
 * - API:
 *   + GET  /api/cuoc-hop/{ma}      (tai thong tin cuoc hop)
 *   + GET  /api/phong-hop/trong    (tim phong trong theo khung gio nhan - tra)
 *   + POST /api/cuoc-hop/{ma}/dat-phong  ({ maPhong, thoiGianNhanPhong, thoiGianTraPhong })
 * - Quy tac:
 *   + Kiem tra lan luot DP06-DP12, CH01, CH02, CH09; sai dieu kien nao bao dung loi do.
 *   + Gap 400/403/409 -> hien nguyen van thongBao va giu nguyen form + phong da chon.
 */
export default function BookRoomPage() {
  const { ma } = useParams();
  const location = useLocation();
  const navigate = useNavigate();

  const [meeting, setMeeting] = useState(null);
  const [loadingMeeting, setLoadingMeeting] = useState(true);
  const [meetingError, setMeetingError] = useState(null);

  // Form khung gio nhan - tra & bo loc
  const [gioNhan, setGioNhan] = useState('');
  const [gioTra, setGioTra] = useState('');
  const [viTri, setViTri] = useState('');
  const [filterByCapacity, setFilterByCapacity] = useState(true);
  const [activeBuffer, setActiveBuffer] = useState(15);

  // Danh sach phong trong / tat ca phong (de ho tro test ca sai DP07-DP10)
  const [roomMode, setRoomMode] = useState('AVAILABLE'); // 'AVAILABLE' | 'ALL'
  const [availableRooms, setAvailableRooms] = useState([]);
  const [allRooms, setAllRooms] = useState([]);
  const [loadingRooms, setLoadingRooms] = useState(false);
  const [searchError, setSearchError] = useState(null);

  // Phong dang chon & trang thai gui API dat phong
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [viewingRoom, setViewingRoom] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState(null);

  const totalParticipants = useMemo(() => {
    if (!meeting) return 1;
    return Array.isArray(meeting.dsNguoiThamDu) && meeting.dsNguoiThamDu.length > 0
      ? meeting.dsNguoiThamDu.length
      : 1;
  }, [meeting]);

  const fetchAvailableRooms = useCallback(
    async ({ startInput, endInput, locationText, capacityLimit, preselectRoom = null }) => {
      setLoadingRooms(true);
      setSearchError(null);
      try {
        const list = await getAvailableRooms({
          gioNhan: inputLocalToApi(startInput),
          gioTra: inputLocalToApi(endInput),
          soNguoi: capacityLimit ? String(capacityLimit) : '',
          viTri: locationText || '',
        });
        const normalizedList = Array.isArray(list) ? list : [];
        setAvailableRooms(normalizedList);

        if (preselectRoom) {
          const matched = normalizedList.find(
            (r) => r.maPhong === preselectRoom.maPhong && !r.biHanChe
          );
          if (matched) {
            setSelectedRoom(matched);
          }
        }
      } catch (err) {
        if (err?.status === 401) {
          navigate('/dang-nhap', { replace: true });
          return;
        }
        setSearchError({
          ma: err?.ma,
          thongBao: err?.thongBao || 'Không thể tải danh sách phòng trống.',
        });
      } finally {
        setLoadingRooms(false);
      }
    },
    [navigate]
  );

  const fetchAllRoomsForTest = useCallback(async () => {
    setLoadingRooms(true);
    setSearchError(null);
    try {
      const list = await getRooms();
      setAllRooms(Array.isArray(list) ? list : []);
    } catch (err) {
      if (err?.status === 401) {
        navigate('/dang-nhap', { replace: true });
        return;
      }
      setSearchError({
        ma: err?.ma,
        thongBao: err?.thongBao || 'Không thể tải danh sách tất cả phòng họp.',
      });
    } finally {
      setLoadingRooms(false);
    }
  }, [navigate]);

  const loadMeeting = useCallback(async () => {
    setLoadingMeeting(true);
    setMeetingError(null);
    try {
      const data = await getMeetingDetail(ma);
      setMeeting(data);

      const stateGioNhan = location.state?.gioNhan;
      const stateGioTra = location.state?.gioTra;
      const preselect = location.state?.preselectedRoom || null;

      let initStart;
      let initEnd;
      if (stateGioNhan && stateGioTra && !isPastDateTime(stateGioNhan)) {
        initStart = apiToInputLocal(stateGioNhan);
        initEnd = apiToInputLocal(stateGioTra);
        setActiveBuffer(null);
      } else {
        const buffered = computeBufferedInputs(data.thoiGianBatDau, data.thoiGianKetThuc, 15);
        initStart = buffered.gioNhan;
        initEnd = buffered.gioTra;
        setActiveBuffer(15);
      }

      setGioNhan(initStart);
      setGioTra(initEnd);

      const eligible = data.laNguoiTao && data.trangThai === 'DA_LEN_LICH' && !data.datPhong;
      if (eligible) {
        const count =
          Array.isArray(data.dsNguoiThamDu) && data.dsNguoiThamDu.length > 0
            ? data.dsNguoiThamDu.length
            : 1;
        await fetchAvailableRooms({
          startInput: initStart,
          endInput: initEnd,
          locationText: '',
          capacityLimit: count,
          preselectRoom: preselect,
        });
      }
    } catch (err) {
      if (err?.status === 401) {
        navigate('/dang-nhap', { replace: true });
        return;
      }
      setMeeting(null);
      setMeetingError({
        status: err?.status,
        ma: err?.ma,
        thongBao: err?.thongBao || 'Không thể tải thông tin cuộc họp.',
      });
    } finally {
      setLoadingMeeting(false);
    }
  }, [ma, location.state, navigate, fetchAvailableRooms]);

  useEffect(() => {
    loadMeeting();
  }, [loadMeeting]);

  const handleApplyBuffer = (minutes) => {
    if (!meeting) return;
    const { gioNhan: nextStart, gioTra: nextEnd } = computeBufferedInputs(
      meeting.thoiGianBatDau,
      meeting.thoiGianKetThuc,
      minutes
    );
    setGioNhan(nextStart);
    setGioTra(nextEnd);
    setActiveBuffer(minutes);
    setSubmitError(null);
    if (roomMode === 'AVAILABLE') {
      fetchAvailableRooms({
        startInput: nextStart,
        endInput: nextEnd,
        locationText: viTri,
        capacityLimit: filterByCapacity ? totalParticipants : null,
      });
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setSubmitError(null);
    setRoomMode('AVAILABLE');
    fetchAvailableRooms({
      startInput: gioNhan,
      endInput: gioTra,
      locationText: viTri,
      capacityLimit: filterByCapacity ? totalParticipants : null,
    });
  };

  const handleSwitchMode = (nextMode) => {
    setRoomMode(nextMode);
    setSearchError(null);
    if (nextMode === 'ALL') {
      if (allRooms.length === 0) {
        fetchAllRoomsForTest();
      }
    } else {
      fetchAvailableRooms({
        startInput: gioNhan,
        endInput: gioTra,
        locationText: viTri,
        capacityLimit: filterByCapacity ? totalParticipants : null,
      });
    }
  };

  // Canh bao nhe neu khung gio nhan - tra chua bao tron gio hop (RB29)
  const rb29Warning = useMemo(() => {
    if (!meeting || !gioNhan || !gioTra) return '';
    const reqStart = parseApiDateTime(inputLocalToApi(gioNhan));
    const reqEnd = parseApiDateTime(inputLocalToApi(gioTra));
    const mStart = parseApiDateTime(meeting.thoiGianBatDau);
    const mEnd = parseApiDateTime(meeting.thoiGianKetThuc);
    if (!reqStart || !reqEnd || !mStart || !mEnd) return '';
    if (isPastDateTime(inputLocalToApi(gioNhan))) {
      return 'Giờ nhận phòng đã qua, vui lòng chọn giờ muộn hơn (CH08).';
    }
    if (reqEnd.getTime() <= reqStart.getTime()) {
      return 'Thời gian trả phòng phải lớn hơn thời gian nhận phòng (RB09).';
    }
    if (reqStart.getTime() > mStart.getTime() || reqEnd.getTime() < mEnd.getTime()) {
      return 'Lưu ý (RB29): Thời gian nhận phòng cần ≤ giờ bắt đầu họp và thời gian trả phòng cần ≥ giờ kết thúc họp.';
    }
    return '';
  }, [meeting, gioNhan, gioTra]);

  const handleConfirmBooking = async () => {
    if (!meeting) return;
    setSubmitting(true);
    setSubmitError(null);

    try {
      const result = await bookRoomForMeeting(meeting.maCuocHop, {
        maPhong: selectedRoom?.maPhong ?? null,
        thoiGianNhanPhong: inputLocalToApi(gioNhan),
        thoiGianTraPhong: inputLocalToApi(gioTra),
      });

      const bookingCode = result?.maDatPhong ? ` (Mã đặt phòng #${result.maDatPhong})` : '';
      navigate(`/cuoc-hop/${meeting.maCuocHop}`, {
        replace: true,
        state: {
          successMessage: `Đã đặt ${selectedRoom?.tenPhong || 'phòng họp'} thành công${bookingCode}.`,
        },
      });
    } catch (err) {
      if (err?.status === 401) {
        navigate('/dang-nhap', { replace: true });
        return;
      }
      // Giu nguyen form va phong da chon theo quy tac 400/403/409
      setSubmitError({
        ma: err?.ma,
        thongBao: err?.thongBao || 'Không thể đặt phòng họp. Vui lòng thử lại.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  if (loadingMeeting) {
    return (
      <div className="card">
        <div className="card-body">
          <p className="text-muted">Đang tải thông tin cuộc họp...</p>
        </div>
      </div>
    );
  }

  if (meetingError?.status === 404) {
    return <NotFoundPage />;
  }

  if (meetingError || !meeting) {
    return (
      <div>
        <PageHeader
          title="Đặt phòng cho cuộc họp"
          actions={
            <Link to="/" className="btn btn-secondary">
              <ArrowLeft size={16} />
              <span>Về danh sách cuộc họp</span>
            </Link>
          }
        />
        <div className="card">
          <div className="users-error-box">
            <Alert
              type="error"
              code={meetingError?.ma}
              message={meetingError?.thongBao || 'Không thể tải thông tin cuộc họp.'}
            />
            {meetingError?.status !== 403 && (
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

  // Kiem tra dieu kien tien de truoc khi hien form dat phong
  const blockReason = !meeting.laNguoiTao
    ? {
        type: 'error',
        code: 'CH01',
        title: 'Không có quyền đặt phòng',
        message: 'Chỉ người tạo cuộc họp mới có quyền đặt phòng cho cuộc họp này.',
      }
    : meeting.trangThai !== 'DA_LEN_LICH'
      ? {
          type: 'warning',
          code: 'CH02',
          title: 'Cuộc họp không còn ở trạng thái cho phép',
          message: 'Chỉ có thể đặt phòng cho cuộc họp đang ở trạng thái Đã lên lịch.',
        }
      : meeting.datPhong
        ? {
            type: 'info',
            code: 'CH09',
            title: 'Cuộc họp này đã đặt phòng',
            message: `Cuộc họp đã được đặt tại ${meeting.datPhong.tenPhong} (${formatMeetingRange(meeting.datPhong.thoiGianNhanPhong, meeting.datPhong.thoiGianTraPhong)}). Nếu muốn đổi phòng, vui lòng hủy lượt đặt phòng hiện tại ở trang chi tiết cuộc họp.`,
          }
        : null;

  const displayedRooms = roomMode === 'AVAILABLE' ? availableRooms : allRooms;

  return (
    <div>
      <PageHeader
        title="Đặt phòng cho cuộc họp"
        subtitle={`Cuộc họp #${meeting.maCuocHop} • ${meeting.tieuDe}`}
        actions={
          <Link to={`/cuoc-hop/${meeting.maCuocHop}`} className="btn btn-secondary">
            <ArrowLeft size={16} />
            <span>Về chi tiết cuộc họp</span>
          </Link>
        }
      />

      {blockReason ? (
        <div className="card">
          <div className="card-body">
            <Alert
              type={blockReason.type}
              code={blockReason.code}
              title={blockReason.title}
              message={blockReason.message}
            />
            <div className="book-block-actions">
              <Link to={`/cuoc-hop/${meeting.maCuocHop}`} className="btn btn-primary">
                <ArrowLeft size={16} />
                <span>Quay lại chi tiết cuộc họp</span>
              </Link>
            </div>
          </div>
        </div>
      ) : (
        <div className="meeting-detail-grid">
          {/* Cot chinh: Chon gio & danh sach phong */}
          <div className="meeting-detail-main">
            {/* Buoc 1: Khung gio nhan - tra & loc phong trong */}
            <div className="card">
              <div className="card-header">
                <h2 className="card-title">1. Khung giờ nhận – trả phòng</h2>
                <span className="book-step-hint">Phải bao trọn giờ họp (RB29)</span>
              </div>

              <div className="card-body">
                <form onSubmit={handleSearchSubmit} noValidate>
                  <div className="avail-presets-bar">
                    <span className="avail-presets-label">
                      <Clock size={14} />
                      <span>Chọn nhanh theo giờ họp:</span>
                    </span>
                    <div className="avail-presets-list">
                      {BUFFER_PRESETS.map((preset) => (
                        <button
                          key={preset.minutes}
                          type="button"
                          className={`avail-chip${activeBuffer === preset.minutes ? ' is-active' : ''}`}
                          onClick={() => handleApplyBuffer(preset.minutes)}
                          disabled={loadingRooms || submitting}
                        >
                          {preset.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="book-time-grid">
                    <div className="form-group">
                      <label htmlFor="book-gio-nhan" className="form-label required">
                        Thời gian nhận phòng
                      </label>
                      <input
                        id="book-gio-nhan"
                        type="datetime-local"
                        className="form-input"
                        value={gioNhan}
                        onChange={(e) => {
                          setGioNhan(e.target.value);
                          setActiveBuffer(null);
                          setSubmitError(null);
                        }}
                        disabled={submitting}
                      />
                    </div>

                    <div className="form-group">
                      <label htmlFor="book-gio-tra" className="form-label required">
                        Thời gian trả phòng
                      </label>
                      <input
                        id="book-gio-tra"
                        type="datetime-local"
                        className="form-input"
                        value={gioTra}
                        onChange={(e) => {
                          setGioTra(e.target.value);
                          setActiveBuffer(null);
                          setSubmitError(null);
                        }}
                        disabled={submitting}
                      />
                    </div>

                    <div className="form-group">
                      <label htmlFor="book-vi-tri" className="form-label">
                        Lọc theo vị trí (tùy chọn)
                      </label>
                      <input
                        id="book-vi-tri"
                        type="text"
                        className="form-input"
                        placeholder="VD: Tầng 2 hoặc Tòa nhà A"
                        value={viTri}
                        onChange={(e) => setViTri(e.target.value)}
                        disabled={submitting}
                      />
                    </div>
                  </div>

                  <div className="book-search-bar">
                    <label className="book-checkbox-label">
                      <input
                        type="checkbox"
                        checked={filterByCapacity}
                        onChange={(e) => {
                          const checked = e.target.checked;
                          setFilterByCapacity(checked);
                          if (roomMode === 'AVAILABLE') {
                            fetchAvailableRooms({
                              startInput: gioNhan,
                              endInput: gioTra,
                              locationText: viTri,
                              capacityLimit: checked ? totalParticipants : null,
                            });
                          }
                        }}
                        disabled={loadingRooms || submitting}
                      />
                      <span>
                        Chỉ lọc phòng đủ sức chứa (≥ <strong>{totalParticipants}</strong> người,
                        tính cả người chủ trì)
                      </span>
                    </label>

                    <Button type="submit" variant="secondary" loading={loadingRooms}>
                      <Search size={15} />
                      <span>Tìm phòng trống</span>
                    </Button>
                  </div>
                </form>

                {searchError && (
                  <div className="avail-error-wrap">
                    <Alert type="error" code={searchError.ma} message={searchError.thongBao} />
                  </div>
                )}
              </div>
            </div>

            {/* Buoc 2: Danh sach phong de chon */}
            <div className="card">
              <div className="card-header">
                <h2 className="card-title">
                  2. Chọn phòng họp ({displayedRooms.length})
                </h2>

                <div className="book-mode-tabs" role="tablist" aria-label="Chế độ xem phòng">
                  <button
                    type="button"
                    role="tab"
                    aria-selected={roomMode === 'AVAILABLE'}
                    className={`avail-chip${roomMode === 'AVAILABLE' ? ' is-active' : ''}`}
                    onClick={() => handleSwitchMode('AVAILABLE')}
                    disabled={loadingRooms}
                  >
                    Phòng trống ({availableRooms.length})
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={roomMode === 'ALL'}
                    className={`avail-chip${roomMode === 'ALL' ? ' is-active' : ''}`}
                    onClick={() => handleSwitchMode('ALL')}
                    disabled={loadingRooms}
                  >
                    Tất cả phòng
                  </button>
                </div>
              </div>

              <div className="card-body">
                {roomMode === 'ALL' && (
                  <div className="book-mode-note">
                    Đang hiển thị toàn bộ phòng (kể cả phòng đang bảo trì, thiếu sức chứa hoặc trùng
                    giờ) để thuận tiện đối chiếu và kiểm thử các mã lỗi DP07–DP10.
                  </div>
                )}

                {loadingRooms ? (
                  <p className="text-muted text-sm">Đang tìm danh sách phòng phù hợp...</p>
                ) : displayedRooms.length === 0 ? (
                  <div className="avail-empty-box">
                    <Building2 size={32} className="avail-empty-icon" />
                    <h3 className="avail-empty-title">Không có phòng trống phù hợp</h3>
                    <p className="avail-empty-desc">
                      Không tìm thấy phòng họp nào trống trong khung giờ này
                      {viTri ? ` tại "${viTri}"` : ''}. Bạn hãy thử điều chỉnh khung giờ nhận – trả
                      hoặc xóa lọc vị trí.
                    </p>
                  </div>
                ) : (
                  <div className="book-room-list">
                    {displayedRooms.map((room) => {
                      const isRestricted = roomMode === 'AVAILABLE' && Boolean(room.biHanChe);
                      const isSelected = selectedRoom?.maPhong === room.maPhong;
                      const isTooSmall = room.sucChua < totalParticipants;

                      return (
                        <div
                          key={room.maPhong}
                          className={`book-room-card${isSelected ? ' is-selected' : ''}${isRestricted ? ' is-restricted' : ''}`}
                        >
                          <div className="book-room-main">
                            <div className="book-room-top">
                              <button
                                type="button"
                                className="room-row-name-btn"
                                onClick={() =>
                                  setViewingRoom({
                                    ...room,
                                    trangThai: room.trangThai || 'HOAT_DONG',
                                  })
                                }
                              >
                                {room.tenPhong}
                              </button>

                              <span className="room-capacity-pill">
                                <Users size={13} />
                                {room.sucChua} chỗ
                              </span>

                              {roomMode === 'ALL' ? (
                                <StatusBadge code={room.trangThai} />
                              ) : isRestricted ? (
                                <span className="badge badge-danger">
                                  <ShieldAlert size={12} />
                                  <span>Bị hạn chế</span>
                                </span>
                              ) : (
                                <span className="badge badge-success">
                                  <CheckCircle2 size={12} />
                                  <span>Sẵn sàng</span>
                                </span>
                              )}

                              {isTooSmall && (
                                <span className="badge badge-warning">
                                  Thiếu chỗ ({room.sucChua}/{totalParticipants})
                                </span>
                              )}
                            </div>

                            <div className="book-room-meta">
                              <span className="room-location-cell">
                                <MapPin size={13} />
                                <span>{room.viTri}</span>
                              </span>
                              {room.moTa && (
                                <span className="book-room-desc">{room.moTa}</span>
                              )}
                            </div>

                            {isRestricted && (
                              <div className="avail-restriction-reason">
                                Lý do hạn chế:{' '}
                                {room.lyDoHanChe || 'Bạn không được phép đặt phòng họp này.'}
                              </div>
                            )}
                          </div>

                          <div className="book-room-actions">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() =>
                                setViewingRoom({
                                  ...room,
                                  trangThai: room.trangThai || 'HOAT_DONG',
                                })
                              }
                            >
                              <Eye size={14} />
                              <span>Xem</span>
                            </Button>

                            {isRestricted ? (
                              <Button
                                variant="secondary"
                                size="sm"
                                disabled
                                title={room.lyDoHanChe || 'Bạn bị hạn chế đặt phòng này'}
                              >
                                <Lock size={14} />
                                <span>Bị khóa</span>
                              </Button>
                            ) : (
                              <Button
                                variant={isSelected ? 'primary' : 'secondary'}
                                size="sm"
                                onClick={() => {
                                  setSelectedRoom(room);
                                  setSubmitError(null);
                                }}
                                disabled={submitting}
                              >
                                {isSelected ? (
                                  <>
                                    <Check size={14} />
                                    <span>Đã chọn</span>
                                  </>
                                ) : (
                                  <span>Chọn phòng</span>
                                )}
                              </Button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Cot phai: Tom tat cuoc hop & nut xac nhan dat phong */}
          <div className="meeting-detail-side">
            <div className="card">
              <div className="card-header">
                <h2 className="card-title">Thông tin cuộc họp</h2>
                <StatusBadge code={meeting.trangThai} />
              </div>
              <div className="card-body">
                <div className="book-summary-list">
                  <div className="book-summary-item">
                    <span className="book-summary-label">Tiêu đề</span>
                    <strong className="book-summary-value">{meeting.tieuDe}</strong>
                  </div>

                  <div className="book-summary-item">
                    <span className="book-summary-label">
                      <CalendarClock size={13} /> Giờ họp
                    </span>
                    <span className="book-summary-value">
                      {formatMeetingRange(meeting.thoiGianBatDau, meeting.thoiGianKetThuc)}
                    </span>
                  </div>

                  <div className="book-summary-item">
                    <span className="book-summary-label">
                      <Users size={13} /> Số người tham dự
                    </span>
                    <span className="book-summary-value">
                      <strong>{totalParticipants} người</strong> (gồm người chủ trì)
                    </span>
                  </div>

                  <div className="book-summary-item">
                    <span className="book-summary-label">
                      <User size={13} /> Người chủ trì
                    </span>
                    <span className="book-summary-value">{meeting.tenNguoiTao}</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="card">
              <div className="card-header">
                <h2 className="card-title">Xác nhận đặt phòng</h2>
              </div>
              <div className="card-body">
                <div className="book-confirm-box">
                  <div className="book-summary-item">
                    <span className="book-summary-label">Phòng họp đã chọn</span>
                    {selectedRoom ? (
                      <div className="book-chosen-room">
                        <strong>{selectedRoom.tenPhong}</strong>
                        <span className="text-muted text-xs">
                          {selectedRoom.viTri} • {selectedRoom.sucChua} chỗ
                        </span>
                      </div>
                    ) : (
                      <span className="text-muted text-sm">
                        Chưa chọn phòng — hãy chọn một phòng ở danh sách bên trái.
                      </span>
                    )}
                  </div>

                  <div className="book-summary-item">
                    <span className="book-summary-label">Nhận phòng</span>
                    <span className="book-summary-value">
                      {gioNhan ? formatDisplayDateTimeVN(inputLocalToApi(gioNhan)) : '—'}
                    </span>
                  </div>

                  <div className="book-summary-item">
                    <span className="book-summary-label">Trả phòng</span>
                    <span className="book-summary-value">
                      {gioTra ? formatDisplayDateTimeVN(inputLocalToApi(gioTra)) : '—'}
                    </span>
                  </div>
                </div>

                {rb29Warning && (
                  <div className="book-inline-warn">
                    <AlertTriangle size={15} />
                    <span>{rb29Warning}</span>
                  </div>
                )}

                {submitError && (
                  <div className="avail-error-wrap">
                    <Alert
                      type="error"
                      code={submitError.ma}
                      message={submitError.thongBao}
                    />
                  </div>
                )}

                <div className="meeting-action-stack book-submit-actions">
                  <Button
                    variant="primary"
                    onClick={handleConfirmBooking}
                    loading={submitting}
                  >
                    <CalendarCheck2 size={16} />
                    <span>Xác nhận đặt phòng</span>
                  </Button>

                  <Link
                    to={`/cuoc-hop/${meeting.maCuocHop}`}
                    className="btn btn-secondary"
                  >
                    <ArrowLeft size={16} />
                    <span>Hủy & quay lại cuộc họp</span>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal xem chi tiet phong */}
      <RoomDetailModal
        open={Boolean(viewingRoom)}
        roomId={viewingRoom?.maPhong}
        initialRoom={viewingRoom}
        isAdmin={false}
        onClose={() => setViewingRoom(null)}
      />
    </div>
  );
}
