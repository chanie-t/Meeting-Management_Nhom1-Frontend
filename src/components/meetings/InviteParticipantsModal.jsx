import { useEffect, useState } from 'react';
import { Search, X } from 'lucide-react';
import Modal from '../common/Modal';
import Alert from '../common/Alert';
import Button from '../common/Button';
import ScheduleConflictModal from './ScheduleConflictModal';
import {
  checkScheduleConflicts,
  inviteParticipants,
  searchEmployees,
} from '../../services/meetingService';

/**
 * Modal Moi them nguoi tham du (UC05) tren trang /cuoc-hop/:ma
 * - Tim & chon 1 hoac nhieu nhan vien qua GET /api/nhan-vien?tuKhoa=
 * - Chon vai tro tung nguoi: THANH_VIEN (mac dinh) hoac THU_KY
 * - Kiem tra trung lich truoc voi boQuaCuocHop = Number(meeting.maCuocHop)
 * - Goi POST /api/cuoc-hop/{ma}/nguoi-tham-du, xu ly 409 CH05 giu nguyen modal
 */
export default function InviteParticipantsModal({ open, meeting, onClose, onInvited }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [selectedList, setSelectedList] = useState([]); // [{ maNguoiDung, hoTen, email, tenPhongBan, vaiTroHop }]

  const [apiError, setApiError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const [conflictOpen, setConflictOpen] = useState(false);
  const [conflicts, setConflicts] = useState([]);

  useEffect(() => {
    if (open) {
      setSearchQuery('');
      setSelectedList([]);
      setApiError(null);
      setSubmitting(false);
      setConflictOpen(false);
      setConflicts([]);
    }
  }, [open]);

  // Debounce tim kiem nhan vien
  useEffect(() => {
    if (!open) return undefined;
    let active = true;
    const timer = setTimeout(async () => {
      setSearching(true);
      try {
        const list = await searchEmployees(searchQuery);
        if (active) setSearchResults(Array.isArray(list) ? list : []);
      } catch {
        if (active) setSearchResults([]);
      } finally {
        if (active) setSearching(false);
      }
    }, 220);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [open, searchQuery]);

  if (!meeting) return null;

  const existingIds = new Set((meeting.dsNguoiThamDu || []).map((p) => p.maNguoiDung));
  const selectedIds = new Set(selectedList.map((p) => p.maNguoiDung));

  const handleSelectEmployee = (emp) => {
    if (selectedIds.has(emp.maNguoiDung)) return;
    setSelectedList((prev) => [...prev, { ...emp, vaiTroHop: 'THANH_VIEN' }]);
    if (apiError) setApiError(null);
  };

  const handleChangeRole = (maNguoiDung, vaiTroHop) => {
    setSelectedList((prev) =>
      prev.map((item) => (item.maNguoiDung === maNguoiDung ? { ...item, vaiTroHop } : item))
    );
  };

  const handleRemoveSelected = (maNguoiDung) => {
    setSelectedList((prev) => prev.filter((item) => item.maNguoiDung !== maNguoiDung));
  };

  const performInvite = async () => {
    setSubmitting(true);
    setApiError(null);
    try {
      const payload = selectedList.map((item) => ({
        maNguoiDung: item.maNguoiDung,
        vaiTroHop: item.vaiTroHop,
      }));
      await inviteParticipants(meeting.maCuocHop, payload);
      setConflictOpen(false);
      onInvited?.(selectedList.length);
    } catch (err) {
      setConflictOpen(false);
      // 409 CH05, 403 CH01, 409 CH02 -> hien nguyen van thongBao va giu modal
      setApiError({
        ma: err?.ma,
        thongBao: err?.thongBao || 'Không thể mời thêm người tham dự. Vui lòng thử lại.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirmClick = async () => {
    if (submitting) return;
    if (selectedList.length === 0) {
      setApiError({
        ma: 'DL01',
        thongBao: 'Vui lòng chọn ít nhất một nhân viên để mời.',
      });
      return;
    }

    setApiError(null);
    setSubmitting(true);

    try {
      const conflictList = await checkScheduleConflicts({
        thoiGianBatDau: meeting.thoiGianBatDau,
        thoiGianKetThuc: meeting.thoiGianKetThuc,
        dsNguoiMoi: selectedList.map((item) => item.maNguoiDung),
        boQuaCuocHop: Number(meeting.maCuocHop),
      });

      if (Array.isArray(conflictList) && conflictList.length > 0) {
        setConflicts(conflictList);
        setConflictOpen(true);
        setSubmitting(false);
        return;
      }

      await performInvite();
    } catch (err) {
      setApiError({
        ma: err?.ma,
        thongBao: err?.thongBao || 'Không thể kiểm tra trùng lịch. Vui lòng thử lại.',
      });
      setSubmitting(false);
    }
  };

  return (
    <>
      <Modal
        open={open && !conflictOpen}
        size="lg"
        title="Mời thêm người tham dự"
        onClose={onClose}
        dismissible={!submitting}
        footer={
          <>
            <Button variant="secondary" onClick={onClose} disabled={submitting}>
              Hủy
            </Button>
            <Button
              variant="primary"
              onClick={handleConfirmClick}
              loading={submitting}
              loadingText="Đang gửi lời mời..."
              disabled={selectedList.length === 0}
            >
              Mời tham dự ({selectedList.length})
            </Button>
          </>
        }
      >
        {apiError && (
          <div className="mb-4">
            <Alert type="error" code={apiError.ma} message={apiError.thongBao} />
          </div>
        )}

        <div className="form-group">
          <label className="form-label" htmlFor="invite-modal-search">
            Tìm nhân viên
          </label>
          <div className="employee-search-wrap">
            <span className="employee-search-icon" aria-hidden="true">
              <Search size={16} />
            </span>
            <input
              id="invite-modal-search"
              type="text"
              className="form-input employee-search-input"
              placeholder="Nhập họ tên, email hoặc phòng ban..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              disabled={submitting}
              autoFocus
            />
          </div>

          <div className="employee-dropdown">
            {searching ? (
              <div className="employee-dropdown-empty">Đang tìm kiếm...</div>
            ) : searchResults.length === 0 ? (
              <div className="employee-dropdown-empty">Không tìm thấy nhân viên phù hợp.</div>
            ) : (
              searchResults.map((emp) => {
                const isSelected = selectedIds.has(emp.maNguoiDung);
                const isAlreadyIn = existingIds.has(emp.maNguoiDung);
                return (
                  <button
                    key={emp.maNguoiDung}
                    type="button"
                    className="employee-dropdown-item"
                    disabled={isSelected}
                    onClick={() => handleSelectEmployee(emp)}
                  >
                    <span className="employee-item-main">
                      <span className="employee-item-name">{emp.hoTen}</span>
                      <span className="employee-item-sub">
                        {emp.email} • {emp.tenPhongBan}
                      </span>
                    </span>
                    <span className="text-muted">
                      {isSelected ? 'Đã chọn' : isAlreadyIn ? 'Đã có trong họp' : '+ Chọn'}
                    </span>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {selectedList.length > 0 && (
          <div className="mt-4">
            <div className="form-label">Danh sách chuẩn bị mời ({selectedList.length})</div>
            <div className="invite-selected-list">
              {selectedList.map((item) => (
                <div key={item.maNguoiDung} className="invite-selected-row">
                  <div className="employee-item-main">
                    <span className="employee-item-name">{item.hoTen}</span>
                    <span className="employee-item-sub">{item.email}</span>
                  </div>
                  <div className="invite-role-controls">
                    <select
                      className="form-select invite-role-select"
                      value={item.vaiTroHop}
                      onChange={(e) => handleChangeRole(item.maNguoiDung, e.target.value)}
                      disabled={submitting}
                      aria-label={`Vai trò họp của ${item.hoTen}`}
                    >
                      <option value="THANH_VIEN">Thành viên</option>
                      <option value="THU_KY">Thư ký</option>
                    </select>
                    <button
                      type="button"
                      className="users-search-clear"
                      style={{ position: 'static', transform: 'none' }}
                      onClick={() => handleRemoveSelected(item.maNguoiDung)}
                      aria-label={`Gỡ ${item.hoTen}`}
                      disabled={submitting}
                    >
                      <X size={16} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </Modal>

      <ScheduleConflictModal
        open={conflictOpen}
        conflicts={conflicts}
        title="Cảnh báo trùng lịch khi mời thêm"
        description="Một số nhân viên bạn chọn đã có cuộc họp khác trùng khung giờ này. Bạn có muốn vẫn gửi lời mời không?"
        cancelLabel="Chọn lại"
        confirmLabel="Vẫn mời"
        loading={submitting}
        onCancel={() => setConflictOpen(false)}
        onConfirm={performInvite}
      />
    </>
  );
}
