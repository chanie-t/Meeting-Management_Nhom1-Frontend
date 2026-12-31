/**
 * mockUserStore.js
 * Kho du lieu gia dung chung trong bo nho JS (KHONG dung localStorage / sessionStorage)
 * cho ca STT 5 (Dang nhap) va STT 6 (Quan ly nguoi dung):
 *   - Admin tao tai khoan moi o /nguoi-dung -> dang xuat -> dang nhap duoc ngay bang tai khoan do.
 *   - Admin doi vai tro tai khoan -> lan dang nhap tiep theo nhan dung vai tro moi.
 */

import { ROLES } from '../utils/constants';

export const MOCK_DEPARTMENTS = [
  { maPhongBan: 1, tenPhongBan: 'Ban Giám đốc' },
  { maPhongBan: 2, tenPhongBan: 'Phòng Kỹ thuật' },
  { maPhongBan: 3, tenPhongBan: 'Phòng Hành chính - Nhân sự' },
  { maPhongBan: 4, tenPhongBan: 'Phòng Kinh doanh' },
  { maPhongBan: 5, tenPhongBan: 'Phòng Kế toán' },
];

export const MOCK_ROLES = [
  { maVaiTro: 1, tenVaiTro: ROLES.ADMIN, trangThai: 1 },
  { maVaiTro: 2, tenVaiTro: ROLES.NGUOI_DAT_LICH, trangThai: 1 },
  { maVaiTro: 3, tenVaiTro: ROLES.NGUOI_THAM_DU, trangThai: 1 },
];

// Danh sach nguoi dung gia lap (luu in-memory, dong bo STT 5 & STT 6)
const mockUsers = [
  {
    maNguoiDung: 1,
    hoTen: 'Nguyễn Thùy Trang',
    email: 'admin@nhom1.vn',
    matKhau: '123456',
    soDienThoai: '0901234567',
    maPhongBan: 1,
    maVaiTro: 1,
    trangThai: 1,
    moTa: 'Quản trị viên hệ thống',
  },
  {
    maNguoiDung: 4,
    hoTen: 'Phan Văn Phát',
    email: 'phat.pv@nhom1.vn',
    matKhau: '123456',
    soDienThoai: '0912345678',
    maPhongBan: 2,
    maVaiTro: 2,
    trangThai: 1,
    moTa: 'Người đặt lịch 1',
  },
  {
    maNguoiDung: 6,
    hoTen: 'Bùi Hồng Tươi',
    email: 'tuoi.bh@nhom1.vn',
    matKhau: '123456',
    soDienThoai: '0923456789',
    maPhongBan: 3,
    maVaiTro: 2,
    trangThai: 1,
    moTa: 'Người đặt lịch 2',
  },
  {
    maNguoiDung: 5,
    hoTen: 'Nguyễn Anh Quân',
    email: 'quan.na@nhom1.vn',
    matKhau: '123456',
    soDienThoai: '0934567890',
    maPhongBan: 2,
    maVaiTro: 3,
    trangThai: 1,
    moTa: 'Người tham dự',
  },
  {
    maNguoiDung: 9,
    hoTen: 'Nguyễn Duy Tiến',
    email: 'tien.nd@nhom1.vn',
    matKhau: '123456',
    soDienThoai: null,
    maPhongBan: 4,
    maVaiTro: 3,
    trangThai: 0,
    moTa: 'Tài khoản bị khóa (DN02)',
  },
];

let nextUserId = 10;
let currentSessionUserId = null;

export function findRoleById(maVaiTro) {
  return MOCK_ROLES.find((role) => role.maVaiTro === Number(maVaiTro)) || null;
}

export function findDepartmentById(maPhongBan) {
  return MOCK_DEPARTMENTS.find((dept) => dept.maPhongBan === Number(maPhongBan)) || null;
}

/**
 * Chuyen ban ghi noi bo sang dang API GET /api/toi & POST /api/dang-nhap (KHONG chua matKhau)
 */
export function toAuthUser(record) {
  if (!record) return null;
  const role = findRoleById(record.maVaiTro);
  return {
    maNguoiDung: record.maNguoiDung,
    hoTen: record.hoTen,
    email: record.email,
    vaiTro: role ? role.tenVaiTro : ROLES.NGUOI_THAM_DU,
  };
}

/**
 * Chuyen ban ghi noi bo sang dang API GET /api/nguoi-dung (KHONG chua matKhau)
 */
