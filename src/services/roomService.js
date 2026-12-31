/**
 * roomService.js
 * Xu ly 5 API cua STT 7 - Quan ly phong hop (UC14, UC17) theo Danh_sach_API.md:
 *   1. GET  /api/phong-hop                    (Da dang nhap)
 *   2. GET  /api/phong-hop/{ma}               (Da dang nhap)
 *   3. POST /api/phong-hop                    (ADMIN)
 *   4. PUT  /api/phong-hop/{ma}               (ADMIN)
 *   5. POST /api/phong-hop/{ma}/ngung-su-dung (ADMIN)
 *
 * Khi VITE_USE_MOCK=false: goi thang API that qua apiClient (gui cookie phien + X-XSRF-TOKEN).
 * Khi VITE_USE_MOCK=true:  dung mockRoomStore.js va mo phong du ma loi PH01, PH02, DL02, Q01, Q02.
 */

import { api, ApiError, USE_MOCK } from './apiClient';
import { hasMinRole, ROLES } from '../utils/constants';
import { parseApiDateTime } from '../utils/dateTime';
import { getMockSessionUser } from './mockUserStore';
import {
  addMockRoom,
  deactivateMockRoom,
  findMockRoomById,
  findMockRoomByName,
  getMockRoomList,
  queryMockAvailableRooms,
  ROOM_STATUSES,
  updateMockRoom,
} from './mockRoomStore';

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function assertMockLoggedIn() {
  const sessionUser = getMockSessionUser();
  if (!sessionUser) {
    throw new ApiError({
      status: 401,
      ma: 'Q01',
      thongBao: 'Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.',
    });
  }
  return sessionUser;
}

function assertMockAdmin() {
  const sessionUser = assertMockLoggedIn();
  if (sessionUser.vaiTro !== ROLES.ADMIN) {
    throw new ApiError({
      status: 403,
      ma: 'Q02',
      thongBao: 'Chỉ Quản trị viên mới có quyền thêm, sửa hoặc ngừng sử dụng phòng họp.',
    });
  }
  return sessionUser;
}

function normalizeRoomPayload(payload) {
  const tenPhong = (payload.tenPhong || '').trim();
  const viTri = (payload.viTri || '').trim();
  const rawCapacity = payload.sucChua;
  const sucChua =
    rawCapacity === '' || rawCapacity === null || rawCapacity === undefined
      ? NaN
      : Number(rawCapacity);
  const moTaTrimmed = (payload.moTa || '').trim();
  const moTa = moTaTrimmed ? moTaTrimmed : null;
  const trangThai = payload.trangThai || 'HOAT_DONG';

  return { tenPhong, viTri, sucChua, moTa, trangThai };
}

function validateMockRoomPayload(body, excludeMaPhong = null) {
  if (!body.tenPhong || !body.viTri) {
    throw new ApiError({
      status: 400,
      ma: 'PH02',
      thongBao: 'Vui lòng nhập đầy đủ tên phòng và vị trí phòng họp.',
    });
  }

  if (body.tenPhong.length > 100) {
    throw new ApiError({
      status: 400,
      ma: 'PH02',
      thongBao: 'Tên phòng họp không được vượt quá 100 ký tự.',
    });
  }

  if (body.viTri.length > 150) {
    throw new ApiError({
      status: 400,
      ma: 'PH02',
      thongBao: 'Vị trí phòng họp không được vượt quá 150 ký tự.',
    });
  }

  if (!Number.isInteger(body.sucChua) || body.sucChua <= 0) {
    throw new ApiError({
      status: 400,
      ma: 'PH02',
      thongBao: 'Sức chứa phòng họp phải là số nguyên lớn hơn 0.',
    });
  }

  if (body.moTa && body.moTa.length > 500) {
    throw new ApiError({
      status: 400,
      ma: 'PH02',
      thongBao: 'Mô tả tiện ích không được vượt quá 500 ký tự.',
    });
  }

  if (!ROOM_STATUSES.includes(body.trangThai)) {
    throw new ApiError({
      status: 400,
      ma: 'PH02',
      thongBao: 'Trạng thái phòng họp không hợp lệ.',
    });
  }

  if (findMockRoomByName(body.tenPhong, excludeMaPhong)) {
    throw new ApiError({
      status: 409,
      ma: 'PH01',
      thongBao: `Tên phòng "${body.tenPhong}" đã tồn tại trong hệ thống. Vui lòng chọn tên khác.`,
    });
  }
}

/**
 * GET /api/phong-hop
 */
export async function getRooms() {
  if (!USE_MOCK) {
    return api.get('/api/phong-hop');
  }

  await delay(200);
  assertMockLoggedIn();
  return getMockRoomList();
}

/**
 * GET /api/phong-hop/{ma}
 */
export async function getRoomById(maPhong) {
  if (!USE_MOCK) {
    return api.get(`/api/phong-hop/${maPhong}`);
  }

  await delay(140);
  assertMockLoggedIn();

  const room = findMockRoomById(maPhong);
  if (!room) {
    throw new ApiError({
      status: 404,
      ma: 'DL02',
      thongBao: 'Không tìm thấy thông tin phòng họp.',
    });
  }
  return room;
}

