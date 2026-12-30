import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Home, ShieldAlert } from 'lucide-react';
import { useAuth } from '../utils/authContext';
import StatusBadge from '../components/common/StatusBadge';
import Button from '../components/common/Button';

/**
 * Trang bao khong co quyen (403 Forbidden).
 * Hien thi khi nguoi dung da dang nhap nhung vai tro khong du de vao chuc nang.
 */
export default function ForbiddenPage({ requiredRole }) {
  const { user } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="forbidden-wrap">
      <div className="forbidden-card">
        <div className="forbidden-icon" aria-hidden="true">
          <ShieldAlert size={28} />
        </div>

        <span className="forbidden-code">Lỗi 403 • Không có quyền truy cập</span>
        <h1 className="forbidden-title">Bạn không có quyền truy cập trang này</h1>
        <p className="forbidden-desc">
          Tài khoản hiện tại của bạn không đủ phân quyền để sử dụng chức năng này. Vui lòng quay
          về trang chủ hoặc liên hệ quản trị viên nếu bạn cần được cấp quyền.
        </p>

        {user && (
          <div className="forbidden-role-box">
            <span>Vai trò hiện tại:</span>
            <StatusBadge code={user.vaiTro} />
            {requiredRole && (
              <>
                <span>• Yêu cầu từ:</span>
                <StatusBadge code={requiredRole} />
              </>
            )}
          </div>
        )}

        <div className="forbidden-actions">
          <Button variant="secondary" onClick={() => navigate(-1)}>
            <ArrowLeft size={16} />
            <span>Quay lại</span>
          </Button>
          <Link to="/" className="btn btn-primary">
            <Home size={16} />
            <span>Quay về trang chủ</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
