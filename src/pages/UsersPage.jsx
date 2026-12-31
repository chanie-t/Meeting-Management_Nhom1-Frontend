import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  KeyRound,
  MoreVertical,
  RefreshCw,
  Search,
  ShieldCheck,
  UserCheck,
  UserPlus,
  Users,
  UserX,
  X,
} from 'lucide-react';
import PageHeader from '../components/common/PageHeader';
import DataTable from '../components/common/DataTable';
import StatusBadge from '../components/common/StatusBadge';
import Alert from '../components/common/Alert';
import Button from '../components/common/Button';
import CreateUserModal from '../components/users/CreateUserModal';
import ChangeRoleModal from '../components/users/ChangeRoleModal';
import ResetPasswordModal from '../components/users/ResetPasswordModal';
import { getDepartments, getRoles, getUsers } from '../services/userService';
import { useAuth } from '../utils/authContext';
import { ROLE_LABELS } from '../utils/constants';

function getInitials(name) {
  if (!name) return '?';
  const parts = name.trim().split(/\s+/);
  return parts[parts.length - 1].charAt(0).toUpperCase();
}

/**
 * Trang Quan ly nguoi dung (/nguoi-dung) - STT 6 (UC29, UC30, UC31)
 * Chi danh cho tai khoan vai tro ADMIN.
 */
