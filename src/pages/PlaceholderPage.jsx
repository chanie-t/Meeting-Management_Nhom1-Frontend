import { Link } from 'react-router-dom';
import PageHeader from '../components/common/PageHeader';
import Alert from '../components/common/Alert';

export default function PlaceholderPage({ title, stt, owner, apiList }) {
  return (
    <div>
      <PageHeader
        title={title}
        subtitle={`Chức năng ${stt} – Phụ trách giao diện: ${owner}`}
        actions={
          <Link to="/" className="btn btn-secondary">
            Về trang chủ
          </Link>
        }
      />

      <div className="card">
        <div className="card-body">
          <Alert
            type="info"
            title="Trang đang chờ triển khai theo Đợt trong Kế hoạch code"
            message={`Chức năng này sẽ được phát triển trên nhánh riêng và tự động sử dụng lại khung giao diện chung này.${
              apiList ? ` API dự kiến: ${apiList}.` : ''
            }`}
          />
        </div>
      </div>
    </div>
  );
}
