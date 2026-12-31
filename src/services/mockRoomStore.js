/**
 * mockRoomStore.js
 * Kho du lieu gia cho phong_hop, han_che_dat_phong va cac luot dat_phong bo sung
 * (dung chung cho STT 7, STT 9, STT 10 khi VITE_USE_MOCK=true).
 * Ten truong khop 100% Danh_sach_API.md: maPhong, tenPhong, viTri, sucChua, moTa, trangThai.
 */

import { buildRelativeApiDateTime, parseApiDateTime } from '../utils/dateTime';
import { getAllMockMeetingRoomBookings } from './mockMeetingStore';

export const ROOM_STATUSES = ['HOAT_DONG', 'BAO_TRI', 'NGUNG_SU_DUNG'];

const INITIAL_ROOMS = [
  {
    maPhong: 1,
    tenPhong: 'Phòng họp A101',
    viTri: 'Tầng 1 - Tòa nhà A',
    sucChua: 8,
    moTa: 'TV 55 inch, bảng kính từ tính, phù hợp họp nhóm nhỏ.',
    trangThai: 'HOAT_DONG',
  },
  {
    maPhong: 2,
    tenPhong: 'Phòng họp A201',
    viTri: 'Tầng 2 - Tòa nhà A',
    sucChua: 12,
    moTa: 'Có cửa kính cách âm, máy chiếu Full HD và micro hội nghị.',
    trangThai: 'HOAT_DONG',
  },
  {
    maPhong: 3,
    tenPhong: 'Phòng họp A301',
    viTri: 'Tầng 3 - Tòa nhà A',
    sucChua: 16,
    moTa: 'Trang bị màn hình tương tác 75 inch, hệ thống họp trực tuyến.',
    trangThai: 'HOAT_DONG',
  },
  {
    maPhong: 4,
    tenPhong: 'Phòng họp B102',
    viTri: 'Tầng 1 - Tòa nhà B',
    sucChua: 6,
    moTa: 'Phòng trao đổi nhanh (huddle room), có bảng trắng di động.',
    trangThai: 'HOAT_DONG',
  },
  {
    maPhong: 5,
    tenPhong: 'Phòng họp B202',
    viTri: 'Tầng 2 - Tòa nhà B',
    sucChua: 20,
    moTa: 'Phòng đào tạo & review Sprint, 2 màn hình lớn, loa trần.',
    trangThai: 'HOAT_DONG',
  },
  {
    maPhong: 6,
    tenPhong: 'Phòng họp Ban Giám đốc',
    viTri: 'Tầng 5 - Tòa nhà A',
    sucChua: 14,
    moTa: 'Phòng họp cấp quản lý, hệ thống hội nghị truyền hình 4K.',
    trangThai: 'HOAT_DONG',
  },
  {
    maPhong: 7,
    tenPhong: 'Hội trường C101',
    viTri: 'Tầng 1 - Tòa nhà C',
    sucChua: 50,
    moTa: 'Phục vụ họp toàn công ty, sân khấu nhỏ, máy chiếu công suất lớn.',
    trangThai: 'HOAT_DONG',
  },
  {
    maPhong: 8,
    tenPhong: 'Phòng họp B304',
    viTri: 'Tầng 3 - Tòa nhà B',
    sucChua: 10,
    moTa: 'Đang bảo trì hệ thống điều hòa và thay mới cáp HDMI.',
    trangThai: 'BAO_TRI',
  },
  {
    maPhong: 9,
    tenPhong: 'Phòng họp A105',
    viTri: 'Tầng 1 - Tòa nhà A',
    sucChua: 8,
    moTa: 'Đang nâng cấp hệ thống cách âm.',
    trangThai: 'BAO_TRI',
  },
  {
    maPhong: 10,
    tenPhong: 'Phòng họp Cũ D01',
    viTri: 'Tầng 1 - Khu D',
    sucChua: 6,
    moTa: 'Đã chuyển đổi công năng sang kho lưu trữ thiết bị.',
    trangThai: 'NGUNG_SU_DUNG',
  },
];

let mockRooms = INITIAL_ROOMS.map((room) => ({ ...room }));
let nextRoomId = INITIAL_ROOMS.length + 1;

