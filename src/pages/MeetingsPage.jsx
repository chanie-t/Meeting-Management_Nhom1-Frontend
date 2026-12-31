import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Building2,
  CalendarCheck,
  CalendarClock,
  CalendarPlus,
  RefreshCw,
  UserCheck,
} from 'lucide-react';
import PageHeader from '../components/common/PageHeader';
import DataTable from '../components/common/DataTable';
import StatusBadge from '../components/common/StatusBadge';
import Alert from '../components/common/Alert';
import Button from '../components/common/Button';
import { getMyMeetings } from '../services/meetingService';
import { useAuth } from '../utils/authContext';
import { ROLES } from '../utils/constants';
import { formatMeetingRange, getDateRangePreset } from '../utils/dateTime';

const DATE_PRESETS = [
  { key: 'ALL', label: 'Tất cả' },
  { key: 'TODAY', label: 'Hôm nay' },
  { key: 'THIS_WEEK', label: 'Tuần này' },
  { key: 'THIS_MONTH', label: 'Tháng này' },
];

const STATUS_OPTIONS = [
  { value: '', label: 'Tất cả trạng thái' },
  { value: 'DA_LEN_LICH', label: 'Đã lên lịch' },
  { value: 'DANG_DIEN_RA', label: 'Đang diễn ra' },
  { value: 'HOAN_THANH', label: 'Hoàn thành' },
  { value: 'DA_HUY', label: 'Đã hủy' },
];

/**
 * Trang Danh sach "Cuoc hop cua toi" (/) - STT 8 (UC09)
 * Moi vai tro da dang nhap deu truy cap duoc; nut "+ Tao lich hop" chi hien voi NGUOI_DAT_LICH tro len.
 */