/**
 * POST /api/phong-hop
 * Body: { tenPhong, viTri, sucChua, moTa, trangThai }
 */
export async function createRoom(payload) {
  const body = normalizeRoomPayload(payload);

  if (!USE_MOCK) {
    return api.post('/api/phong-hop', body);
  }

  await delay(260);
  assertMockAdmin();
  validateMockRoomPayload(body, null);
  return addMockRoom(body);
}

/**
 * PUT /api/phong-hop/{ma}
 * Body: { tenPhong, viTri, sucChua, moTa, trangThai }
 */
export async function updateRoom(maPhong, payload) {
  const body = normalizeRoomPayload(payload);

  if (!USE_MOCK) {
    return api.put(`/api/phong-hop/${maPhong}`, body);
  }

  await delay(260);
  assertMockAdmin();

  const existing = findMockRoomById(maPhong);
  if (!existing) {
    throw new ApiError({
      status: 404,
      ma: 'DL02',
      thongBao: 'Không tìm thấy phòng họp cần cập nhật.',
    });
  }

  validateMockRoomPayload(body, maPhong);
  return updateMockRoom(maPhong, body);
}

/**
 * POST /api/phong-hop/{ma}/ngung-su-dung
 * "Xoa" phong = doi trangThai sang NGUNG_SU_DUNG, khong xoa dong.
 */
export async function deactivateRoom(maPhong) {
  if (!USE_MOCK) {
    return api.post(`/api/phong-hop/${maPhong}/ngung-su-dung`);
  }

  await delay(240);
  assertMockAdmin();

  const existing = findMockRoomById(maPhong);
  if (!existing) {
    throw new ApiError({
      status: 404,
      ma: 'DL02',
      thongBao: 'Không tìm thấy phòng họp cần ngừng sử dụng.',
    });
  }

  return deactivateMockRoom(maPhong);
}

/**
 * GET /api/phong-hop/trong?gioNhan=&gioTra=&soNguoi=&viTri= (STT 9 - UC13, UC18)
 * - Quyen: NGUOI_DAT_LICH tro len (ADMIN, NGUOI_DAT_LICH)
 * - gioNhan, gioTra bat buoc, dinh dang "YYYY-MM-DDTHH:mm:ss" (gio VN, KHONG co Z)
 * - soNguoi (tinh ca nguoi tao) va viTri co the bo trong
 * - Tra: [{ maPhong, tenPhong, viTri, sucChua, moTa, biHanChe, lyDoHanChe }]
 * - Loi khung gio / so nguoi: 400 PT01
 */
export async function getAvailableRooms({ gioNhan, gioTra, soNguoi = '', viTri = '' } = {}) {
  const startStr = (gioNhan || '').trim();
  const endStr = (gioTra || '').trim();
  const locationStr = (viTri || '').trim();
  const hasCapacity = soNguoi !== '' && soNguoi !== null && soNguoi !== undefined;
  const parsedCapacity = hasCapacity ? Number(soNguoi) : null;

  if (!USE_MOCK) {
    const params = new URLSearchParams();
    if (startStr) params.set('gioNhan', startStr);
    if (endStr) params.set('gioTra', endStr);
    if (hasCapacity) params.set('soNguoi', String(soNguoi).trim());
    if (locationStr) params.set('viTri', locationStr);
    return api.get(`/api/phong-hop/trong?${params.toString()}`);
  }

  await delay(220);
  const sessionUser = assertMockLoggedIn();
  if (!hasMinRole(sessionUser.vaiTro, ROLES.NGUOI_DAT_LICH)) {
    throw new ApiError({
      status: 403,
      ma: 'Q02',
      thongBao: 'Chỉ Người đặt lịch hoặc Quản trị viên mới có quyền tra cứu phòng trống.',
    });
  }

  // UC13 ngoai le 4a (khop sp_xem_phong_trong)
  const startDate = parseApiDateTime(startStr);
  const endDate = parseApiDateTime(endStr);
  if (!startDate || !endDate || endDate.getTime() <= startDate.getTime()) {
    throw new ApiError({
      status: 400,
      ma: 'PT01',
      thongBao:
        'Vui lòng nhập đầy đủ khung giờ và đảm bảo thời gian trả phòng lớn hơn thời gian nhận phòng',
    });
  }

  // UC13 ngoai le 4b (khop sp_xem_phong_trong)
  if (hasCapacity && (!Number.isInteger(parsedCapacity) || parsedCapacity <= 0)) {
    throw new ApiError({
      status: 400,
      ma: 'PT01',
      thongBao: 'Sức chứa tối thiểu phải là số nguyên dương lớn hơn 0',
    });
  }

  return queryMockAvailableRooms({
    maNguoiDung: sessionUser.maNguoiDung,
    gioNhan: startStr,
    gioTra: endStr,
    soNguoi: parsedCapacity,
    viTri: locationStr,
  });
}
