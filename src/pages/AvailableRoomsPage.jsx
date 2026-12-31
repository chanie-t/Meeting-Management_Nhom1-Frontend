import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Building2,
  CalendarCheck2,
  CalendarPlus,
  CheckCircle2,
  Clock,
  Eye,
  Lock,
  MapPin,
  RotateCcw,
  Search,
  ShieldAlert,
  Sparkles,
  Users,
} from 'lucide-react';
import PageHeader from '../components/common/PageHeader';
import DataTable from '../components/common/DataTable';
import Alert from '../components/common/Alert';
import Button from '../components/common/Button';
import RoomDetailModal from '../components/rooms/RoomDetailModal';
import RoomBookingSelectModal from '../components/rooms/RoomBookingSelectModal';
import { getAvailableRooms } from '../services/roomService';
import {
  apiToInputLocal,
  buildRelativeApiDateTime,
  formatDateTimeForApi,
  formatMeetingRange,
  inputLocalToApi,
} from '../utils/dateTime';

const LOCATION_SUGGESTIONS = ['Tòa nhà A', 'Tòa nhà B', 'Tòa nhà C', 'Tầng 1', 'Tầng 2', 'Tầng 3'];

function getQuickTimePresets() {
  const now = new Date();
  const nextHourStart = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate(),
    now.getHours() + 1,
    0,
    0,
    0
  );
  const nextHourEnd = new Date(nextHourStart.getTime() + 90 * 60 * 1000);

  return [
    {
      key: 'TOMORROW_MORNING',
      label: 'Sáng mai (08:45 – 10:15)',
      gioNhan: apiToInputLocal(buildRelativeApiDateTime(1, 8, 45)),
      gioTra: apiToInputLocal(buildRelativeApiDateTime(1, 10, 15)),
    },
    {
      key: 'TOMORROW_LATE_MORNING',
      label: 'Nối tiếp (10:15 – 11:45)',
      gioNhan: apiToInputLocal(buildRelativeApiDateTime(1, 10, 15)),
      gioTra: apiToInputLocal(buildRelativeApiDateTime(1, 11, 45)),
    },
    {
      key: 'TOMORROW_NOON',
      label: 'Sau lượt sáng (11:45 – 12:45)',
      gioNhan: apiToInputLocal(buildRelativeApiDateTime(1, 11, 45)),
      gioTra: apiToInputLocal(buildRelativeApiDateTime(1, 12, 45)),
    },
    {
      key: 'TOMORROW_AFTERNOON',
      label: 'Chiều mai (14:00 – 15:30)',
      gioNhan: apiToInputLocal(buildRelativeApiDateTime(1, 14, 0)),
      gioTra: apiToInputLocal(buildRelativeApiDateTime(1, 15, 30)),
    },
    {
      key: 'TODAY_NEXT',
      label: 'Hôm nay (+1 giờ)',
      gioNhan: apiToInputLocal(formatDateTimeForApi(nextHourStart)),
      gioTra: apiToInputLocal(formatDateTimeForApi(nextHourEnd)),
    },
  ];
}

/**
 * Trang Xem phong trong (/phong-trong) - STT 9 (US7 / UC13, UC18)
 * - Quyen truy cap: NGUOI_DAT_LICH tro len (da boc ProtectedRoute trong App.jsx).
 * - API: GET /api/phong-hop/trong?gioNhan=&gioTra=&soNguoi=&viTri=
 * - Quy tac:
 *   + Chi hien phong HOAT_DONG, du suc chua va khong trung luot DA_DAT (RB22, RB28, RB30).
 *   + Sap xep theo suc chua tang dan (goi y phong phu hop).
 *   + biHanChe = true -> hien canh bao lyDoHanChe va KHOA nut Dat phong (RB31).
 *   + Gap loi 400 PT01 -> hien nguyen van thongBao va giu nguyen form da nhap.
 */
