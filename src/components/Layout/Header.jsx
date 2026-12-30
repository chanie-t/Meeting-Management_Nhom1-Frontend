import { Link, useNavigate } from 'react-router-dom';
import { CalendarDays, LogOut, Menu } from 'lucide-react';
import { useAuth } from '../../utils/authContext';
import { ROLE_LABELS, ROLES } from '../../utils/constants';
import Button from '../common/Button';

function getInitials(name) {
  if (!name) return '?';
  const parts = name.trim().split(/\s+/);
  return parts[parts.length - 1].charAt(0).toUpperCase();
}

export default function Header({ onToggleSidebar }) {
  const { user, isMockMode, switchMockRole, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/dang-nhap');
  };

  return (
    <header className="app-header">
      <div className="header-left">
        <button
          type="button"
          className="menu-toggle-btn"
          onClick={onToggleSidebar}
          aria-label="Mở menu điều hướng"
        >
          <Menu size={20} />
        </button>

        <Link to="/" className="brand-link">
          <div className="brand-icon" aria-hidden="true">
            <CalendarDays size={20} />
          </div>
          <div className="brand-text">
            <span className="brand-name">Quản lý lịch họp</span>
            <span className="brand-sub">Nhóm 1 • CodeGym</span>
          </div>
        </Link>
      </div>

      <div className="header-right">
        {isMockMode && (
          <div className="mock-role-switcher" title="Chế độ dữ liệu giả để thử menu theo vai trò">
            <span>Vai trò thử:</span>
            <select
              className="mock-role-select"
              value={user?.vaiTro || ROLES.NGUOI_THAM_DU}
              onChange={(e) => switchMockRole(e.target.value)}
              aria-label="Chọn vai trò giả lập"
            >
              <option value={ROLES.ADMIN}>ADMIN</option>
              <option value={ROLES.NGUOI_DAT_LICH}>NGUOI_DAT_LICH</option>
              <option value={ROLES.NGUOI_THAM_DU}>NGUOI_THAM_DU</option>
            </select>
          </div>
        )}

        {user ? (
          <>
            <div className="user-chip">
              <div className="user-avatar" aria-hidden="true">
                {getInitials(user.hoTen)}
              </div>
              <div className="user-meta">
                <span className="user-name">{user.hoTen}</span>
                <span className="user-role">{ROLE_LABELS[user.vaiTro] || user.vaiTro}</span>
              </div>
            </div>

            <Button variant="ghost" size="sm" onClick={handleLogout} title="Đăng xuất">
              <LogOut size={16} />
              <span>Đăng xuất</span>
            </Button>
          </>
        ) : (
          <Link to="/dang-nhap" className="btn btn-primary btn-sm">
            Đăng nhập
          </Link>
        )}
      </div>
    </header>
  );
}
