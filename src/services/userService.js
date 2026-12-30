/**
 * userService.js
 * Xu ly 5 API cua STT 6 - Quan ly nguoi dung (UC29, UC30, UC31) theo Danh_sach_API.md (Ban 2):
 *   1. GET  /api/nguoi-dung
 *   2. GET  /api/phong-ban
 *   3. GET  /api/vai-tro
 *   4. POST /api/nguoi-dung
 *   5. PUT  /api/nguoi-dung/{ma}/vai-tro
 *
 * Khi VITE_USE_MOCK=false: goi thang 5 API that qua apiClient (gui cookie phien + X-XSRF-TOKEN).
 * Khi VITE_USE_MOCK=true:  dung chung mockUserStore.js voi STT 5 va mo phong du ma loi ND01, ND02, ND03, Q01, Q02.
 */

import { api, ApiError, USE_MOCK } from './apiClient';
import { ROLES } from '../utils/constants';
import {
  addMockUser,
  findDepartmentById,
  findMockUserByEmail,
  findMockUserById,
  findRoleById,
  getMockSessionUser,
  getMockUserList,
  MOCK_DEPARTMENTS,
  MOCK_ROLES,
  updateMockUserRoleRecord,
} from './mockUserStore';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function assertMockAdmin() {
  const sessionUser = getMockSessionUser();
  if (!sessionUser) {
    throw new ApiError({
      status: 401,
      ma: 'Q01',
      thongBao: 'Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.',
    });
  }
  if (sessionUser.vaiTro !== ROLES.ADMIN) {
    throw new ApiError({
      status: 403,
      ma: 'Q02',
      thongBao: 'Bạn không có quyền truy cập chức năng quản lý người dùng.',
    });
  }
}

/**
 * GET /api/nguoi-dung
 */
export async function getUsers() {
  if (!USE_MOCK) {
    return api.get('/api/nguoi-dung');
  }

  await delay(220);
  assertMockAdmin();
  return getMockUserList();
}

/**
 * GET /api/phong-ban
 */
export async function getDepartments() {
  if (!USE_MOCK) {
    return api.get('/api/phong-ban');
  }

  await delay(120);
  assertMockAdmin();
  return MOCK_DEPARTMENTS.map((dept) => ({ ...dept }));
}

/**
 * GET /api/vai-tro
 */
export async function getRoles() {
  if (!USE_MOCK) {
    return api.get('/api/vai-tro');
  }

  await delay(120);
  assertMockAdmin();
  return MOCK_ROLES.filter((role) => role.trangThai === 1).map(({ maVaiTro, tenVaiTro }) => ({
    maVaiTro,
    tenVaiTro,
  }));
}

/**
 * POST /api/nguoi-dung
 * Body: { hoTen, email, matKhau, soDienThoai, maPhongBan, maVaiTro }
 */
export async function createUser(payload) {
  const body = {
    hoTen: (payload.hoTen || '').trim(),
    email: (payload.email || '').trim(),
    matKhau: payload.matKhau || '',
    soDienThoai: payload.soDienThoai ? payload.soDienThoai.trim() : null,
    maPhongBan: payload.maPhongBan ? Number(payload.maPhongBan) : null,
    maVaiTro: payload.maVaiTro ? Number(payload.maVaiTro) : null,
  };

  if (!USE_MOCK) {
    return api.post('/api/nguoi-dung', body);
  }

  await delay(280);
  assertMockAdmin();

  if (
    !body.hoTen ||
    !body.email ||
    !body.matKhau.trim() ||
    !body.maPhongBan ||
    !body.maVaiTro
  ) {
    throw new ApiError({
      status: 400,
      ma: 'ND03',
      thongBao: 'Vui lòng nhập đầy đủ thông tin bắt buộc.',
    });
  }

  if (!EMAIL_REGEX.test(body.email)) {
    throw new ApiError({
      status: 400,
      ma: 'DL01',
      thongBao: 'Email không đúng định dạng hợp lệ.',
    });
  }

  if (findMockUserByEmail(body.email)) {
    throw new ApiError({
      status: 409,
      ma: 'ND01',
      thongBao: 'Email đã tồn tại trong hệ thống. Vui lòng sử dụng email khác.',
    });
  }

  const role = findRoleById(body.maVaiTro);
  if (!role || role.trangThai !== 1) {
    throw new ApiError({
      status: 400,
      ma: 'ND02',
      thongBao: 'Vai trò không tồn tại hoặc đã ngừng sử dụng.',
    });
  }

  const dept = findDepartmentById(body.maPhongBan);
  if (!dept) {
    throw new ApiError({
      status: 400,
      ma: 'DL01',
      thongBao: 'Phòng ban không hợp lệ.',
    });
  }

  return addMockUser(body);
}

/**
 * PUT /api/nguoi-dung/{ma}/vai-tro
 * Body: { maVaiTro }
 */
export async function updateUserRole(maNguoiDung, maVaiTro) {
  const numericRoleId = Number(maVaiTro);

  if (!USE_MOCK) {
    return api.put(`/api/nguoi-dung/${maNguoiDung}/vai-tro`, { maVaiTro: numericRoleId });
  }

  await delay(250);
  assertMockAdmin();

  const existing = findMockUserById(maNguoiDung);
  if (!existing) {
    throw new ApiError({
      status: 404,
      ma: 'DL02',
      thongBao: 'Không tìm thấy người dùng cần cập nhật.',
    });
  }

  const role = findRoleById(numericRoleId);
  if (!role || role.trangThai !== 1) {
    throw new ApiError({
      status: 400,
      ma: 'ND02',
      thongBao: 'Vai trò không tồn tại hoặc đã ngừng sử dụng.',
    });
  }

  return updateMockUserRoleRecord(maNguoiDung, numericRoleId);
}