export default function UsersPage() {
  const { user: currentUser, refreshUser } = useAuth();

  const [users, setUsers] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState(null);
  const [successMessage, setSuccessMessage] = useState('');

  // Bo loc
  const [searchKeyword, setSearchKeyword] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('');

  // Modal & menu thao tac 3 cham
  const [createOpen, setCreateOpen] = useState(false);
  const [roleTarget, setRoleTarget] = useState(null);
  const [resetTarget, setResetTarget] = useState(null);
  const [actionMenu, setActionMenu] = useState(null); // { user, top, left }
  const actionMenuRef = useRef(null);

  // Dong menu 3 cham khi bam ra ngoai, nhan Esc hoac cuon trang
  useEffect(() => {
    if (!actionMenu) return undefined;

    const handleMouseDown = (e) => {
      if (actionMenuRef.current?.contains(e.target)) return;
      if (e.target.closest?.('[data-user-menu-trigger="true"]')) return;
      setActionMenu(null);
    };

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setActionMenu(null);
    };

    const handleViewportChange = () => setActionMenu(null);

    document.addEventListener('mousedown', handleMouseDown);
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('scroll', handleViewportChange, true);
    window.addEventListener('resize', handleViewportChange);

    return () => {
      document.removeEventListener('mousedown', handleMouseDown);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('scroll', handleViewportChange, true);
      window.removeEventListener('resize', handleViewportChange);
    };
  }, [actionMenu]);

  const handleToggleActionMenu = (row, event) => {
    event.stopPropagation();
    if (actionMenu?.user?.maNguoiDung === row.maNguoiDung) {
      setActionMenu(null);
      return;
    }

    const rect = event.currentTarget.getBoundingClientRect();
    const menuWidth = 192;
    const menuHeight = 52;
    const openUpward = rect.bottom + menuHeight + 12 > window.innerHeight;
    const top = openUpward ? Math.max(8, rect.top - menuHeight - 6) : rect.bottom + 6;
    const left = Math.max(8, Math.min(rect.right - menuWidth, window.innerWidth - menuWidth - 8));

    setActionMenu({ user: row, top, left });
  };

  const loadData = useCallback(async () => {
    setLoading(true);
    setFetchError(null);
    try {
      const [userList, deptList, roleList] = await Promise.all([
        getUsers(),
        getDepartments(),
        getRoles(),
      ]);
      setUsers(Array.isArray(userList) ? userList : []);
      setDepartments(Array.isArray(deptList) ? deptList : []);
      setRoles(Array.isArray(roleList) ? roleList : []);
    } catch (err) {
      setFetchError({
        status: err?.status,
        ma: err?.ma,
        thongBao: err?.thongBao || 'Không thể tải danh sách người dùng. Vui lòng thử lại.',
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const refreshUsersOnly = useCallback(async () => {
    try {
      const userList = await getUsers();
      setUsers(Array.isArray(userList) ? userList : []);
    } catch (err) {
      setFetchError({
        status: err?.status,
        ma: err?.ma,
        thongBao: err?.thongBao || 'Không thể làm mới danh sách người dùng.',
      });
    }
  }, []);

  // Thong ke nhanh
  const stats = useMemo(() => {
    const total = users.length;
    const active = users.filter((u) => u.trangThai === 1).length;
    const locked = users.filter((u) => u.trangThai === 0).length;
    return { total, active, locked };
  }, [users]);

  // Danh sach sau khi tim kiem & loc
  const filteredUsers = useMemo(() => {
    const keyword = searchKeyword.trim().toLowerCase();
    return users.filter((u) => {
      if (keyword) {
        const matchName = (u.hoTen || '').toLowerCase().includes(keyword);
        const matchEmail = (u.email || '').toLowerCase().includes(keyword);
        if (!matchName && !matchEmail) return false;
      }
      if (roleFilter && String(u.maVaiTro) !== roleFilter) {
        return false;
      }
      if (departmentFilter && (u.tenPhongBan || '') !== departmentFilter) {
        return false;
      }
      return true;
    });
  }, [users, searchKeyword, roleFilter, departmentFilter]);

  const hasActiveFilter = Boolean(searchKeyword.trim() || roleFilter || departmentFilter);

  const clearFilters = () => {
    setSearchKeyword('');
    setRoleFilter('');
    setDepartmentFilter('');
  };

  const handleUserCreated = async (createdUser) => {
    setCreateOpen(false);
    setSuccessMessage(
      `Đã tạo tài khoản thành công cho ${createdUser.hoTen} (${createdUser.email}).`
    );
    await refreshUsersOnly();
  };

  const handleRoleUpdated = async (updatedUser, selectedRoleObj) => {
    const targetId = roleTarget?.maNguoiDung;
    const targetName = updatedUser?.hoTen || roleTarget?.hoTen || 'người dùng';
    const nextRoleCode = updatedUser?.tenVaiTro || selectedRoleObj?.tenVaiTro;
    const nextRoleLabel = ROLE_LABELS[nextRoleCode] || nextRoleCode || 'mới';

    setRoleTarget(null);
    setSuccessMessage(`Đã cập nhật vai trò của ${targetName} thành "${nextRoleLabel}".`);

    // Neu Admin doi vai tro cua chinh minh -> dong bo lai session hien tai
    if (targetId && targetId === currentUser?.maNguoiDung) {
      await refreshUser();
      return;
    }

    await refreshUsersOnly();
  };

  const handlePasswordReset = (targetUser) => {
    setResetTarget(null);
    setSuccessMessage(
      `Đã đặt lại mật khẩu thành công cho ${targetUser.hoTen} (${targetUser.email}). Từ lần đăng nhập tới, tài khoản này sẽ dùng mật khẩu mới.`
    );
  };

  const columns = [
    {
      key: 'hoTen',
      title: 'Họ tên',
      render: (row) => (
        <div className="user-row-person">
          <div
            className={`user-row-avatar ${row.trangThai === 0 ? 'is-locked' : ''}`}
            aria-hidden="true"
          >
            {getInitials(row.hoTen)}
          </div>
          <div className="user-row-name-wrap">
            <span className="user-row-name">{row.hoTen}</span>
            {row.maNguoiDung === currentUser?.maNguoiDung && (
              <span className="user-self-tag">Bạn</span>
            )}
          </div>
        </div>
      ),
    },
    {
      key: 'email',
      title: 'Email',
      render: (row) => <span className="text-muted">{row.email}</span>,
    },
    {
      key: 'soDienThoai',
      title: 'Số điện thoại',
      render: (row) =>
        row.soDienThoai ? (
          <span className="user-phone">{row.soDienThoai}</span>
        ) : (
          <span className="text-muted">—</span>
        ),
    },
    {
      key: 'tenPhongBan',
      title: 'Phòng ban',
      render: (row) => row.tenPhongBan || <span className="text-muted">—</span>,
    },
    {
      key: 'tenVaiTro',
      title: 'Vai trò',
      render: (row) => <StatusBadge code={row.tenVaiTro} />,
    },
    {
      key: 'trangThai',
      title: 'Trạng thái',
      render: (row) => (
        <StatusBadge
          code={row.trangThai}
          customLabel={row.trangThai === 1 ? 'Hoạt động' : 'Bị khóa'}
        />
      ),
    },
    {
      key: 'actions',
      title: 'Thao tác',
      width: '170px',
      render: (row) => {
        const isMenuOpen = actionMenu?.user?.maNguoiDung === row.maNguoiDung;
        return (
          <div className="table-actions users-row-actions">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                setActionMenu(null);
                setSuccessMessage('');
                setRoleTarget(row);
              }}
            >
              <ShieldCheck size={14} />
              <span>Đổi vai trò</span>
            </Button>
            <button
              type="button"
              data-user-menu-trigger="true"
              className={`btn btn-secondary btn-sm user-more-btn ${isMenuOpen ? 'is-open' : ''}`}
              onClick={(e) => handleToggleActionMenu(row, e)}
              aria-label={`Thao tác khác cho ${row.hoTen}`}
              aria-haspopup="menu"
              aria-expanded={isMenuOpen}
              title="Thao tác khác"
            >
              <MoreVertical size={15} />
            </button>
          </div>
        );
      },
    },
  ];

  const emptyMessage = hasActiveFilter
    ? 'Không tìm thấy tài khoản nào phù hợp với bộ lọc hiện tại.'
    : 'Chưa có tài khoản người dùng nào trong hệ thống.';

  return (
    <div>
      <PageHeader
        title="Quản lý người dùng"
        subtitle="Xem danh sách tài khoản, tạo tài khoản nội bộ và phân quyền vai trò trong hệ thống."
        actions={
          <Button
            variant="primary"
            onClick={() => {
              setSuccessMessage('');
              setCreateOpen(true);
            }}
            disabled={loading && users.length === 0}
          >
            <UserPlus size={16} />
            <span>Tạo tài khoản</span>
          </Button>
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

      {/* The dem nhanh */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon blue">
            <Users size={22} />
          </div>
          <div>
            <div className="stat-label">Tổng số tài khoản</div>
            <div className="stat-value">{loading ? '—' : stats.total}</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon green">
            <UserCheck size={22} />
          </div>
          <div>
            <div className="stat-label">Đang hoạt động</div>
            <div className="stat-value">{loading ? '—' : stats.active}</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon red">
            <UserX size={22} />
          </div>
          <div>
            <div className="stat-label">Bị khóa</div>
            <div className="stat-value">{loading ? '—' : stats.locked}</div>
          </div>
        </div>
      </div>

      {/* Card danh sach nguoi dung */}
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
                placeholder="Tìm theo họ tên hoặc email..."
                value={searchKeyword}
                onChange={(e) => setSearchKeyword(e.target.value)}
                aria-label="Tìm theo họ tên hoặc email"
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
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              aria-label="Lọc theo vai trò"
            >
              <option value="">Tất cả vai trò</option>
              {roles.map((role) => (
                <option key={role.maVaiTro} value={String(role.maVaiTro)}>
                  {ROLE_LABELS[role.tenVaiTro] || role.tenVaiTro}
                </option>
              ))}
            </select>

            <select
              className="form-select users-filter-select"
              value={departmentFilter}
              onChange={(e) => setDepartmentFilter(e.target.value)}
              aria-label="Lọc theo phòng ban"
            >
              <option value="">Tất cả phòng ban</option>
              {departments.map((dept) => (
                <option key={dept.maPhongBan} value={dept.tenPhongBan}>
                  {dept.tenPhongBan}
                </option>
              ))}
            </select>

            {hasActiveFilter && (
              <Button variant="ghost" size="sm" onClick={clearFilters}>
                Xóa bộ lọc
              </Button>
            )}
          </div>

          <div className="users-toolbar-meta">
            <span>
              Hiển thị <strong>{filteredUsers.length}</strong> / {users.length} tài khoản
            </span>
          </div>
        </div>

        {fetchError ? (
          <div className="users-error-box">
            <Alert type="error" code={fetchError.ma} message={fetchError.thongBao} />
            <div className="users-error-actions">
              <Button variant="secondary" size="sm" onClick={loadData}>
                <RefreshCw size={14} />
                <span>Thử lại</span>
              </Button>
            </div>
          </div>
        ) : (
          <DataTable
            columns={columns}
            rows={filteredUsers}
            rowKey="maNguoiDung"
            loading={loading}
            emptyMessage={emptyMessage}
          />
        )}
      </div>

      <CreateUserModal
        open={createOpen}
        departments={departments}
        roles={roles}
        onClose={() => setCreateOpen(false)}
        onCreated={handleUserCreated}
      />

      <ChangeRoleModal
        open={Boolean(roleTarget)}
        targetUser={roleTarget}
        currentUserId={currentUser?.maNguoiDung}
        roles={roles}
        onClose={() => setRoleTarget(null)}
        onUpdated={handleRoleUpdated}
      />

      <ResetPasswordModal
        open={Boolean(resetTarget)}
        targetUser={resetTarget}
        onClose={() => setResetTarget(null)}
        onResetSuccess={handlePasswordReset}
      />

      {actionMenu &&
        createPortal(
          <div
            ref={actionMenuRef}
            className="user-action-dropdown"
            role="menu"
            style={{ top: actionMenu.top, left: actionMenu.left }}
          >
            <button
              type="button"
              role="menuitem"
              className="user-action-dropdown-item"
              onClick={() => {
                const target = actionMenu.user;
                setActionMenu(null);
                setSuccessMessage('');
                setResetTarget(target);
              }}
            >
              <KeyRound size={15} aria-hidden="true" />
              <span>Đặt lại mật khẩu</span>
            </button>
          </div>,
          document.body
        )}
    </div>
  );
}