export function getMockRoomList() {
  return mockRooms.map((room) => ({ ...room }));
}

export function findMockRoomById(maPhong) {
  const id = Number(maPhong);
  const found = mockRooms.find((r) => r.maPhong === id);
  return found ? { ...found } : null;
}

export function findMockRoomByName(tenPhong, excludeMaPhong = null) {
  const normalized = (tenPhong || '').trim().toLowerCase();
  if (!normalized) return null;
  const excludeId = excludeMaPhong !== null ? Number(excludeMaPhong) : null;
  const found = mockRooms.find(
    (r) => r.tenPhong.trim().toLowerCase() === normalized && r.maPhong !== excludeId
  );
  return found ? { ...found } : null;
}

export function addMockRoom(data) {
  const newRoom = {
    maPhong: nextRoomId++,
    tenPhong: data.tenPhong,
    viTri: data.viTri,
    sucChua: data.sucChua,
    moTa: data.moTa || null,
    trangThai: data.trangThai || 'HOAT_DONG',
  };
  mockRooms = [newRoom, ...mockRooms];
  return { ...newRoom };
}

export function updateMockRoom(maPhong, data) {
  const id = Number(maPhong);
  let updated = null;
  mockRooms = mockRooms.map((room) => {
    if (room.maPhong !== id) return room;
    updated = {
      ...room,
      tenPhong: data.tenPhong,
      viTri: data.viTri,
      sucChua: data.sucChua,
      moTa: data.moTa || null,
      trangThai: data.trangThai,
    };
    return updated;
  });
  return updated ? { ...updated } : null;
}

export function deactivateMockRoom(maPhong) {
  const id = Number(maPhong);
  let updated = null;
  mockRooms = mockRooms.map((room) => {
    if (room.maPhong !== id) return room;
    updated = {
      ...room,
      trangThai: 'NGUNG_SU_DUNG',
    };
    return updated;
  });
  return updated ? { ...updated } : null;
}

// =========================================================================
// DU LIEU HAN CHE DAT PHONG (RB31) & LUOT DAT BO SUNG (RB28) - STT 9 & 10
// =========================================================================

// Mo phong bang han_che_dat_phong (maNguoiDung -> maPhong bi han che)
const MOCK_ROOM_RESTRICTIONS = [
  {
    maNguoiDung: 4, // Phan Van Phat (NGUOI_DAT_LICH)
    maPhong: 6, // Phong hop Ban Giam doc
    lyDo: 'Phòng họp Ban Giám đốc, chỉ cấp quản lý được đặt',
  },
  {
    maNguoiDung: 6, // Bui Hong Tuoi (NGUOI_DAT_LICH)
    maPhong: 6, // Phong hop Ban Giam doc
    lyDo: 'Phòng họp Ban Giám đốc, chỉ cấp quản lý được đặt',
  },
  {
    maNguoiDung: 6, // Bui Hong Tuoi (NGUOI_DAT_LICH)
    maPhong: 7, // Hoi truong C101
    lyDo: 'Nhiều lần đặt hội trường nhưng chưa xác nhận qua Phòng Hành chính',
  },
];

// Luot dat phong bo sung (ngoai mockMeetings) de test du cac ca bien US38.3:
// - Phong 2 (A201) ngay mai co 2 luot noi tiep 08:45-10:15 va 10:15-11:45 (test RB28 noi tiep)
// - Phong 4 (B102) ngay mai 09:00-10:30 trangThai DA_HUY / TU_GIAI_PHONG (khong chan lich)
// - Phong 1 (A101) ngay mai 14:00-16:00 DA_DAT (test khung gio chieu)
const EXTRA_MOCK_BOOKINGS = [
  {
    maDatPhong: 601,
    maCuocHop: null,
    maPhong: 2,
    thoiGianNhanPhong: buildRelativeApiDateTime(1, 8, 45),
    thoiGianTraPhong: buildRelativeApiDateTime(1, 10, 15),
    trangThai: 'DA_DAT',
    lyDoHuy: null,
  },
  {
    maDatPhong: 602,
    maCuocHop: null,
    maPhong: 2,
    thoiGianNhanPhong: buildRelativeApiDateTime(1, 10, 15),
    thoiGianTraPhong: buildRelativeApiDateTime(1, 11, 45),
    trangThai: 'DA_DAT',
    lyDoHuy: null,
  },
  {
    maDatPhong: 603,
    maCuocHop: null,
    maPhong: 4,
    thoiGianNhanPhong: buildRelativeApiDateTime(1, 9, 0),
    thoiGianTraPhong: buildRelativeApiDateTime(1, 10, 30),
    trangThai: 'DA_HUY',
    lyDoHuy: 'TU_GIAI_PHONG: Quá 15 phút không có người check-in',
  },
  {
    maDatPhong: 604,
    maCuocHop: null,
    maPhong: 1,
    thoiGianNhanPhong: buildRelativeApiDateTime(1, 14, 0),
    thoiGianTraPhong: buildRelativeApiDateTime(1, 16, 0),
    trangThai: 'DA_DAT',
    lyDoHuy: null,
  },
];

