# Testing Center - Hệ thống thi trực tuyến

Ứng dụng thi trực tuyến chuyên nghiệp với tính năng chống gian lận, chấm điểm tự động và cấp chứng nhận.

## 🚀 Demo / Preview Online

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fbmnhat026%2FTestingCenter)

**[📖 Hướng dẫn deploy chi tiết](./DEPLOYMENT.md)**

## Tính năng

### Dành cho học viên
- ✅ Đăng ký và đăng nhập tài khoản
- ✅ Điền thông tin cá nhân
- ✅ Xem danh sách bài thi
- ✅ Làm bài thi trắc nghiệm
- ✅ Tính giờ làm bài với đếm ngược
- ✅ Chống gian lận:
  - Full-screen bắt buộc
  - Phát hiện chuyển tab
  - Ghi hình qua webcam
  - Thu âm qua microphone
  - Capture và thông báo vi phạm
- ✅ Chấm điểm tự động
- ✅ Xem kết quả chi tiết
- 🔄 Cấp chứng nhận (đang phát triển)
- 🔄 Thu lệ phí thi (đang phát triển)

### Dành cho Admin
- ✅ Quản lý danh sách bài thi (tạo, sửa, xóa)
- ✅ Tạo câu hỏi trắc nghiệm (1 đáp án hoặc nhiều đáp án)
- ✅ Bật/tắt bài thi
- ✅ Dashboard thống kê tổng quan
- ✅ Xem số lượt thi
- 🔄 Quản lý học viên chi tiết
- 🔄 Theo dõi chi tiết quá trình thi
- 🔄 Nhận thông báo vi phạm
- 🔄 Dashboard báo cáo doanh thu

### Trải nghiệm
- ✅ Giao diện hiện đại, tối giản
- ✅ Tone màu đỏ chủ đạo trên nền trắng
- ✅ Responsive (tối ưu cho desktop)
- ✅ Tốc độ tải trang nhanh với Next.js 15

## Công nghệ sử dụng

- **Frontend**: Next.js 15, React 18, TypeScript
- **Styling**: Tailwind CSS
- **Database**: PostgreSQL với Prisma ORM
- **Authentication**: JWT
- **Media Recording**: MediaRecorder API
- **Icons**: React Icons
- **Charts**: Recharts

## Yêu cầu hệ thống

- Node.js 18+
- PostgreSQL 14+
- npm hoặc yarn

## Cài đặt

### 1. Clone repository

```bash
git clone <repository-url>
cd TestingCenter
```

### 2. Cài đặt dependencies

```bash
npm install
```

### 3. Cấu hình database

Tạo file `.env` từ `.env.example`:

```bash
cp .env.example .env
```

Cập nhật thông tin database trong `.env`:

```env
DATABASE_URL="postgresql://user:password@localhost:5432/testingcenter"
NEXTAUTH_SECRET="your-nextauth-secret-key-here"
NEXTAUTH_URL="http://localhost:3000"
JWT_SECRET="your-jwt-secret-key-here"
```

### 4. Khởi tạo database

```bash
# Tạo database migration
npx prisma migrate dev --name init

# Generate Prisma Client
npx prisma generate
```

### 5. (Tùy chọn) Seed dữ liệu mẫu

```bash
npx prisma db seed
```

### 6. Chạy ứng dụng

```bash
# Development mode
npm run dev

# Production build
npm run build
npm start
```

Truy cập: http://localhost:3000

## 🌐 Deploy lên Vercel (Production)

Để preview ứng dụng trực tuyến, xem hướng dẫn chi tiết tại: **[DEPLOYMENT.md](./DEPLOYMENT.md)**

### Quick Deploy (1-Click)

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fbmnhat026%2FTestingCenter)