export function toUserListItem(record) {
  const dept = findDepartmentById(record.maPhongBan);
  const role = findRoleById(record.maVaiTro);
  return {
    maNguoiDung: record.maNguoiDung,
    hoTen: record.hoTen,
    email: record.email,
    soDienThoai: record.soDienThoai || null,
    tenPhongBan: dept ? dept.tenPhongBan : '—',
    maVaiTro: record.maVaiTro,
    tenVaiTro: role ? role.tenVaiTro : ROLES.NGUOI_THAM_DU,
    trangThai: record.trangThai,
  };
}

export function getMockSessionUser() {
  if (currentSessionUserId == null) return null;
  const found = mockUsers.find((u) => u.maNguoiDung === currentSessionUserId);
  return found ? toAuthUser(found) : null;
}

/**
 * Chi dung noi bo trong Mock Mode de xac thuc mat khau cu khi tu doi mat khau.
 * KHONG tra object nay ra UI.
 */
export function getMockSessionUserRecord() {
  if (currentSessionUserId == null) return null;
  return mockUsers.find((u) => u.maNguoiDung === currentSessionUserId) || null;
}

export function setMockSessionUserId(maNguoiDung) {
  currentSessionUserId = maNguoiDung;
}

export function findMockUserByEmail(email) {
  const normalized = (email || '').trim().toLowerCase();
  return mockUsers.find((u) => u.email.toLowerCase() === normalized) || null;
}

export function findMockUserById(maNguoiDung) {
  return mockUsers.find((u) => u.maNguoiDung === Number(maNguoiDung)) || null;
}

export function findActiveMockUserByRole(roleName) {
  const role = MOCK_ROLES.find((r) => r.tenVaiTro === roleName && r.trangThai === 1);
  if (!role) return null;
  return mockUsers.find((u) => u.maVaiTro === role.maVaiTro && u.trangThai === 1) || null;
}

export function getMockUserList() {
  return mockUsers.map(toUserListItem);
}

/**
 * Tra danh sach nhan vien dang hoat dong (trangThai = 1) cho GET /api/nhan-vien?tuKhoa=
 */
export function searchActiveMockEmployees(tuKhoa = '') {
  const keyword = (tuKhoa || '').trim().toLowerCase();
  return mockUsers
    .filter((u) => u.trangThai === 1)
    .map((u) => {
      const dept = findDepartmentById(u.maPhongBan);
      return {
        maNguoiDung: u.maNguoiDung,
        hoTen: u.hoTen,
        email: u.email,
        tenPhongBan: dept ? dept.tenPhongBan : '—',
      };
    })
    .filter((emp) => {
      if (!keyword) return true;
      return (
        emp.hoTen.toLowerCase().includes(keyword) ||
        emp.email.toLowerCase().includes(keyword) ||
        emp.tenPhongBan.toLowerCase().includes(keyword)
      );
    });
}

/**
 * Tra danh sach cho hop "Tai khoan test nhanh (Mock)" tren trang /dang-nhap
 * (cap nhat dong khi Admin tao tai khoan moi hoac doi vai tro)
 */
export function getMockQuickLoginAccounts() {
  return mockUsers.map((u) => {
    const role = findRoleById(u.maVaiTro);
    return {
      maNguoiDung: u.maNguoiDung,
      hoTen: u.hoTen,
      email: u.email,
      matKhau: u.matKhau,
      vaiTro: role ? role.tenVaiTro : ROLES.NGUOI_THAM_DU,
      trangThai: u.trangThai,
      moTa: u.moTa || 'Tài khoản mới tạo',
      daDoiMatKhau: u.matKhau !== '123456',
    };
  });
}

export function addMockUser({ hoTen, email, matKhau, soDienThoai, maPhongBan, maVaiTro }) {
  const newRecord = {
    maNguoiDung: nextUserId++,
    hoTen: hoTen.trim(),
    email: email.trim(),
    matKhau,
    soDienThoai: soDienThoai ? soDienThoai.trim() : null,
    maPhongBan: Number(maPhongBan),
    maVaiTro: Number(maVaiTro),
    trangThai: 1,
    moTa: 'Tài khoản mới tạo',
  };
  mockUsers.unshift(newRecord);
  return toUserListItem(newRecord);
}

export function updateMockUserRoleRecord(maNguoiDung, maVaiTro) {
  const target = findMockUserById(maNguoiDung);
  if (!target) return null;
  target.maVaiTro = Number(maVaiTro);
  return toUserListItem(target);
}

/**
 * Cap nhat mat khau moi vao kho mock dung chung (dong bo ngay voi /api/dang-nhap).
 */
export function updateMockUserPasswordRecord(maNguoiDung, matKhauMoi) {
  const target = findMockUserById(maNguoiDung);
  if (!target) return null;
  target.matKhau = matKhauMoi;
  return toUserListItem(target);
}
