import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, Copy, ExternalLink, QrCode, RefreshCw } from 'lucide-react';
import DataTable from '../common/DataTable';
import StatusBadge from '../common/StatusBadge';
import Alert from '../common/Alert';
import Button from '../common/Button';
import { getMeetingAttendance } from '../../services/attendanceService';
import { formatDisplayDateTimeVN } from '../../utils/dateTime';

/**
 * AttendanceSection - Khu vuc QR / Link & Bang diem danh tren /cuoc-hop/:ma (STT 14 - UC12)
 * CHI hien thi khi meeting.laNguoiTao === true && Boolean(meeting.maQrCheckin).
 * Nguoi tham du khong bao gio thay ma QR hay bang diem danh nay.
 */
export default function AttendanceSection({ meeting }) {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState(null);
  const [copiedLink, setCopiedLink] = useState(false);

  const canRender = Boolean(meeting?.laNguoiTao && meeting?.maQrCheckin);
  const participantCount = meeting?.dsNguoiThamDu?.length || 0;

  const loadAttendance = useCallback(async () => {
    if (!canRender) return;
    setLoading(true);
    setFetchError(null);
    try {
      const data = await getMeetingAttendance(meeting.maCuocHop);
      setRows(Array.isArray(data) ? data : []);
    } catch (err) {
      setFetchError({
        ma: err?.ma,
        thongBao: err?.thongBao || 'Không thể tải danh sách điểm danh. Vui lòng thử lại.',
      });
    } finally {
      setLoading(false);
    }
  }, [canRender, meeting?.maCuocHop]);

  useEffect(() => {
    loadAttendance();
  }, [loadAttendance, meeting?.trangThai, participantCount]);

  const summary = useMemo(() => {
    const counts = {
      CO_MAT: 0,
      CHUA_DEN: 0,
      VANG: 0,
      TU_CHOI: 0,
      CUOC_HOP_HUY: 0,
    };
    for (const row of rows) {
      if (counts[row.trangThaiDiemDanh] !== undefined) {
        counts[row.trangThaiDiemDanh] += 1;
      }
    }
    return counts;
  }, [rows]);

  if (!canRender) return null;

  const relativeAttendancePath = `/diem-danh?ma=${encodeURIComponent(meeting.maQrCheckin)}`;
  const fullAttendanceUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}${relativeAttendancePath}`
      : relativeAttendancePath;

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard?.writeText(fullAttendanceUrl);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      setCopiedLink(false);
    }
  };

  const columns = [
    {
      key: 'hoTen',
      title: 'Họ tên',
      render: (row) => <strong>{row.hoTen}</strong>,
    },
    {
      key: 'vaiTroHop',
      title: 'Vai trò họp',
      render: (row) => <StatusBadge code={row.vaiTroHop} />,
    },
    {
      key: 'thoiGianCheckin',
      title: 'Giờ check-in',
      render: (row) =>
        row.thoiGianCheckin ? (
          <span className="meeting-time-text">{formatDisplayDateTimeVN(row.thoiGianCheckin)}</span>
        ) : (
          <span className="text-muted">—</span>
        ),
    },
    {
      key: 'thoiGianCheckout',
      title: 'Giờ check-out',
      render: (row) =>
        row.thoiGianCheckout ? (
          <span className="meeting-time-text">{formatDisplayDateTimeVN(row.thoiGianCheckout)}</span>
        ) : (
          <span className="text-muted">—</span>
        ),
    },
    {
      key: 'trangThaiDiemDanh',
      title: 'Trạng thái điểm danh',
      render: (row) => <StatusBadge code={row.trangThaiDiemDanh} />,
    },
  ];

  return (
    <div className="card">
      <div className="card-header">
        <div className="attendance-card-heading">
          <QrCode size={18} aria-hidden="true" />
          <h2 className="card-title">Điểm danh QR &amp; Danh sách tham dự</h2>
        </div>
        <Button variant="secondary" size="sm" onClick={loadAttendance} disabled={loading}>
          <RefreshCw size={14} />
          <span>Làm mới</span>
        </Button>
      </div>

      <div className="card-body attendance-section-top">
        {/* Khoi Ma QR & Link diem danh */}
        <div className="meeting-qr-box">
          <div className="attendance-qr-header">
            <div className="meeting-meta-label">Mã &amp; đường dẫn điểm danh (chỉ người tạo thấy)</div>
            <span className="meeting-qr-code-pill">{meeting.maQrCheckin}</span>
          </div>

          <div className="meeting-qr-code">{fullAttendanceUrl}</div>

          <div className="attendance-qr-actions">
            <Button variant="secondary" size="sm" onClick={handleCopyLink}>
              {copiedLink ? <Check size={14} /> : <Copy size={14} />}
              <span>{copiedLink ? 'Đã sao chép link' : 'Sao chép link điểm danh'}</span>
            </Button>

            <Link to={relativeAttendancePath} className="btn btn-primary btn-sm">
              <ExternalLink size={14} />
              <span>Mở trang điểm danh</span>
            </Link>
          </div>
        </div>

        {/* Tom tat dem nhanh theo trang thai */}
        {!loading && !fetchError && rows.length > 0 && (
          <div className="attendance-summary-pills">
            {meeting.trangThai === 'DA_HUY' ? (
              <span className="attendance-pill">
                <StatusBadge code="CUOC_HOP_HUY" />
                <strong>{summary.CUOC_HOP_HUY}</strong>
              </span>
            ) : (
              <>
                <span className="attendance-pill">
                  <StatusBadge code="CO_MAT" />
                  <strong>{summary.CO_MAT}</strong>
                </span>
                <span className="attendance-pill">
                  <StatusBadge code="CHUA_DEN" />
                  <strong>{summary.CHUA_DEN}</strong>
                </span>
                <span className="attendance-pill">
                  <StatusBadge code="VANG" />
                  <strong>{summary.VANG}</strong>
                </span>
                <span className="attendance-pill">
                  <StatusBadge code="TU_CHOI" />
                  <strong>{summary.TU_CHOI}</strong>
                </span>
              </>
            )}
          </div>
        )}
      </div>

      {/* Bang diem danh */}
      {fetchError ? (
        <div className="users-error-box">
          <Alert type="error" code={fetchError.ma} message={fetchError.thongBao} />
          <div className="users-error-actions">
            <Button variant="secondary" size="sm" onClick={loadAttendance}>
              <RefreshCw size={14} />
              <span>Thử lại</span>
            </Button>
          </div>
        </div>
      ) : (
        <DataTable
          columns={columns}
          rows={rows}
          rowKey="maNguoiDung"
          loading={loading}
          emptyMessage="Chưa có dữ liệu điểm danh cho cuộc họp này."
        />
      )}
    </div>
  );
}
