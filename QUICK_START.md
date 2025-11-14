# 🚀 Quick Start - Deploy trong 5 phút

## Bước 1: Tạo Database (1 phút)

### Sử dụng Neon (Khuyến nghị - Free & Dễ nhất)

1. Truy cập: https://neon.tech
2. Click "Sign up" với GitHub
3. Click "Create a project"
   - Tên project: `testing-center`
   - Region: Chọn gần nhất (Singapore cho VN)
   - Click "Create project"
4. Copy **Connection String** (dạng: `postgresql://user:pass@host/database`)
   - Lưu lại để dùng ở bước sau

## Bước 2: Deploy lên Vercel (2 phút)

### Option A: 1-Click Deploy

1. Click nút này:

   [![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fbmnhat026%2FTestingCenter)

2. Đăng nhập Vercel bằng GitHub

3. Click "Create" để clone repository

4. Thêm Environment Variables:

   ```
   DATABASE_URL=postgresql://user:pass@host/database
   NEXTAUTH_SECRET=abc123xyz789....(ít nhất 32 ký tự)
   JWT_SECRET=xyz789abc123....(ít nhất 32 ký tự)
   NEXTAUTH_URL=https://your-app-name.vercel.app
   ```

   **Tạo secret keys:**
   - Vào: https://generate-secret.vercel.app/32
   - Copy cho NEXTAUTH_SECRET và JWT_SECRET

5. Click "Deploy"

### Option B: Qua Vercel Dashboard

1. Vào: https://vercel.com/new
2. Import repository: `bmnhat026/TestingCenter`
3. Thêm Environment Variables (như trên)
4. Deploy

## Bước 3: Setup Database Schema (1 phút)

Sau khi deploy xong:

1. Copy `DATABASE_URL` từ Vercel
2. Chạy trên máy local:

```bash
# Clone repo nếu chưa có
git clone https://github.com/bmnhat026/TestingCenter.git
cd TestingCenter

# Install dependencies
npm install

# Set DATABASE_URL
export DATABASE_URL="your-production-database-url-from-neon"

# Push schema to database
npx prisma db push
```

Hoặc dùng Neon Console:
1. Vào Neon Dashboard → SQL Editor
2. Copy nội dung từ `prisma/schema.prisma`
3. Generate SQL và chạy

## Bước 4: Truy cập App (30 giây)

1. Vào URL Vercel của bạn: `https://your-app.vercel.app`

2. Đăng ký tài khoản Admin:
   - Click "Đăng ký"
   - Chọn role: "Quản trị viên"
   - Điền thông tin và submit

3. Đăng nhập

4. Tạo bài thi đầu tiên!

## ✅ Xong!

App của bạn đã online tại: `https://your-app.vercel.app`

## 🎥 Kiểm tra Webcam/Microphone

- Webcam và Microphone chỉ hoạt động trên HTTPS
- Vercel tự động cung cấp SSL certificate
- Khi làm bài thi, cho phép truy cập camera/micro

## 📱 Share với người khác

Gửi link cho học viên:
```
https://your-app.vercel.app
```

Học viên có thể:
- Đăng ký tài khoản
- Xem danh sách bài thi
- Làm bài thi (nếu admin đã assign)

## ⚠️ Lưu ý

- **Free tier limits:**
  - Neon: 0.5 GB storage, 10 GB bandwidth/tháng
  - Vercel: 100 GB bandwidth/tháng

- **Webcam/Microphone:**
  - Chỉ hoạt động trên HTTPS (Vercel đã có sẵn)
  - Chỉ hoạt động trên Chrome/Edge/Safari desktop

- **Auto-deploy:**
  - Mỗi lần push code lên GitHub → Auto deploy

## 🆘 Troubleshooting

**Lỗi: "Cannot connect to database"**
- Kiểm tra `DATABASE_URL` có đúng không
- Vào Neon Dashboard kiểm tra database còn hoạt động

**Lỗi: "Prisma Client not found"**
- Vercel tự động chạy `prisma generate`
- Kiểm tra logs tại Vercel Dashboard

**Lỗi: "Authentication failed"**
- Kiểm tra `NEXTAUTH_URL` trùng với domain Vercel
- Đảm bảo secrets đủ dài (32+ ký tự)

**Webcam/Microphone không hoạt động**
- Chỉ hoạt động trên HTTPS
- Cần cho phép permissions trong browser
- Chỉ hỗ trợ desktop browsers

## 📚 Tài liệu chi tiết

- [DEPLOYMENT.md](./DEPLOYMENT.md) - Hướng dẫn deploy chi tiết
- [README.md](./README.md) - Tài liệu đầy đủ về project

---

**Chúc bạn deploy thành công! 🎉**
