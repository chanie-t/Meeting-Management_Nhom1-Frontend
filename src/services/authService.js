/**
 * authService.js
 * Xu ly cac API xac thuc STT 5 (UC28) theo dung Danh_sach_API.md (Ban 2):
 *   - GET  /api/toi
 *   - POST /api/dang-nhap   ({ email, matKhau } -> { maNguoiDung, hoTen, email, vaiTro })
 *   - POST /api/dang-xuat
 *
 * Khi USE_MOCK = true: dung chung kho du lieu mockUserStore.js voi STT 6
 * de tai khoan Admin tao moi o /nguoi-dung co the dang nhap duoc ngay.
 */

import { api, ApiError, USE_MOCK } from './apiClient';
import {
  findActiveMockUserByRole,
  findMockUserByEmail,
  getMockQuickLoginAccounts,
  getMockSessionUser,
  setMockSessionUserId,
  toAuthUser,
} from './mockUserStore';

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function getMockQuickAccounts() {
  return getMockQuickLoginAccounts();
}

export async function getCurrentUser() {
  if (!USE_MOCK) {
    return api.get('/api/toi', { skipAuthRedirect: true });
  }

  await delay(150);
  const current = getMockSessionUser();
  if (!current) {
    throw new ApiError({
      status: 401,
      ma: 'Q01',
      thongBao: 'Vui lòng đăng nhập để tiếp tục.',
    });
  }
  return current;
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

  const matched = findMockUserByEmail(normalizedEmail);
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

  setMockSessionUserId(matched.maNguoiDung);
  return toAuthUser(matched);
}

export async function logoutAccount() {
  if (!USE_MOCK) {
    return api.post('/api/dang-xuat', undefined, { skipAuthRedirect: true });
  }

  await delay(100);
  setMockSessionUserId(null);
  return null;
}

/**
 * Chi dung trong Mock Mode de chuyen nhanh vai tro tren Header.
 */
export function setMockUserByRole(role) {
  if (!USE_MOCK) return null;
  const matched = findActiveMockUserByRole(role);
  if (!matched) {
    setMockSessionUserId(null);
    return null;
  }
  setMockSessionUserId(matched.maNguoiDung);
  return toAuthUser(matched);
}