export function getMockRoomRestriction(maNguoiDung, maPhong) {
  const userId = Number(maNguoiDung);
  const roomId = Number(maPhong);
  return (
    MOCK_ROOM_RESTRICTIONS.find(
      (item) => item.maNguoiDung === userId && item.maPhong === roomId
    ) || null
  );
}

export function getAllActiveMockBookings() {
  const fromMeetings = getAllMockMeetingRoomBookings();
  return [...fromMeetings, ...EXTRA_MOCK_BOOKINGS].filter(
    (b) => b.trangThai === 'DA_DAT'
  );
}

/**
 * Mo phong 100% Stored Procedure sp_xem_phong_trong (US38 / STT 9):
 *   - Chi lay phong trangThai === 'HOAT_DONG' (RB22)
 *   - Loai phong co luot DA_DAT giao khoang: gioNhan < traCu VA gioTra > nhanCu (RB28)
 *     (tra dung luc luot sau nhan -> dau < va > nghiem ngat -> KHONG tinh trung)
 *   - Loc sucChua >= soNguoi (RB30) va viTri (khong phan biet hoa thuong)
 *   - Gan biHanChe, lyDoHanChe tu han_che_dat_phong (RB31)
 *   - Sap xep sucChua tang dan, cung sucChua theo tenPhong (tieng Viet)
 */
export function queryMockAvailableRooms({
  maNguoiDung = null,
  gioNhan,
  gioTra,
  soNguoi = null,
  viTri = '',
}) {
  const reqStart = parseApiDateTime(gioNhan);
  const reqEnd = parseApiDateTime(gioTra);
  const activeBookings = getAllActiveMockBookings();
  const normalizedLocation = (viTri || '').trim().toLowerCase();

  return mockRooms
    .filter((room) => room.trangThai === 'HOAT_DONG')
    .filter((room) => (soNguoi == null ? true : room.sucChua >= soNguoi))
    .filter((room) =>
      normalizedLocation
        ? (room.viTri || '').toLowerCase().includes(normalizedLocation)
        : true
    )
    .filter((room) => {
      const hasOverlap = activeBookings.some((booking) => {
        if (booking.maPhong !== room.maPhong) return false;
        const bookStart = parseApiDateTime(booking.thoiGianNhanPhong);
        const bookEnd = parseApiDateTime(booking.thoiGianTraPhong);
        if (!bookStart || !bookEnd) return false;
        return (
          reqStart.getTime() < bookEnd.getTime() &&
          reqEnd.getTime() > bookStart.getTime()
        );
      });
      return !hasOverlap;
    })
    .sort((a, b) => {
      if (a.sucChua !== b.sucChua) return a.sucChua - b.sucChua;
      return a.tenPhong.localeCompare(b.tenPhong, 'vi');
    })
    .map((room) => {
      const restriction = maNguoiDung
        ? getMockRoomRestriction(maNguoiDung, room.maPhong)
        : null;
      return {
        maPhong: room.maPhong,
        tenPhong: room.tenPhong,
        viTri: room.viTri,
        sucChua: room.sucChua,
        moTa: room.moTa,
        biHanChe: Boolean(restriction),
        lyDoHanChe: restriction ? restriction.lyDo : null,
      };
    });
}
