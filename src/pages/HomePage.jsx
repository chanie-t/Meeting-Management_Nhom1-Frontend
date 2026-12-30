import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Building2, CalendarCheck, CheckCircle2, Plus, Search, ShieldAlert } from 'lucide-react';
import PageHeader from '../components/common/PageHeader';
import DataTable from '../components/common/DataTable';
import StatusBadge from '../components/common/StatusBadge';
import Alert from '../components/common/Alert';
import Button from '../components/common/Button';
import Modal from '../components/common/Modal';
import { useAuth } from '../utils/authContext';
import { hasMinRole, ROLE_LABELS, ROLES } from '../utils/constants';
import { formatDisplayDateTime } from '../utils/dateTime';

const SAMPLE_MEETINGS = [
  {
    maCuocHop: 101,
    tieuDe: 'Họp giao ban đầu tuần Nhóm 1',
    thoiGianBatDau: '2027-01-05T09:00:00',
    thoiGianKetThuc: '2027-01-05T10:30:00',
    tenPhong: 'Phòng họp A301',
    trangThai: 'DA_LEN_LICH',
  },
  {
    maCuocHop: 102,
    tieuDe: 'Review thiết kế API Frontend & Backend',
    thoiGianBatDau: '2027-01-05T14:00:00',
    thoiGianKetThuc: '2027-01-05T15:30:00',
    tenPhong: 'Phòng họp B202',
    trangThai: 'DANG_DIEN_RA',
  },
  {
    maCuocHop: 103,
    tieuDe: 'Tổng kết Sprint 2 – Thiết kế UML',
    thoiGianBatDau: '2027-01-04T16:00:00',
    thoiGianKetThuc: '2027-01-04T17:00:00',
    tenPhong: 'Phòng họp A101',
    trangThai: 'HOAN_THANH',
  },
  {
    maCuocHop: 104,
    tieuDe: 'Họp đột xuất kế hoạch thiết bị',
    thoiGianBatDau: '2027-01-06T10:00:00',
    thoiGianKetThuc: '2027-01-06T11:00:00',
    tenPhong: null,
    trangThai: 'DA_HUY',
  },
];

