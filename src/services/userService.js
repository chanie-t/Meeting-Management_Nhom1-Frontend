/**
 * userService.js
 * Gom chung toan bo 7 API cua STT 6 - Quan ly nguoi dung & Mat khau:
 *
 * A. 5 API da chot trong Danh_sach_API.md (Ban 2):
 *    1. GET  /api/nguoi-dung
 *    2. GET  /api/phong-ban
 *    3. GET  /api/vai-tro
 *    4. POST /api/nguoi-dung
 *    5. PUT  /api/nguoi-dung/{ma}/vai-tro
 *
 * B. 2 API mat khau moi bo sung cho STT 6 (tap trung o USER_API_ENDPOINTS ben duoi
 *    de chi can doi 1 dong URL neu Backend TV1 chot ten khac trong Ban 3):
 *    6. PUT  /api/toi/mat-khau                 (ca 3 vai tro da dang nhap)
 *    7. PUT  /api/nguoi-dung/{ma}/mat-khau     (chi ADMIN)
 *
 * Khi VITE_USE_MOCK=false: goi thang API that qua apiClient (credentials: 'include' + X-XSRF-TOKEN).
 * Khi VITE_USE_MOCK=true:  dung chung mockUserStore.js voi STT 5 va mo phong du ma loi.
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
  getMockSessionUserRecord,
  getMockUserList,
  MOCK_DEPARTMENTS,
  MOCK_ROLES,
  updateMockUserPasswordRecord,
  updateMockUserRoleRecord,
} from './mockUserStore';

/**
 * Tap trung tat ca duong dan API nguoi dung & mat khau.
 * Neu Backend TV1 doi ten endpoint 2 API mat khau o Ban 3, chi can sua dung 2 dong cuoi tai day.
 */
export const USER_API_ENDPOINTS = {
  LIST_AND_CREATE: '/api/nguoi-dung',
  DEPARTMENTS: '/api/phong-ban',
  ROLES: '/api/vai-tro',
  UPDATE_ROLE: (maNguoiDung) => `/api/nguoi-dung/${maNguoiDung}/vai-tro`,

  // 2 API mat khau tam dat - doi 1 dong tai day neu BE TV1 dat ten endpoint khac o Ban 3:
  CHANGE_MY_PASSWORD: '/api/toi/mat-khau',
  ADMIN_RESET_PASSWORD: (maNguoiDung) => `/api/nguoi-dung/${maNguoiDung}/mat-khau`,
};

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function assertMockAuthenticated() {
  const sessionRecord = getMockSessionUserRecord();
  if (!sessionRecord) {
    throw new ApiError({
      status: 401,
      ma: 'Q01',
      thongBao: 'Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.',
    });
  }
  return sessionRecord;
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
 * 1. GET /api/nguoi-dung
 */
export async function getUsers() {
  if (!USE_MOCK) {
    return api.get(USER_API_ENDPOINTS.LIST_AND_CREATE);
  }

  await delay(220);
  assertMockAdmin();
  return getMockUserList();
}

/**
 * 2. GET /api/phong-ban
 */
export async function getDepartments() {
  if (!USE_MOCK) {
    return api.get(USER_API_ENDPOINTS.DEPARTMENTS);
  }

  await delay(120);
  assertMockAdmin();
  return MOCK_DEPARTMENTS.map((dept) => ({ ...dept }));
}

/**
 * 3. GET /api/vai-tro
 */
export async function getRoles() {
  if (!USE_MOCK) {
    return api.get(USER_API_ENDPOINTS.ROLES);
  }

  await delay(120);
  assertMockAdmin();
  return MOCK_ROLES.filter((role) => role.trangThai === 1).map(({ maVaiTro, tenVaiTro }) => ({
    maVaiTro,
    tenVaiTro,
  }));
}

/**
 * 4. POST /api/nguoi-dung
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
    return api.post(USER_API_ENDPOINTS.LIST_AND_CREATE, body);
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
 * 5. PUT /api/nguoi-dung/{ma}/vai-tro
 * Body: { maVaiTro }
 */
export async function updateUserRole(maNguoiDung, maVaiTro) {
  const numericRoleId = Number(maVaiTro);

  if (!USE_MOCK) {
    return api.put(USER_API_ENDPOINTS.UPDATE_ROLE(maNguoiDung), { maVaiTro: numericRoleId });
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

/**
 * 6. PUT /api/toi/mat-khau  (Tu doi mat khau - ca 3 vai tro da dang nhap)
 * Body: { matKhauCu, matKhauMoi }
 */
export async function changeMyPassword({ matKhauCu, matKhauMoi }) {
  const body = {
    matKhauCu: matKhauCu || '',
    matKhauMoi: matKhauMoi || '',
  };

  if (!USE_MOCK) {
    return api.put(USER_API_ENDPOINTS.CHANGE_MY_PASSWORD, body);
  }

  await delay(260);
  const currentRecord = assertMockAuthenticated();

  if (!body.matKhauCu.trim() || !body.matKhauMoi.trim()) {
    throw new ApiError({
      status: 400,
      ma: 'ND03',
      thongBao: 'Vui lòng nhập đầy đủ mật khẩu hiện tại và mật khẩu mới.',
    });
  }

  if (body.matKhauCu !== currentRecord.matKhau) {
    throw new ApiError({
      status: 400,
      ma: 'MK01',
      thongBao: 'Mật khẩu hiện tại không chính xác.',
    });
  }

  if (body.matKhauMoi === currentRecord.matKhau) {
    throw new ApiError({
      status: 400,
      ma: 'MK02',
      thongBao: 'Mật khẩu mới phải khác mật khẩu hiện tại.',
    });
  }

  updateMockUserPasswordRecord(currentRecord.maNguoiDung, body.matKhauMoi);
  return { thongBao: 'Đổi mật khẩu thành công.' };
}

/**
 * 7. PUT /api/nguoi-dung/{ma}/mat-khau  (Admin dat lai mat khau cho nguoi dung - chi ADMIN)
 * Body: { matKhauMoi }
 */
export async function resetUserPassword(maNguoiDung, matKhauMoi) {
  const body = {
    matKhauMoi: matKhauMoi || '',
  };

  if (!USE_MOCK) {
    return api.put(USER_API_ENDPOINTS.ADMIN_RESET_PASSWORD(maNguoiDung), body);
  }

  await delay(260);
  assertMockAdmin();

  if (!body.matKhauMoi.trim()) {
    throw new ApiError({
      status: 400,
      ma: 'ND03',
      thongBao: 'Vui lòng nhập mật khẩu mới.',
    });
  }

  const existing = findMockUserById(maNguoiDung);
  if (!existing) {
    throw new ApiError({
      status: 404,
      ma: 'DL02',
      thongBao: 'Không tìm thấy người dùng cần đặt lại mật khẩu.',
    });
  }

  updateMockUserPasswordRecord(maNguoiDung, body.matKhauMoi);
  return {
    maNguoiDung: existing.maNguoiDung,
    thongBao: 'Đặt lại mật khẩu thành công.',
  };
}
