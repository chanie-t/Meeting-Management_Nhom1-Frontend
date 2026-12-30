import { NavLink } from 'react-router-dom';
import {
  Building2,
  CalendarCheck,
  CalendarPlus,
  QrCode,
  Search,
  Users,
} from 'lucide-react';
import { useAuth } from '../../utils/authContext';
import { hasMinRole, ROLES } from '../../utils/constants';

const MENU_GROUPS = [
  {
    title: 'Lịch họp',
    items: [
      { to: '/', label: 'Cuộc họp của tôi', icon: CalendarCheck, minRole: ROLES.NGUOI_THAM_DU, end: true },
      { to: '/cuoc-hop/tao', label: 'Tạo lịch họp', icon: CalendarPlus, minRole: ROLES.NGUOI_DAT_LICH },
      { to: '/diem-danh', label: 'Điểm danh QR', icon: QrCode, minRole: ROLES.NGUOI_THAM_DU },
    ],
  },
  {
    title: 'Phòng họp',
    items: [
      { to: '/phong-hop', label: 'Danh sách phòng họp', icon: Building2, minRole: ROLES.NGUOI_THAM_DU },
      { to: '/phong-trong', label: 'Xem phòng trống', icon: Search, minRole: ROLES.NGUOI_DAT_LICH },
    ],
  },
  {
    title: 'Quản trị hệ thống',
    items: [
      { to: '/nguoi-dung', label: 'Quản lý người dùng', icon: Users, minRole: ROLES.ADMIN },
    ],
  },
];

export default function Sidebar({ open, onClose }) {
  const { user } = useAuth();
  const currentRole = user?.vaiTro || ROLES.NGUOI_THAM_DU;

  return (
    <>
      <div
        className={`sidebar-overlay ${open ? 'open' : ''}`}
        onClick={onClose}
        aria-hidden="true"
      />
      <aside className={`app-sidebar ${open ? 'open' : ''}`} aria-label="Menu chính">
        {MENU_GROUPS.map((group) => {
          const visibleItems = group.items.filter((item) => hasMinRole(currentRole, item.minRole));
          if (visibleItems.length === 0) return null;

          return (
            <div key={group.title}>
              <div className="sidebar-group-title">{group.title}</div>
              <nav className="sidebar-nav">
                {visibleItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      end={item.end}
                      onClick={onClose}
                      className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
                    >
                      <Icon size={18} aria-hidden="true" />
                      <span>{item.label}</span>
                    </NavLink>
                  );
                })}
              </nav>
            </div>
          );
        })}
      </aside>
    </>
  );
}
