import { Link } from 'react-router-dom';
import PageHeader from '../components/common/PageHeader';

export default function NotFoundPage() {
  return (
    <div>
      <PageHeader
        title="404 – Không tìm thấy trang"
        subtitle="Đường dẫn bạn truy cập không tồn tại hoặc đã bị thay đổi."
      />
      <div className="card">
        <div className="card-body">
          <p className="text-muted mb-4">
            Vui lòng kiểm tra lại đường dẫn hoặc quay về trang chủ để tiếp tục làm việc.
          </p>
          <Link to="/" className="btn btn-primary">
            Quay về trang chủ
          </Link>
        </div>
      </div>
    </div>
  );
}
