import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { CalendarDays, ChevronDown, KeyRound, LogOut, Menu } from 'lucide-react';
import { useAuth } from '../../utils/authContext';
import { ROLES } from '../../utils/constants';
import Button from '../common/Button';
import StatusBadge from '../common/StatusBadge';

function getInitials(name) {
  if (!name) return '?';
  const parts = name.trim().split(/\s+/);
  return parts[parts.length - 1].charAt(0).toUpperCase();
}

export default function Header({ onToggleSidebar }) {
  const { user, isMockMode, switchMockRole, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [loggingOut, setLoggingOut] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const userMenuRef = useRef(null);

  // Dong menu nguoi dung khi chuyen trang
  useEffect(() => {
    setUserMenuOpen(false);
  }, [location.pathname]);

  // Dong menu khi bam ra ngoai hoac nhan Esc
  useEffect(() => {
    if (!userMenuOpen) return undefined;

    const handleMouseDown = (e) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target)) {
        setUserMenuOpen(false);
      }
    };

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setUserMenuOpen(false);
    };

    document.addEventListener('mousedown', handleMouseDown);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleMouseDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [userMenuOpen]);

  const handleLogout = async () => {
    if (loggingOut) return;
    setUserMenuOpen(false);
    setLoggingOut(true);
    try {
      await logout();
      navigate('/dang-nhap', { replace: true });
    } finally {
      setLoggingOut(false);
    }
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
            <span className="brand-name">Quản Lý Lịch Họp</span>
            <span className="brand-sub">Nhóm 1 • CodeGym</span>
          </div>
        </Link>
      </div>

      <div className="header-right">
        {isMockMode && user && (
          <div className="mock-role-switcher" title="Chế độ dữ liệu giả để thử menu theo vai trò">
            <span>Vai trò thử:</span>
            <select
              className="mock-role-select"
              value={user.vaiTro}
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
            <div className="user-menu-wrap" ref={userMenuRef}>
              <button
                type="button"
                className={`user-chip user-chip-btn ${userMenuOpen ? 'is-open' : ''}`}
                onClick={() => setUserMenuOpen((prev) => !prev)}
                aria-haspopup="menu"
                aria-expanded={userMenuOpen}
                title="Tài khoản cá nhân"
              >
                <div className="user-avatar" aria-hidden="true">
                  {getInitials(user.hoTen)}
                </div>
                <div className="user-meta">
                  <span className="user-name" title={user.email}>
                    {user.hoTen}
                  </span>
                  <span className="user-role-badge">
                    <StatusBadge code={user.vaiTro} />
                  </span>
                </div>
                <ChevronDown
                  size={15}
                  className={`user-chip-chevron ${userMenuOpen ? 'is-open' : ''}`}
                  aria-hidden="true"
                />
              </button>

              {userMenuOpen && (
                <div className="user-menu-dropdown" role="menu">
                  <div className="user-menu-header">
                    <span className="user-menu-name">{user.hoTen}</span>
                    <span className="user-menu-email">{user.email}</span>
                  </div>
                  <Link
                    to="/doi-mat-khau"
                    role="menuitem"
                    className="user-menu-item"
                    onClick={() => setUserMenuOpen(false)}
                  >
                    <KeyRound size={15} aria-hidden="true" />
                    <span>Đổi mật khẩu</span>
                  </Link>
                </div>
              )}
            </div>

            <Button
              variant="ghost"
              size="sm"
              loading={loggingOut}
              loadingText="Đang thoát..."
              onClick={handleLogout}
              title="Đăng xuất"
            >
              <LogOut size={16} />
              <span className="header-action-label">Đăng xuất</span>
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
