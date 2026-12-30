import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './utils/authContext';
import AppLayout from './components/Layout/AppLayout';
import HomePage from './pages/HomePage';
import PlaceholderPage from './pages/PlaceholderPage';
import NotFoundPage from './pages/NotFoundPage';

/**
 * Dinh tuyen (Routes) khop 100% Muc 5 - Danh_sach_API.md.
 * TV4 va TV5 chi can thay PlaceholderPage bang trang that khi code tung STT.
 */
export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route
            path="/dang-nhap"
            element={
              <div style={{ maxWidth: 520, margin: '64px auto', padding: '0 16px' }}>
                <PlaceholderPage
                  title="Đăng nhập hệ thống"
                  stt="STT 5 (UC28)"
                  owner="TV5"
                  apiList="POST /api/dang-nhap, GET /api/toi"
                />
              </div>
            }
          />

          <Route element={<AppLayout />}>
            <Route path="/" element={<HomePage />} />
            <Route
              path="/cuoc-hop/tao"
              element={
                <PlaceholderPage
                  title="Tạo lịch họp mới"
                  stt="STT 8 (UC01, UC05)"
                  owner="TV5"
                  apiList="GET /api/nhan-vien, POST /api/cuoc-hop/kiem-tra-trung-lich, POST /api/cuoc-hop"
                />
              }
            />
            <Route
              path="/cuoc-hop/:ma"
              element={
                <PlaceholderPage
                  title="Chi tiết cuộc họp"
                  stt="STT 8 / 12 / 13"
                  owner="TV5 (kèm nút Hủy đặt phòng của TV4)"
                  apiList="GET /api/cuoc-hop/{ma}, POST /api/dat-phong/{ma}/huy, POST /api/cuoc-hop/{ma}/huy"
                />
              }
            />
            <Route
              path="/cuoc-hop/:ma/sua"
              element={
                <PlaceholderPage
                  title="Sửa lịch họp"
                  stt="STT 11 (UC02)"
                  owner="TV5"
                  apiList="PUT /api/cuoc-hop/{ma}"
                />
              }
            />
            <Route
              path="/cuoc-hop/:ma/dat-phong"
              element={
                <PlaceholderPage
                  title="Đặt phòng cho cuộc họp"
                  stt="STT 10 (UC15, UC18, UC19)"
                  owner="TV4"
                  apiList="GET /api/phong-hop/trong, POST /api/cuoc-hop/{ma}/dat-phong"
                />
              }
            />
            <Route
              path="/phong-hop"
              element={
                <PlaceholderPage
                  title="Quản lý phòng họp"
                  stt="STT 7 (UC14, UC17)"
                  owner="TV4"
                  apiList="GET/POST/PUT /api/phong-hop, POST /api/phong-hop/{ma}/ngung-su-dung"
                />
              }
            />
            <Route
              path="/phong-trong"
              element={
                <PlaceholderPage
                  title="Xem phòng trống"
                  stt="STT 9 (UC13, UC18)"
                  owner="TV4"
                  apiList="GET /api/phong-hop/trong"
                />
              }
            />
            <Route
              path="/nguoi-dung"
              element={
                <PlaceholderPage
                  title="Quản lý người dùng"
                  stt="STT 6 (UC29, UC30, UC31)"
                  owner="TV5"
                  apiList="GET/POST /api/nguoi-dung, PUT /api/nguoi-dung/{ma}/vai-tro"
                />
              }
            />
            <Route
              path="/diem-danh"
              element={
                <PlaceholderPage
                  title="Điểm danh QR (Check-in / Check-out)"
                  stt="STT 14 (UC10, UC11, UC12)"
                  owner="TV5"
                  apiList="POST /api/diem-danh/check-in, POST /api/diem-danh/check-out"
                />
              }
            />
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
