import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Ban,
  Building2,
  CheckCircle2,
  Eye,
  MapPin,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Users,
  Wrench,
  X,
} from 'lucide-react';
import PageHeader from '../components/common/PageHeader';
import DataTable from '../components/common/DataTable';
import StatusBadge from '../components/common/StatusBadge';
import Alert from '../components/common/Alert';
import Button from '../components/common/Button';
import RoomFormModal from '../components/rooms/RoomFormModal';
import RoomDetailModal from '../components/rooms/RoomDetailModal';
import DeactivateRoomModal from '../components/rooms/DeactivateRoomModal';
import { getRooms } from '../services/roomService';
import { useAuth } from '../utils/authContext';
import { ROLES } from '../utils/constants';

/**
 * Trang Quan ly phong hop (/phong-hop) - STT 7 (US10, US11 / UC14, UC17).
 * - Moi nguoi dung da dang nhap deu xem duoc danh sach & chi tiet phong hop.
 * - Chi ADMIN thay va su dung duoc nut Them, Sua, Ngung su dung (xoa mem).
 */
export default function RoomsPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const isAdmin = user?.vaiTro === ROLES.ADMIN;

  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState(null);
  const [successMessage, setSuccessMessage] = useState('');

  // Bo loc
  const [searchKeyword, setSearchKeyword] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [minCapacityFilter, setMinCapacityFilter] = useState('');

  // Modal states
  const [formOpen, setFormOpen] = useState(false);
  const [editingRoom, setEditingRoom] = useState(null);
  const [detailTarget, setDetailTarget] = useState(null);
  const [deactivateTarget, setDeactivateTarget] = useState(null);

  const loadRooms = useCallback(async () => {
    setLoading(true);
    setFetchError(null);
    try {
      const list = await getRooms();
      setRooms(Array.isArray(list) ? list : []);
    } catch (err) {
      if (err?.status === 401) {
        navigate('/dang-nhap', { replace: true });
        return;
      }
      setFetchError({
        status: err?.status,
        ma: err?.ma,
        thongBao: err?.thongBao || 'Không thể tải danh sách phòng họp. Vui lòng thử lại.',
      });
    } finally {
      setLoading(false);
    }
  }, [navigate]);

  useEffect(() => {
    loadRooms();
  }, [loadRooms]);

  // Thong ke nhanh theo trang thai
  const stats = useMemo(() => {
    const total = rooms.length;
    const active = rooms.filter((r) => r.trangThai === 'HOAT_DONG').length;
    const maintenance = rooms.filter((r) => r.trangThai === 'BAO_TRI').length;
    const inactive = rooms.filter((r) => r.trangThai === 'NGUNG_SU_DUNG').length;
    return { total, active, maintenance, inactive };
  }, [rooms]);

  // Danh sach sau khi tim kiem & loc
  const filteredRooms = useMemo(() => {
    const keyword = searchKeyword.trim().toLowerCase();
    const minCap = minCapacityFilter ? Number(minCapacityFilter) : 0;

    return rooms.filter((r) => {
      if (keyword) {
        const matchName = (r.tenPhong || '').toLowerCase().includes(keyword);
        const matchLoc = (r.viTri || '').toLowerCase().includes(keyword);
        const matchDesc = (r.moTa || '').toLowerCase().includes(keyword);
        if (!matchName && !matchLoc && !matchDesc) return false;
      }
      if (statusFilter && r.trangThai !== statusFilter) {
        return false;
      }
      if (minCap > 0 && Number(r.sucChua || 0) < minCap) {
        return false;
      }
      return true;
    });
  }, [rooms, searchKeyword, statusFilter, minCapacityFilter]);

  const hasActiveFilter = Boolean(searchKeyword.trim() || statusFilter || minCapacityFilter);

  const clearFilters = () => {
    setSearchKeyword('');
    setStatusFilter('');
    setMinCapacityFilter('');
  };

  const openCreateModal = () => {
    setSuccessMessage('');
    setEditingRoom(null);
    setFormOpen(true);
  };

  const openEditModal = (room) => {
    setSuccessMessage('');
    setEditingRoom(room);
    setFormOpen(true);
  };

  const handleRoomSaved = async (savedRoom, wasEdit) => {
    setFormOpen(false);
    setEditingRoom(null);
    setSuccessMessage(
      wasEdit
        ? `Đã cập nhật thành công thông tin phòng "${savedRoom.tenPhong}".`
        : `Đã thêm phòng họp mới "${savedRoom.tenPhong}" thành công.`
    );
    await loadRooms();
  };

  const handleRoomDeactivated = async (deactivatedRoom) => {
    setDeactivateTarget(null);
    setSuccessMessage(
      `Đã chuyển phòng "${deactivatedRoom.tenPhong}" sang trạng thái Ngừng sử dụng.`
    );
    await loadRooms();
  };

  const columns = [
    {
      key: 'maPhong',
      title: 'Mã',
      width: '68px',
      render: (row) => <span className="text-muted">#{row.maPhong}</span>,
    },
    {
      key: 'tenPhong',
      title: 'Tên phòng họp',
      render: (row) => (
        <div className="room-row-title-wrap">
          <button
            type="button"
            className="room-row-name-btn"
            onClick={() => setDetailTarget(row)}
          >
            {row.tenPhong}
          </button>
          {row.moTa && <span className="room-row-desc">{row.moTa}</span>}
        </div>
      ),
    },
    {
      key: 'viTri',
      title: 'Vị trí',
      render: (row) => (
        <span className="room-location-cell">
          <MapPin size={14} aria-hidden="true" />
          <span>{row.viTri}</span>
        </span>
      ),
    },
    {
      key: 'sucChua',
      title: 'Sức chứa',
      width: '130px',
      render: (row) => (
        <span className="room-capacity-pill">
          <Users size={13} aria-hidden="true" />
          <span>{row.sucChua} người</span>
        </span>
      ),
    },
    {
      key: 'trangThai',
      title: 'Trạng thái',
      width: '150px',
      render: (row) => <StatusBadge code={row.trangThai} />,
    },
    {
      key: 'actions',
      title: 'Thao tác',
      width: isAdmin ? '250px' : '105px',
      render: (row) => (
        <div className="table-actions">
          <Button variant="ghost" size="sm" onClick={() => setDetailTarget(row)}>
            <Eye size={14} />
            <span>Xem</span>
          </Button>

          {isAdmin && (
            <>
              <Button variant="secondary" size="sm" onClick={() => openEditModal(row)}>
                <Pencil size={14} />
                <span>Sửa</span>
              </Button>
              <Button
                variant="danger-outline"
                size="sm"
                disabled={row.trangThai === 'NGUNG_SU_DUNG'}
                title={
                  row.trangThai === 'NGUNG_SU_DUNG'
                    ? 'Phòng này đã ngừng sử dụng'
                    : 'Chuyển phòng sang trạng thái Ngừng sử dụng'
                }
                onClick={() => {
                  setSuccessMessage('');
                  setDeactivateTarget(row);
                }}
              >
                <Ban size={14} />
                <span>Ngừng dùng</span>
              </Button>
            </>
          )}
        </div>
      ),
    },
  ];

  const emptyMessage = hasActiveFilter
    ? 'Không tìm thấy phòng họp nào phù hợp với điều kiện lọc.'
    : 'Chưa có phòng họp nào trong hệ thống.';

  return (
    <div>
      <PageHeader
        title={isAdmin ? 'Quản lý phòng họp' : 'Danh sách phòng họp'}
        subtitle={
          isAdmin
            ? 'Xem thông tin, thêm mới, chỉnh sửa hoặc ngừng sử dụng phòng họp trong hệ thống.'
            : 'Tra cứu thông tin vị trí, sức chứa, tiện ích và trạng thái vận hành của các phòng họp.'
        }
        actions={
          isAdmin && (
            <Button
              variant="primary"
              onClick={openCreateModal}
              disabled={loading && rooms.length === 0}
            >
              <Plus size={16} />
              <span>Thêm phòng họp</span>
            </Button>
          )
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

      {/* The thong ke nhanh */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon blue">
            <Building2 size={22} />
          </div>
          <div>
            <div className="stat-label">Tổng số phòng</div>
            <div className="stat-value">{loading ? '—' : stats.total}</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon green">
            <CheckCircle2 size={22} />
          </div>
          <div>
            <div className="stat-label">Đang hoạt động</div>
            <div className="stat-value">{loading ? '—' : stats.active}</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon amber">
            <Wrench size={22} />
          </div>
          <div>
            <div className="stat-label">Đang bảo trì</div>
            <div className="stat-value">{loading ? '—' : stats.maintenance}</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon slate">
            <Ban size={22} />
          </div>
          <div>
            <div className="stat-label">Ngừng sử dụng</div>
            <div className="stat-value">{loading ? '—' : stats.inactive}</div>
          </div>
        </div>
      </div>

      {/* Card danh sach phong hop */}
      <div className="card">
        <div className="users-toolbar">
          <div className="users-filters">
            <div className="users-search-wrap">
              <span className="users-search-icon" aria-hidden="true">
                <Search size={16} />
              </span>
              <input
                type="text"
                className="form-input users-search-input"
                placeholder="Tìm theo tên phòng, vị trí hoặc tiện ích..."
                value={searchKeyword}
                onChange={(e) => setSearchKeyword(e.target.value)}
                aria-label="Tìm theo tên phòng, vị trí hoặc tiện ích"
              />
              {searchKeyword && (
                <button
                  type="button"
                  className="users-search-clear"
                  onClick={() => setSearchKeyword('')}
                  aria-label="Xóa từ khóa tìm kiếm"
                >
                  <X size={15} />
                </button>
              )}
            </div>

            <select
              className="form-select users-filter-select"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              aria-label="Lọc theo trạng thái phòng"
            >
              <option value="">Tất cả trạng thái</option>
              <option value="HOAT_DONG">Hoạt động</option>
              <option value="BAO_TRI">Bảo trì</option>
              <option value="NGUNG_SU_DUNG">Ngừng sử dụng</option>
            </select>

            <select
              className="form-select users-filter-select"
              value={minCapacityFilter}
              onChange={(e) => setMinCapacityFilter(e.target.value)}
              aria-label="Lọc theo sức chứa tối thiểu"
            >
              <option value="">Mọi sức chứa</option>
              <option value="6">Từ 6 người trở lên</option>
              <option value="10">Từ 10 người trở lên</option>
              <option value="15">Từ 15 người trở lên</option>
              <option value="20">Từ 20 người trở lên</option>
            </select>

            {hasActiveFilter && (
              <Button variant="ghost" size="sm" onClick={clearFilters}>
                Xóa bộ lọc
              </Button>
            )}
          </div>

          <div className="users-toolbar-meta">
            <span>
              Hiển thị <strong>{filteredRooms.length}</strong> / {rooms.length} phòng
            </span>
          </div>
        </div>

        {fetchError ? (
          <div className="users-error-box">
            <Alert type="error" code={fetchError.ma} message={fetchError.thongBao} />
            <div className="users-error-actions">
              <Button variant="secondary" size="sm" onClick={loadRooms}>
                <RefreshCw size={14} />
                <span>Thử lại</span>
              </Button>
            </div>
          </div>
        ) : (
          <DataTable
            columns={columns}
            rows={filteredRooms}
            rowKey="maPhong"
            loading={loading}
            emptyMessage={emptyMessage}
          />
        )}
      </div>

      {/* Modal xem chi tiet phong (moi vai tro) */}
      <RoomDetailModal
        open={Boolean(detailTarget)}
        roomId={detailTarget?.maPhong}
        initialRoom={detailTarget}
        isAdmin={isAdmin}
        onClose={() => setDetailTarget(null)}
        onEdit={openEditModal}
      />

      {/* Modal them / sua phong (chi ADMIN) */}
      {isAdmin && (
        <RoomFormModal
          open={formOpen}
          editingRoom={editingRoom}
          onClose={() => {
            setFormOpen(false);
            setEditingRoom(null);
          }}
          onSaved={handleRoomSaved}
        />
      )}

      {/* Modal xac nhan ngung su dung (chi ADMIN) */}
      {isAdmin && (
        <DeactivateRoomModal
          open={Boolean(deactivateTarget)}
          targetRoom={deactivateTarget}
          onClose={() => setDeactivateTarget(null)}
          onDeactivated={handleRoomDeactivated}
        />
      )}
    </div>
  );
}