export default function MeetingsPage() {
  const { user, hasMinRole } = useAuth();
  const canCreate = hasMinRole(ROLES.NGUOI_DAT_LICH);

  const [meetings, setMeetings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState(null);

  const [preset, setPreset] = useState('ALL');
  const [tuNgay, setTuNgay] = useState('');
  const [denNgay, setDenNgay] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const loadMeetings = useCallback(async () => {
    setLoading(true);
    setFetchError(null);
    try {
      const data = await getMyMeetings({ tuNgay, denNgay });
      setMeetings(Array.isArray(data) ? data : []);
    } catch (err) {
      setFetchError({
        ma: err?.ma,
        thongBao: err?.thongBao || 'Không thể tải danh sách cuộc họp. Vui lòng thử lại.',
      });
    } finally {
      setLoading(false);
    }
  }, [tuNgay, denNgay]);

  useEffect(() => {
    loadMeetings();
  }, [loadMeetings, user?.maNguoiDung]);

  const handleSelectPreset = (nextPreset) => {
    setPreset(nextPreset);
    const range = getDateRangePreset(nextPreset);
    setTuNgay(range.tuNgay);
    setDenNgay(range.denNgay);
  };

  const handleCustomDateChange = (field, value) => {
    setPreset('CUSTOM');
    if (field === 'tuNgay') setTuNgay(value);
    else setDenNgay(value);
  };

  const clearFilters = () => {
    setPreset('ALL');
    setTuNgay('');
    setDenNgay('');
    setStatusFilter('');
  };

  const filteredMeetings = useMemo(() => {
    if (!statusFilter) return meetings;
    return meetings.filter((m) => m.trangThai === statusFilter);
  }, [meetings, statusFilter]);

  const stats = useMemo(() => {
    const total = meetings.length;
    const scheduled = meetings.filter((m) => m.trangThai === 'DA_LEN_LICH').length;
    const hosted = meetings.filter((m) => m.laNguoiTao).length;
    return { total, scheduled, hosted };
  }, [meetings]);

  const hasActiveFilter = Boolean(tuNgay || denNgay || statusFilter);

  const columns = [
    {
      key: 'tieuDe',
      title: 'Tiêu đề cuộc họp',
      render: (row) => (
        <Link to={`/cuoc-hop/${row.maCuocHop}`} className="meeting-title-link">
          {row.tieuDe}
        </Link>
      ),
    },
    {
      key: 'thoiGian',
      title: 'Thời gian',
      render: (row) => (
        <span className="meeting-time-text">
          {formatMeetingRange(row.thoiGianBatDau, row.thoiGianKetThuc)}
        </span>
      ),
    },
    {
      key: 'tenPhong',
      title: 'Phòng họp',
      render: (row) =>
        row.tenPhong ? (
          <span className="meeting-room-inline">
            <Building2 size={14} aria-hidden="true" />
            <span>{row.tenPhong}</span>
          </span>
        ) : (
          <span className="text-muted">Chưa đặt phòng</span>
        ),
    },
    {
      key: 'laNguoiTao',
      title: 'Vai trò của tôi',
      render: (row) =>
        row.laNguoiTao ? (
          <StatusBadge code="NGUOI_CHU_TRI" />
        ) : (
          <StatusBadge code="NGUOI_THAM_DU" />
        ),
    },
    {
      key: 'trangThai',
      title: 'Trạng thái',
      render: (row) => <StatusBadge code={row.trangThai} />,
    },
  ];

  const emptyMessage = hasActiveFilter
    ? 'Không có cuộc họp nào phù hợp với bộ lọc hiện tại.'
    : 'Bạn chưa có cuộc họp nào trong danh sách.';

  return (
    <div>
      <PageHeader
        title="Cuộc họp của tôi"
        subtitle="Theo dõi các cuộc họp bạn chủ trì hoặc được mời tham dự theo khoảng thời gian."
        actions={
          canCreate ? (
            <Link to="/cuoc-hop/tao" className="btn btn-primary">
              <CalendarPlus size={16} />
              <span>Tạo lịch họp</span>
            </Link>
          ) : null
        }
      />

      {/* The dem nhanh */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon blue">
            <CalendarCheck size={22} />
          </div>
          <div>
            <div className="stat-label">Tổng cuộc họp</div>
            <div className="stat-value">{loading ? '—' : stats.total}</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon amber">
            <CalendarClock size={22} />
          </div>
          <div>
            <div className="stat-label">Đã lên lịch</div>
            <div className="stat-value">{loading ? '—' : stats.scheduled}</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon green">
            <UserCheck size={22} />
          </div>
          <div>
            <div className="stat-label">Tôi làm chủ trì</div>
            <div className="stat-value">{loading ? '—' : stats.hosted}</div>
          </div>
        </div>
      </div>

      {/* Card danh sach cuoc hop */}
      <div className="card">
        <div className="meetings-toolbar">
          <div className="meetings-toolbar-row">
            <div className="date-presets" role="group" aria-label="Lọc nhanh khoảng ngày">
              {DATE_PRESETS.map((item) => (
                <button
                  key={item.key}
                  type="button"
                  className={`date-preset-btn ${preset === item.key ? 'active' : ''}`}
                  onClick={() => handleSelectPreset(item.key)}
                >
                  {item.label}
                </button>
              ))}
            </div>

            <div className="users-toolbar-meta">
              <span>
                Hiển thị <strong>{filteredMeetings.length}</strong> cuộc họp
              </span>
            </div>
          </div>

          <div className="meetings-filter-controls">
            <label className="meetings-date-field">
              <span>Từ ngày</span>
              <input
                type="date"
                className="form-input meetings-date-input"
                value={tuNgay}
                onChange={(e) => handleCustomDateChange('tuNgay', e.target.value)}
              />
            </label>

            <label className="meetings-date-field">
              <span>Đến ngày</span>
              <input
                type="date"
                className="form-input meetings-date-input"
                value={denNgay}
                onChange={(e) => handleCustomDateChange('denNgay', e.target.value)}
              />
            </label>

            <select
              className="form-select meetings-status-select"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              aria-label="Lọc theo trạng thái cuộc họp"
            >
              {STATUS_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>

            {hasActiveFilter && (
              <Button variant="ghost" size="sm" onClick={clearFilters}>
                Xóa bộ lọc
              </Button>
            )}
          </div>
        </div>

        {fetchError ? (
          <div className="users-error-box">
            <Alert type="error" code={fetchError.ma} message={fetchError.thongBao} />
            <div className="users-error-actions">
              <Button variant="secondary" size="sm" onClick={loadMeetings}>
                <RefreshCw size={14} />
                <span>Thử lại</span>
              </Button>
            </div>
          </div>
        ) : (
          <DataTable
            columns={columns}
            rows={filteredMeetings}
            rowKey="maCuocHop"
            loading={loading}
            emptyMessage={emptyMessage}
          />
        )}
      </div>
    </div>
  );
}
