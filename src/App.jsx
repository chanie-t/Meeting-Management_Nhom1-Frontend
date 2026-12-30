import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './utils/authContext';
import { ROLES } from './utils/constants';
import AppLayout from './components/Layout/AppLayout';
import ProtectedRoute from './components/common/ProtectedRoute';
import LoginPage from './pages/LoginPage';
import ForbiddenPage from './pages/ForbiddenPage';
import HomePage from './pages/HomePage';
import PlaceholderPage from './pages/PlaceholderPage';
import NotFoundPage from './pages/NotFoundPage';

/**
 * Dinh tuyen (Routes) khop 100% Muc 5 - Danh_sach_API.md.
 * Bao ve toan bo trang ben trong bang ProtectedRoute (dang nhap + phan quyen theo vaiTro):
 *   - /nguoi-dung                                        : ADMIN
 *   - /cuoc-hop/tao, /cuoc-hop/:ma/sua, .../dat-phong,
 *     /phong-trong                                       : NGUOI_DAT_LICH tro len
 *   - /, /cuoc-hop/:ma, /phong-hop, /diem-danh           : Da dang nhap (NGUOI_THAM_DU tro len)
 */
export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/dang-nhap" element={<LoginPage />} />

          <Route
            element={
              <ProtectedRoute minRole={ROLES.NGUOI_THAM_DU}>
                <AppLayout />
              </ProtectedRoute>
            }
          >
            <Route path="/" element={<HomePage />} />

            <Route
              path="/cuoc-hop/tao"
              element={
                <ProtectedRoute minRole={ROLES.NGUOI_DAT_LICH}>
                  <PlaceholderPage
                    title="Tạo lịch họp mới"
                    stt="STT 8 (UC01, UC05)"
                    owner="TV5"
                    apiList="GET /api/nhan-vien, POST /api/cuoc-hop/kiem-tra-trung-lich, POST /api/cuoc-hop"
                  />
                </ProtectedRoute>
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
                <ProtectedRoute minRole={ROLES.NGUOI_DAT_LICH}>
                  <PlaceholderPage
                    title="Sửa lịch họp"
                    stt="STT 11 (UC02)"
                    owner="TV5"
                    apiList="PUT /api/cuoc-hop/{ma}"
                  />
                </ProtectedRoute>
              }
            />

            <Route
              path="/cuoc-hop/:ma/dat-phong"
              element={
                <ProtectedRoute minRole={ROLES.NGUOI_DAT_LICH}>
                  <PlaceholderPage
                    title="Đặt phòng cho cuộc họp"
                    stt="STT 10 (UC15, UC18, UC19)"
                    owner="TV4"
                    apiList="GET /api/phong-hop/trong, POST /api/cuoc-hop/{ma}/dat-phong"
                  />
                </ProtectedRoute>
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
                <ProtectedRoute minRole={ROLES.NGUOI_DAT_LICH}>
                  <PlaceholderPage
                    title="Xem phòng trống"
                    stt="STT 9 (UC13, UC18)"
                    owner="TV4"
                    apiList="GET /api/phong-hop/trong"
                  />
                </ProtectedRoute>
              }
            />

            <Route
              path="/nguoi-dung"
              element={
                <ProtectedRoute minRole={ROLES.ADMIN}>
                  <PlaceholderPage
                    title="Quản lý người dùng"
                    stt="STT 6 (UC29, UC30, UC31)"
                    owner="TV5"
                    apiList="GET/POST /api/nguoi-dung, PUT /api/nguoi-dung/{ma}/vai-tro"
                  />
                </ProtectedRoute>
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

            <Route path="/khong-co-quyen" element={<ForbiddenPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
