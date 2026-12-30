/**
 * authService.js
 * Xu ly cac API xac thuc STT 5 (UC28) theo dung Danh_sach_API.md (Ban 2):
 *   - GET  /api/toi
 *   - POST /api/dang-nhap   ({ email, matKhau } -> { maNguoiDung, hoTen, email, vaiTro })
 *   - POST /api/dang-xuat
 *
 * Ho tro che do du lieu gia (VITE_USE_MOCK !== 'false'):
 *   - Luu phien mock trong bo nho JS (KHONG dung localStorage / sessionStorage)
 *   - Mo phong day du cac ma loi DN01 (401), DN02 (403), DN03 (400), Q01 (401)
 */

import { api, ApiError, USE_MOCK } from './apiClient';
import { ROLES } from '../utils/constants';

export const MOCK_ACCOUNTS = [
  {
    maNguoiDung: 1,
    hoTen: 'Nguyễn Thùy Trang',
    email: 'admin@nhom1.vn',
    matKhau: '123456',
    vaiTro: ROLES.ADMIN,
    trangThai: 1,
    moTa: 'Quản trị viên hệ thống',
  },
  {
    maNguoiDung: 4,
    hoTen: 'Phan Văn Phát',
    email: 'phat.pv@nhom1.vn',
    matKhau: '123456',
    vaiTro: ROLES.NGUOI_DAT_LICH,
    trangThai: 1,
    moTa: 'Người đặt lịch 1',
  },
  {
    maNguoiDung: 6,
    hoTen: 'Bùi Hồng Tươi',
    email: 'tuoi.bh@nhom1.vn',
    matKhau: '123456',
    vaiTro: ROLES.NGUOI_DAT_LICH,
    trangThai: 1,
    moTa: 'Người đặt lịch 2',
  },
  {
    maNguoiDung: 5,
    hoTen: 'Nguyễn Anh Quân',
    email: 'quan.na@nhom1.vn',
    matKhau: '123456',
    vaiTro: ROLES.NGUOI_THAM_DU,
    trangThai: 1,
    moTa: 'Người tham dự',
  },
  {
    maNguoiDung: 9,
    hoTen: 'Nguyễn Duy Tiến',
    email: 'tien.nd@nhom1.vn',
    matKhau: '123456',
    vaiTro: ROLES.NGUOI_THAM_DU,
    trangThai: 0,
    moTa: 'Tài khoản bị khóa (DN02)',
  },
];

// Luu phien dang nhap gia trong bo nho (khong luu localStorage/sessionStorage)
let mockSessionUser = null;

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function toPublicUser(account) {
  return {
    maNguoiDung: account.maNguoiDung,
    hoTen: account.hoTen,
    email: account.email,
    vaiTro: account.vaiTro,
  };
}

export async function getCurrentUser() {
  if (!USE_MOCK) {
    return api.get('/api/toi', { skipAuthRedirect: true });
  }

  await delay(150);
  if (!mockSessionUser) {
    throw new ApiError({
      status: 401,
      ma: 'Q01',
      thongBao: 'Vui lòng đăng nhập để tiếp tục.',
    });
  }
  return { ...mockSessionUser };
}

export async function loginAccount({ email, matKhau }) {
  if (!USE_MOCK) {
    return api.post(
      '/api/dang-nhap',
      { email: email.trim(), matKhau },
      { skipAuthRedirect: true }
    );
  }

  await delay(250);
  const normalizedEmail = (email || '').trim().toLowerCase();
  const rawPassword = matKhau || '';

  if (!normalizedEmail || !rawPassword.trim()) {
    throw new ApiError({
      status: 400,
      ma: 'DN03',
      thongBao: 'Vui lòng nhập đầy đủ email và mật khẩu.',
    });
  }

  const matched = MOCK_ACCOUNTS.find((acc) => acc.email.toLowerCase() === normalizedEmail);
  if (!matched || matched.matKhau !== rawPassword) {
    throw new ApiError({
      status: 401,
      ma: 'DN01',
      thongBao: 'Email hoặc mật khẩu không chính xác.',
    });
  }

  if (matched.trangThai === 0) {
    throw new ApiError({
      status: 403,
      ma: 'DN02',
      thongBao: 'Tài khoản của bạn đã bị khóa. Vui lòng liên hệ quản trị viên.',
    });
  }

  mockSessionUser = toPublicUser(matched);
  return { ...mockSessionUser };
}

export async function logoutAccount() {
  if (!USE_MOCK) {
    return api.post('/api/dang-xuat', undefined, { skipAuthRedirect: true });
  }

  await delay(100);
  mockSessionUser = null;
  return null;
}

/**
 * Chi dung trong Mock Mode de chuyen nhanh vai tro tren Header.
 */
export function setMockUserByRole(role) {
  if (!USE_MOCK) return null;
  const matched =
    MOCK_ACCOUNTS.find((acc) => acc.vaiTro === role && acc.trangThai === 1) ||
    MOCK_ACCOUNTS.find((acc) => acc.trangThai === 1);
  mockSessionUser = matched ? toPublicUser(matched) : null;
  return mockSessionUser ? { ...mockSessionUser } : null;
}
