/**
 * constants.js
 * Chuan hoa ma trang thai va vai tro theo dung CSDL Sprint 1 & Danh_sach_API.md.
 * Quy uoc (Ke hoach code - Phan 3 - Muc 6):
 *   API gui/nhan dung ma CSDL (IN HOA), Frontend tu doi sang chu tieng Viet.
 */

export const ROLES = {
  ADMIN: 'ADMIN',
  NGUOI_DAT_LICH: 'NGUOI_DAT_LICH',
  NGUOI_THAM_DU: 'NGUOI_THAM_DU',
};

// Cap bac quyen theo Phuong an A: ADMIN > NGUOI_DAT_LICH > NGUOI_THAM_DU
const ROLE_LEVEL = {
  NGUOI_THAM_DU: 1,
  NGUOI_DAT_LICH: 2,
  ADMIN: 3,
};

export function hasMinRole(userRole, minRole) {
  if (!userRole || !minRole) return false;
  return (ROLE_LEVEL[userRole] || 0) >= (ROLE_LEVEL[minRole] || 99);
}

export const ROLE_LABELS = {
  ADMIN: 'Quản trị viên',
  NGUOI_DAT_LICH: 'Người đặt lịch',
  NGUOI_THAM_DU: 'Người tham dự',
};

// Map tat ca ma trang thai & vai tro trong CSDL -> { label, variant }
export const STATUS_MAP = {
  // vai_tro
  ADMIN: { label: 'Quản trị viên', variant: 'purple' },
  NGUOI_DAT_LICH: { label: 'Người đặt lịch', variant: 'info' },
  NGUOI_THAM_DU: { label: 'Người tham dự', variant: 'neutral' },

  // phong_hop / thiet_bi
  HOAT_DONG: { label: 'Hoạt động', variant: 'success' },
  BAO_TRI: { label: 'Bảo trì', variant: 'warning' },
  NGUNG_SU_DUNG: { label: 'Ngừng sử dụng', variant: 'danger' },
  HU_HONG: { label: 'Hư hỏng', variant: 'danger' },

  // cuoc_hop
  DA_LEN_LICH: { label: 'Đã lên lịch', variant: 'info' },
  DANG_DIEN_RA: { label: 'Đang diễn ra', variant: 'warning' },
  HOAN_THANH: { label: 'Hoàn thành', variant: 'neutral' },
  DA_HUY: { label: 'Đã hủy', variant: 'danger' },

  // dat_phong / dat_thiet_bi
  DA_DAT: { label: 'Đã đặt', variant: 'success' },
  DANG_SU_DUNG: { label: 'Đang sử dụng', variant: 'warning' },
  DA_TRA: { label: 'Đã trả', variant: 'neutral' },

  // nguoi_tham_du.trang_thai_phan_hoi
  CHO_PHAN_HOI: { label: 'Chờ phản hồi', variant: 'warning' },
  CHO_XAC_NHAN: { label: 'Chờ xác nhận', variant: 'warning' },
  DONG_Y: { label: 'Đồng ý', variant: 'success' },
  TU_CHOI: { label: 'Từ chối', variant: 'danger' },

  // v_diem_danh
  CO_MAT: { label: 'Có mặt', variant: 'success' },
  VANG: { label: 'Vắng', variant: 'danger' },
  CHUA_DEN: { label: 'Chưa đến', variant: 'info' },
  CUOC_HOP_HUY: { label: 'Cuộc họp hủy', variant: 'danger' },

  // nguoi_tham_du.vai_tro_hop
  NGUOI_CHU_TRI: { label: 'Người chủ trì', variant: 'info' },
  THU_KY: { label: 'Thư ký', variant: 'neutral' },
  THANH_VIEN: { label: 'Thành viên', variant: 'neutral' },
};

export function getStatusMeta(code) {
  if (code === 1) return { label: 'Hoạt động', variant: 'success' };
  if (code === 0) return { label: 'Bị khóa / Ngừng', variant: 'danger' };
  return STATUS_MAP[code] || { label: String(code || '—'), variant: 'neutral' };
}