export default function AvailableRoomsPage() {
  const navigate = useNavigate();
  const timePresets = useMemo(() => getQuickTimePresets(), []);
  const defaultPreset = timePresets[0];

  const [gioNhan, setGioNhan] = useState(defaultPreset.gioNhan);
  const [gioTra, setGioTra] = useState(defaultPreset.gioTra);
  const [soNguoi, setSoNguoi] = useState('');
  const [viTri, setViTri] = useState('');
  const [activePreset, setActivePreset] = useState(defaultPreset.key);

  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [lastQuery, setLastQuery] = useState(null);
  const [searchError, setSearchError] = useState(null);

  const [viewingRoom, setViewingRoom] = useState(null);
  const [bookingRoom, setBookingRoom] = useState(null);

  const runSearch = useCallback(
    async ({ startVal, endVal, capacityVal, locationVal }) => {
      const apiGioNhan = inputLocalToApi(startVal);
      const apiGioTra = inputLocalToApi(endVal);
      const trimmedCap = String(capacityVal ?? '').trim();
      const trimmedLoc = String(locationVal ?? '').trim();

      setLoading(true);
      setSearchError(null);

      try {
        const data = await getAvailableRooms({
          gioNhan: apiGioNhan,
          gioTra: apiGioTra,
          soNguoi: trimmedCap,
          viTri: trimmedLoc,
        });
        setRooms(Array.isArray(data) ? data : []);
        setLastQuery({
          gioNhan: apiGioNhan,
          gioTra: apiGioTra,
          soNguoi: trimmedCap,
          viTri: trimmedLoc,
        });
        setHasSearched(true);
      } catch (err) {
        if (err?.status === 401) {
          navigate('/dang-nhap', { replace: true });
          return;
        }
        setSearchError({
          ma: err?.ma,
          thongBao: err?.thongBao || 'Không thể tra cứu danh sách phòng trống.',
        });
      } finally {
        setLoading(false);
      }
    },
    [navigate]
  );

  // Tu dong tra cuu lan dau theo khung gio mac dinh de nguoi dung thay ket qua ngay
  useEffect(() => {
    runSearch({
      startVal: defaultPreset.gioNhan,
      endVal: defaultPreset.gioTra,
      capacityVal: '',
      locationVal: '',
    });
  }, [defaultPreset.gioNhan, defaultPreset.gioTra, runSearch]);

  const handleSubmit = (e) => {
    e.preventDefault();
    runSearch({
      startVal: gioNhan,
      endVal: gioTra,
      capacityVal: soNguoi,
      locationVal: viTri,
    });
  };

  const handleApplyPreset = (preset) => {
    setGioNhan(preset.gioNhan);
    setGioTra(preset.gioTra);
    setActivePreset(preset.key);
    runSearch({
      startVal: preset.gioNhan,
      endVal: preset.gioTra,
      capacityVal: soNguoi,
      locationVal: viTri,
    });
  };

  const handleLocationChip = (loc) => {
    const nextLoc = viTri.trim().toLowerCase() === loc.toLowerCase() ? '' : loc;
    setViTri(nextLoc);
    runSearch({
      startVal: gioNhan,
      endVal: gioTra,
      capacityVal: soNguoi,
      locationVal: nextLoc,
    });
  };

  const handleReset = () => {
    setGioNhan(defaultPreset.gioNhan);
    setGioTra(defaultPreset.gioTra);
    setSoNguoi('');
    setViTri('');
    setActivePreset(defaultPreset.key);
    runSearch({
      startVal: defaultPreset.gioNhan,
      endVal: defaultPreset.gioTra,
      capacityVal: '',
      locationVal: '',
    });
  };

  const handleClearOptionalFilters = () => {
    setSoNguoi('');
    setViTri('');
    runSearch({
      startVal: gioNhan,
      endVal: gioTra,
      capacityVal: '',
      locationVal: '',
    });
  };

  const stats = useMemo(() => {
    const total = rooms.length;
    const restricted = rooms.filter((r) => Boolean(r.biHanChe)).length;
    const ready = total - restricted;
    return { total, ready, restricted };
  }, [rooms]);

  const hasOptionalFilters = Boolean(lastQuery?.soNguoi || lastQuery?.viTri);

  const columns = [
    {
      key: 'tenPhong',
      title: 'Phòng họp',
      render: (row) => (
        <div className="room-row-title-wrap">
          <button
            type="button"
            className="room-row-name-btn"
            onClick={() => setViewingRoom({ ...row, trangThai: 'HOAT_DONG' })}
          >
            {row.tenPhong}
          </button>
          <span className="room-row-desc" title={row.moTa || ''}>
            {row.moTa || 'Chưa có mô tả tiện ích'}
          </span>
        </div>
      ),
    },
    {
      key: 'viTri',
      title: 'Vị trí',
      render: (row) => (
        <span className="room-location-cell">
          <MapPin size={14} />
          <span>{row.viTri}</span>
        </span>
      ),
    },
    {
      key: 'sucChua',
      title: 'Sức chứa',
      render: (row) => (
        <span className="room-capacity-pill">
          <Users size={13} />
          {row.sucChua} chỗ
        </span>
      ),
    },
    {
      key: 'biHanChe',
      title: 'Quyền đặt phòng',
      render: (row) =>
        row.biHanChe ? (
          <div className="avail-restriction-cell">
            <span className="badge badge-danger">
              <ShieldAlert size={12} />
              <span>Bị hạn chế</span>
            </span>
            <span className="avail-restriction-reason">
              {row.lyDoHanChe || 'Tài khoản của bạn bị hạn chế đặt phòng này.'}
            </span>
          </div>
        ) : (
          <span className="badge badge-success">
            <CheckCircle2 size={12} />
            <span>Sẵn sàng đặt</span>
          </span>
        ),
    },
    {
      key: 'actions',
      title: 'Thao tác',
      align: 'right',
      render: (row) => (
        <div className="table-actions">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => setViewingRoom({ ...row, trangThai: 'HOAT_DONG' })}
          >
            <Eye size={14} />
            <span>Chi tiết</span>
          </Button>

          {row.biHanChe ? (
            <Button
              variant="secondary"
              size="sm"
              disabled
              title={row.lyDoHanChe || 'Bạn bị hạn chế đặt phòng này'}
            >
              <Lock size={14} />
              <span>Đặt phòng</span>
            </Button>
          ) : (
            <Button
              variant="primary"
              size="sm"
              onClick={() => setBookingRoom(row)}
            >
              <CalendarCheck2 size={14} />
              <span>Đặt phòng</span>
            </Button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        title="Xem phòng trống"
        subtitle="Tra cứu nhanh phòng họp đang hoạt động, đủ sức chứa và chưa có lượt đặt trùng khung giờ."
        actions={
          <>
            <Link to="/phong-hop" className="btn btn-secondary">
              <Building2 size={16} />
              <span>Tất cả phòng họp</span>
            </Link>
            <Link to="/cuoc-hop/tao" className="btn btn-primary">
              <CalendarPlus size={16} />
              <span>Tạo lịch họp</span>
            </Link>
          </>
        }
      />

      {/* Bo loc tim kiem phong trong */}
      <div className="card avail-search-card">
        <form onSubmit={handleSubmit} noValidate>
          <div className="avail-presets-bar">
            <span className="avail-presets-label">
              <Clock size={14} />
              <span>Khung giờ nhanh:</span>
            </span>
            <div className="avail-presets-list">
              {timePresets.map((preset) => (
                <button
                  key={preset.key}
                  type="button"
                  className={`avail-chip${activePreset === preset.key ? ' is-active' : ''}`}
                  onClick={() => handleApplyPreset(preset)}
                  disabled={loading}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          <div className="avail-form-grid">
            <div className="form-group">
              <label htmlFor="avail-gio-nhan" className="form-label required">
                Thời gian nhận phòng
              </label>
              <input
                id="avail-gio-nhan"
                type="datetime-local"
                className="form-input"
                value={gioNhan}
                onChange={(e) => {
                  setGioNhan(e.target.value);
                  setActivePreset('');
                }}
                disabled={loading}
              />
            </div>

            <div className="form-group">
              <label htmlFor="avail-gio-tra" className="form-label required">
                Thời gian trả phòng
              </label>
              <input
                id="avail-gio-tra"
                type="datetime-local"
                className="form-input"
                value={gioTra}
                onChange={(e) => {
                  setGioTra(e.target.value);
                  setActivePreset('');
                }}
                disabled={loading}
              />
            </div>

            <div className="form-group">
              <label htmlFor="avail-so-nguoi" className="form-label">
                Số người tham dự
              </label>
              <input
                id="avail-so-nguoi"
                type="number"
                min="1"
                step="1"
                className="form-input"
                placeholder="VD: 10 (tính cả người tạo)"
                value={soNguoi}
                onChange={(e) => setSoNguoi(e.target.value)}
                disabled={loading}
              />
            </div>

            <div className="form-group">
              <label htmlFor="avail-vi-tri" className="form-label">
                Vị trí (tầng / tòa nhà)
              </label>
              <input
                id="avail-vi-tri"
                type="text"
                className="form-input"
                placeholder="VD: Tầng 2 hoặc Tòa nhà A"
                value={viTri}
                onChange={(e) => setViTri(e.target.value)}
                disabled={loading}
              />
            </div>
          </div>

          <div className="avail-search-footer">
            <div className="avail-location-chips">
              <span className="avail-presets-label">
                <MapPin size={13} />
                <span>Lọc nhanh vị trí:</span>
              </span>
              {LOCATION_SUGGESTIONS.map((loc) => {
                const isSelected = viTri.trim().toLowerCase() === loc.toLowerCase();
                return (
                  <button
                    key={loc}
                    type="button"
                    className={`avail-chip avail-chip-subtle${isSelected ? ' is-active' : ''}`}
                    onClick={() => handleLocationChip(loc)}
                    disabled={loading}
                  >
                    {loc}
                  </button>
                );
              })}
            </div>

            <div className="avail-search-actions">
              <Button type="button" variant="secondary" onClick={handleReset} disabled={loading}>
                <RotateCcw size={15} />
                <span>Đặt lại</span>
              </Button>
              <Button type="submit" variant="primary" loading={loading}>
                <Search size={15} />
                <span>Tìm phòng trống</span>
              </Button>
            </div>
          </div>
        </form>

        {searchError && (
          <div className="avail-error-wrap">
            <Alert type="error" code={searchError.ma} message={searchError.thongBao} />
          </div>
        )}
      </div>

      {/* The thong ke nhanh */}
      {hasSearched && (
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon blue">
              <Building2 size={20} />
            </div>
            <div>
              <div className="stat-label">Phòng trống tìm thấy</div>
              <div className="stat-value">{loading ? '—' : stats.total}</div>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon green">
              <CheckCircle2 size={20} />
            </div>
            <div>
              <div className="stat-label">Sẵn sàng đặt ngay</div>
              <div className="stat-value">{loading ? '—' : stats.ready}</div>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon red">
              <ShieldAlert size={20} />
            </div>
            <div>
              <div className="stat-label">Bị hạn chế đặt</div>
              <div className="stat-value">{loading ? '—' : stats.restricted}</div>
            </div>
          </div>
        </div>
      )}

      {/* Bang ket qua phong trong */}
      <div className="card">
        {lastQuery && (
          <div className="avail-result-bar">
            <div className="avail-result-meta">
              <span className="avail-result-range">
                <Clock size={14} />
                <strong>Khung giờ:</strong>{' '}
                {formatMeetingRange(lastQuery.gioNhan, lastQuery.gioTra)}
              </span>
              {lastQuery.soNguoi && (
                <span className="avail-filter-tag">
                  <Users size={13} /> Tối thiểu {lastQuery.soNguoi} người
                </span>
              )}
              {lastQuery.viTri && (
                <span className="avail-filter-tag">
                  <MapPin size={13} /> Vị trí: {lastQuery.viTri}
                </span>
              )}
            </div>
            <div className="avail-sort-note">
              <Sparkles size={13} />
              <span>Sắp xếp theo sức chứa tăng dần</span>
            </div>
          </div>
        )}

        {!loading && hasSearched && rooms.length === 0 ? (
          <div className="avail-empty-box">
            <Building2 size={34} className="avail-empty-icon" />
            <h3 className="avail-empty-title">Không tìm thấy phòng họp trống phù hợp</h3>
            <p className="avail-empty-desc">
              Tất cả phòng đáp ứng điều kiện đều đã có lịch đặt trong khung giờ này hoặc đang bảo
              trì. Bạn có thể thử chọn khung giờ khác
              {hasOptionalFilters ? ' hoặc bỏ bớt điều kiện số người / vị trí.' : '.'}
            </p>
            {hasOptionalFilters && (
              <Button variant="secondary" size="sm" onClick={handleClearOptionalFilters}>
                Xóa bộ lọc số người & vị trí
              </Button>
            )}
          </div>
        ) : (
          <DataTable
            columns={columns}
            rows={rooms}
            rowKey="maPhong"
            loading={loading}
            emptyMessage="Chọn khung giờ nhận – trả phòng rồi bấm Tìm phòng trống."
          />
        )}
      </div>

      {/* Modal xem chi tiet phong (tai su dung tu STT 7) */}
      <RoomDetailModal
        open={Boolean(viewingRoom)}
        roomId={viewingRoom?.maPhong}
        initialRoom={viewingRoom}
        isAdmin={false}
        onClose={() => setViewingRoom(null)}
      />

      {/* Modal chon cuoc hop de tien hanh dat phong (noi sang STT 10) */}
      <RoomBookingSelectModal
        open={Boolean(bookingRoom)}
        room={bookingRoom}
        gioNhan={lastQuery?.gioNhan || inputLocalToApi(gioNhan)}
        gioTra={lastQuery?.gioTra || inputLocalToApi(gioTra)}
        onClose={() => setBookingRoom(null)}
      />
    </div>
  );
}
