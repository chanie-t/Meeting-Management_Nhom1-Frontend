# Meeting Management – Nhóm 1 (Frontend)

Giao diện React + Vite cho hệ thống **Quản lý lịch họp & Đặt phòng – Nhóm 1**, kết nối Backend Spring Boot qua `/api`.

## 1. Cách chạy trên máy cá nhân
Yêu cầu: **Node.js 18+** (đã test trên Node 22).

```bash
npm install
npm run dev
```
Mở trình duyệt tại: **http://localhost:5173**

- Mọi request `/api/...` được `vite.config.js` tự động chuyển tiếp sang Backend tại `http://localhost:8080`.
- Mặc định đang bật chế độ dữ liệu giả (`VITE_USE_MOCK=true`) để test khung giao diện và chuyển vai trò thử (`ADMIN` / `NGUOI_DAT_LICH` / `NGUOI_THAM_DU`) khi Backend chưa chạy.
- Khi ghép với Backend thật: tạo file `.env` (copy từ `.env.example`) và đặt `VITE_USE_MOCK=false`.

## 2. Cấu trúc thư mục dùng chung (STT 3 – TV4)
- `src/styles/`:
  - `tokens.css`: Biến màu, font chữ, khoảng cách dùng chung toàn dự án.
  - `reset.css`: Chuẩn hóa trình duyệt & focus accessibility.
  - `layout.css`: Khung đầu trang (Header), menu trái (Sidebar), nội dung chính, chân trang (Footer) + responsive mobile.
  - `common.css`: CSS chuẩn cho Bảng (`.data-table`), Form (`.form-input`, `.form-select`, `.form-error`), Nút (`.btn-*`), Thông báo lỗi (`.alert-*`), Nhãn trạng thái (`.badge-*`), Modal (`.modal-*`).
- `src/components/Layout/`: `AppLayout`, `Header`, `Sidebar`, `Footer`.
- `src/components/common/`: `Alert`, `Button`, `DataTable`, `Modal`, `PageHeader`, `StatusBadge`.
- `src/services/apiClient.js`: Lớp gọi API chung (`credentials: 'include'`, tự gắn header `X-XSRF-TOKEN` từ cookie `XSRF-TOKEN`, chuẩn hóa lỗi `{ ma, thongBao }`).
- `src/utils/`:
  - `constants.js`: Map mã trạng thái CSDL & vai trò sang tiếng Việt, hàm kiểm tra quyền `hasMinRole`.
  - `dateTime.js`: Định dạng giờ Việt Nam `YYYY-MM-DDTHH:mm:ss` (không dùng `toISOString()`).
  - `authContext.jsx`: Quản lý phiên đăng nhập (`/api/toi`, `/api/dang-xuat`).