**Các bước nhanh:**
1. Click nút "Deploy with Vercel" ở trên
2. Đăng nhập GitHub và cho phép Vercel
3. Tạo PostgreSQL database (khuyên dùng [Neon.tech](https://neon.tech) - free)
4. Thêm environment variables:
   - `DATABASE_URL` - Connection string từ Neon
   - `NEXTAUTH_SECRET` - Random string 32+ ký tự
   - `JWT_SECRET` - Random string 32+ ký tự
   - `NEXTAUTH_URL` - URL Vercel của bạn (vd: https://your-app.vercel.app)
5. Deploy và chờ 2-3 phút
6. Chạy database migration (xem DEPLOYMENT.md)
7. Truy cập app và đăng ký tài khoản admin!

## Cấu trúc thư mục

```
TestingCenter/
├── app/                      # Next.js App Router
│   ├── api/                  # API routes
│   │   ├── auth/            # Authentication APIs
│   │   ├── exams/           # Exam APIs
│   │   ├── exam-sessions/   # Exam session APIs
│   │   ├── violations/      # Violation tracking APIs
│   │   └── admin/           # Admin APIs
│   ├── auth/                # Auth pages (login, register)
│   ├── student/             # Student pages
│   ├── admin/               # Admin pages
│   ├── exam/                # Exam taking pages
│   ├── globals.css          # Global styles
│   ├── layout.tsx           # Root layout
│   └── page.tsx             # Homepage
├── components/              # React components
│   └── ui/                  # UI components
├── lib/                     # Utilities
│   ├── auth/               # Auth utilities
│   ├── utils/              # Helper functions
│   └── prisma.ts           # Prisma client
├── prisma/                 # Database schema
│   └── schema.prisma
├── public/                 # Static files
├── middleware.ts           # Next.js middleware
└── tailwind.config.ts      # Tailwind config
```

## Hướng dẫn sử dụng

### Đăng ký tài khoản

1. Truy cập trang chủ: http://localhost:3000
2. Click "Đăng ký"
3. Điền thông tin (email, mật khẩu, họ tên)
4. Chọn vai trò: Học viên hoặc Quản trị viên
5. Click "Đăng ký"

### Tạo bài thi (Admin)

1. Đăng nhập với tài khoản Admin
2. Vào Dashboard → Click "Tạo bài thi mới"
3. Điền thông tin bài thi:
   - Tên bài thi
   - Mô tả
   - Thời gian làm bài (phút)
   - Điểm đạt (%)
   - Giá (VND)
   - Cấu hình: Webcam, Microphone, Xáo trộn câu hỏi
4. Thêm câu hỏi:
   - Nội dung câu hỏi
   - Loại: Chọn 1 hoặc nhiều đáp án
   - Thêm các đáp án
   - Đánh dấu đáp án đúng
   - Điểm cho câu hỏi
5. Click "Lưu bài thi"

### Làm bài thi (Học viên)

1. Đăng nhập với tài khoản Học viên
2. Chọn bài thi từ Dashboard
3. Click "Bắt đầu làm bài"
4. Cho phép truy cập Webcam và Microphone (nếu yêu cầu)
5. Ứng dụng tự động chuyển sang chế độ toàn màn hình
6. Làm bài thi:
   - Chọn đáp án cho từng câu hỏi
   - Theo dõi thời gian còn lại
   - Không được chuyển tab hoặc thoát fullscreen
7. Click "Nộp bài" khi hoàn thành
8. Xem kết quả và điểm số

## Chống gian lận

Hệ thống tự động phát hiện và ghi nhận các hành vi vi phạm:

- **Tab Switch**: Phát hiện khi học viên chuyển sang tab khác
- **Fullscreen Exit**: Phát hiện khi thoát chế độ toàn màn hình
- **Webcam Recording**: Ghi hình toàn bộ quá trình thi
- **Audio Recording**: Thu âm trong suốt bài thi
- **Violation Alerts**: Cảnh báo ngay lập tức cho học viên và lưu vào hệ thống

## API Documentation

### Authentication

- `POST /api/auth/register` - Đăng ký tài khoản
- `POST /api/auth/login` - Đăng nhập
- `GET /api/auth/me` - Lấy thông tin user hiện tại

### Exams (Student)

- `GET /api/exams` - Lấy danh sách bài thi
- `GET /api/exams/:id` - Lấy chi tiết bài thi

### Exam Sessions

- `POST /api/exam-sessions` - Tạo phiên thi mới
- `PUT /api/exam-sessions` - Nộp bài thi
- `GET /api/exam-sessions/:id` - Lấy kết quả bài thi

### Violations

- `POST /api/violations` - Ghi nhận vi phạm

### Admin

- `GET /api/admin/exams` - Lấy tất cả bài thi
- `POST /api/admin/exams` - Tạo bài thi mới
- `PUT /api/admin/exams/:id` - Cập nhật bài thi
- `DELETE /api/admin/exams/:id` - Xóa bài thi

## Roadmap

- [ ] Tích hợp AI để phát hiện gian lận (face detection, object detection)
- [ ] Tính năng cấp chứng nhận PDF
- [ ] Tích hợp cổng thanh toán (VNPay, MoMo)
- [ ] Dashboard báo cáo chi tiết cho admin
- [ ] Quản lý học viên nâng cao
- [ ] Export kết quả thi ra Excel
- [ ] Tính năng review bài thi sau khi hoàn thành
- [ ] Mobile app support

## License

MIT

## Liên hệ

Nếu có bất kỳ câu hỏi nào, vui lòng tạo issue trên GitHub.
