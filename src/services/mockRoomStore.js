/**
 * mockRoomStore.js
 * Kho du lieu gia cho phong_hop (dung chung cho STT 7, STT 9, STT 10 khi VITE_USE_MOCK=true).
 * Ten truong khop 100% Danh_sach_API.md: maPhong, tenPhong, viTri, sucChua, moTa, trangThai.
 */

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