export default function HomePage() {
  const { user, isMockMode } = useAuth();
  const [modalOpen, setModalOpen] = useState(false);
  const [sampleName, setSampleName] = useState('');
  const [formError, setFormError] = useState('');
  const [formSuccess, setFormSuccess] = useState('');

  const canBook = hasMinRole(user?.vaiTro, ROLES.NGUOI_DAT_LICH);

  const columns = [
    { key: 'maCuocHop', title: 'Mã', width: '70px' },
    {
      key: 'tieuDe',
      title: 'Tiêu đề cuộc họp',
      render: (row) => <strong>{row.tieuDe}</strong>,
    },
    {
      key: 'thoiGianBatDau',
      title: 'Bắt đầu',
      render: (row) => formatDisplayDateTime(row.thoiGianBatDau),
    },
    {
      key: 'thoiGianKetThuc',
      title: 'Kết thúc',
      render: (row) => formatDisplayDateTime(row.thoiGianKetThuc),
    },
    {
      key: 'tenPhong',
      title: 'Phòng họp',
      render: (row) => row.tenPhong || <span className="text-muted">Chưa đặt phòng</span>,
    },
    {
      key: 'trangThai',
      title: 'Trạng thái',
      render: (row) => <StatusBadge code={row.trangThai} />,
    },
  ];

  const handleSampleSubmit = (e) => {
    e.preventDefault();
    if (!sampleName.trim()) {
      setFormError('Vui lòng nhập tiêu đề mẫu để kiểm tra hiển thị form.');
      setFormSuccess('');
      return;
    }
    setFormError('');
    setFormSuccess(`Đã kiểm tra thành công biểu mẫu dùng chung với nội dung: "${sampleName.trim()}"`);
  };

  return (
    <div>
      <PageHeader
        title="Trang chủ – Quản lý lịch họp"
        subtitle={
          user
            ? `Xin chào ${user.hoTen} (${ROLE_LABELS[user.vaiTro] || user.vaiTro}). Khung giao diện chung đã sẵn sàng cho các trang chức năng.`
            : 'Khung giao diện chung của hệ thống Quản lý lịch họp.'
        }
        actions={
          <>
            {canBook && (
              <Link to="/phong-trong" className="btn btn-secondary">
                <Search size={16} />
                <span>Xem phòng trống</span>
              </Link>
            )}
            {canBook && (
              <Link to="/cuoc-hop/tao" className="btn btn-primary">
                <Plus size={16} />
                <span>Tạo lịch họp</span>
              </Link>
            )}
          </>
        }
      />

      {isMockMode && (
        <div className="mb-4">
          <Alert
            type="info"
            title="Đang chạy chế độ dữ liệu giả (STT 3 – Giao diện chung)"
            message="Bạn có thể đổi vai trò ở góc trên bên phải (ADMIN / NGUOI_DAT_LICH / NGUOI_THAM_DU) để kiểm tra menu và nút tự động ẩn/hiện theo quyền."
          />
        </div>
      )}

      {/* The thong ke nhanh */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon blue">
            <CalendarCheck size={22} />
          </div>
          <div>
            <div className="stat-label">Cuộc họp mẫu</div>
            <div className="stat-value">{SAMPLE_MEETINGS.length}</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon green">
            <Building2 size={22} />
          </div>
          <div>
            <div className="stat-label">Phòng hoạt động</div>
            <div className="stat-value">10</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon amber">
            <ShieldAlert size={22} />
          </div>
          <div>
            <div className="stat-label">Vai trò hiện tại</div>
            <div className="stat-value" style={{ fontSize: '1rem' }}>
              {ROLE_LABELS[user?.vaiTro] || 'Chưa đăng nhập'}
            </div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon slate">
            <CheckCircle2 size={22} />
          </div>
          <div>
            <div className="stat-label">Cổng Frontend / API</div>
            <div className="stat-value" style={{ fontSize: '1rem' }}>
              5173 → 8080
            </div>
          </div>
        </div>
      </div>

      {/* Bang du lieu dung chung */}
      <div className="card">
        <div className="card-header">
          <h2 className="card-title">Lịch họp gần đây (Kiểm thử CSS bảng &amp; nhãn trạng thái)</h2>
          <Button variant="secondary" size="sm" onClick={() => setModalOpen(true)}>
            Mở hộp thoại mẫu
          </Button>
        </div>
        <DataTable columns={columns} rows={SAMPLE_MEETINGS} rowKey="maCuocHop" />
      </div>

      {/* Mau form + thong bao loi dung chung */}
      <div className="card">
        <div className="card-header">
          <h2 className="card-title">Kiểm thử Form, Nút &amp; Hộp thông báo lỗi chuẩn API</h2>
        </div>
        <div className="card-body">
          <Alert
            type="error"
            code="DP10"
            message="Phòng họp đã được đặt trong khung giờ này. Vui lòng chọn phòng hoặc khung giờ khác"
          />
          <Alert
            type="warning"
            title="Cảnh báo hạn chế đặt phòng"
            message="Phòng họp Ban Giám đốc đang nằm trong danh sách hạn chế của bạn."
          />
          {formSuccess && <Alert type="success" message={formSuccess} />}

          <form onSubmit={handleSampleSubmit} className="mt-4">
            <div className="form-grid">
              <div className="form-group">
                <label className="form-label" htmlFor="sample-title">
                  Tiêu đề thử nghiệm <span className="form-required">*</span>
                </label>
                <input
                  id="sample-title"
                  type="text"
                  className={`form-input ${formError ? 'is-invalid' : ''}`}
                  placeholder="Nhập tiêu đề hoặc để trống để xem báo lỗi..."
                  value={sampleName}
                  onChange={(e) => setSampleName(e.target.value)}
                />
                {formError ? (
                  <span className="form-error">{formError}</span>
                ) : (
                  <span className="form-hint">Định dạng ngày giờ gửi API: YYYY-MM-DDTHH:mm:ss (giờ VN)</span>
                )}
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="sample-status">
                  Trạng thái mẫu (CSS select)
                </label>
                <select id="sample-status" className="form-select" defaultValue="HOAT_DONG">
                  <option value="HOAT_DONG">Hoạt động (HOAT_DONG)</option>
                  <option value="BAO_TRI">Bảo trì (BAO_TRI)</option>
                  <option value="NGUNG_SU_DUNG">Ngừng sử dụng (NGUNG_SU_DUNG)</option>
                </select>
              </div>
            </div>

            <div className="form-actions">
              <Button
                variant="secondary"
                onClick={() => {
                  setSampleName('');
                  setFormError('');
                  setFormSuccess('');
                }}
              >
                Làm mới
              </Button>
              <Button variant="danger-outline" onClick={() => setModalOpen(true)}>
                Nút cảnh báo / Hủy
              </Button>
              <Button type="submit" variant="primary">
                Kiểm tra form
              </Button>
            </div>
          </form>
        </div>
      </div>

      <Modal
        open={modalOpen}
        title="Hộp thoại xác nhận dùng chung"
        onClose={() => setModalOpen(false)}
        footer={
          <>
            <Button variant="secondary" onClick={() => setModalOpen(false)}>
              Đóng
            </Button>
            <Button variant="primary" onClick={() => setModalOpen(false)}>
              Xác nhận
            </Button>
          </>
        }
      >
        <p className="text-muted">
          Component <strong>Modal</strong> này dùng chung cho các thao tác xác nhận như{' '}
          <em>Hủy đặt phòng (STT 12)</em>, <em>Hủy cuộc họp (STT 13)</em> hoặc cảnh báo trùng lịch.
          Nhấn phím <strong>Esc</strong> hoặc bấm ra ngoài để đóng.
        </p>
      </Modal>
    </div>
  );
}
