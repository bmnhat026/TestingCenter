# Hướng dẫn Deploy Testing Center lên Vercel

## Bước 1: Chuẩn bị Database (PostgreSQL)

Bạn cần một PostgreSQL database. Có 3 lựa chọn miễn phí:

### Option A: Vercel Postgres (Khuyến nghị)
1. Truy cập: https://vercel.com/storage
2. Tạo Postgres Database
3. Copy connection string

### Option B: Neon (Free tier tốt)
1. Truy cập: https://neon.tech
2. Đăng ký tài khoản miễn phí
3. Tạo project mới
4. Copy connection string (có dạng: `postgresql://user:pass@host/db`)

### Option C: Supabase (Free tier tốt)
1. Truy cập: https://supabase.com
2. Tạo project mới
3. Vào Settings → Database
4. Copy connection string (Connection pooling - Transaction mode)

## Bước 2: Deploy lên Vercel

### Cách 1: Deploy qua Vercel Dashboard (Dễ nhất)

1. **Truy cập Vercel**
   - Vào: https://vercel.com
   - Đăng nhập bằng GitHub account

2. **Import Project**
   - Click "Add New..." → "Project"
   - Chọn repository: `bmnhat026/TestingCenter`
   - Click "Import"

3. **Configure Project**
   - Framework Preset: Next.js (tự động nhận diện)
   - Root Directory: `./`
   - Build Command: `prisma generate && next build` (đã có trong package.json)

4. **Thêm Environment Variables**
   Click "Environment Variables" và thêm:

   ```
   DATABASE_URL=postgresql://user:password@host:5432/database
   NEXTAUTH_SECRET=your-random-secret-at-least-32-characters-long
   NEXTAUTH_URL=https://your-app.vercel.app
   JWT_SECRET=your-jwt-secret-at-least-32-characters
   ```

   **Lưu ý**:
   - Thay `DATABASE_URL` bằng connection string từ bước 1
   - Generate secret keys bằng: https://generate-secret.vercel.app/32
   - `NEXTAUTH_URL` sẽ có dạng: `https://testing-center-xxx.vercel.app`

5. **Deploy**
   - Click "Deploy"
   - Chờ 2-3 phút để build

6. **Setup Database Schema**
   Sau khi deploy xong, vào project dashboard:
   - Click vào tab "Settings"
   - Chọn "Environment Variables"
   - Copy `DATABASE_URL`

   Chạy trên máy local:
   ```bash
   # Set DATABASE_URL tạm thời
   export DATABASE_URL="your-production-database-url"

   # Chạy migration
   npx prisma migrate deploy

   # Hoặc push schema trực tiếp
   npx prisma db push
   ```

### Cách 2: Deploy qua Vercel CLI

```bash
# Cài đặt Vercel CLI
npm i -g vercel

# Login
vercel login

# Deploy
vercel

# Theo hướng dẫn và điền environment variables khi được hỏi
```

## Bước 3: Tạo Admin Account đầu tiên

Sau khi deploy xong, truy cập website và:

1. Vào `/auth/register`
2. Đăng ký tài khoản với role "Admin"
3. Đăng nhập
4. Bắt đầu tạo bài thi!

## Bước 4: Tự động Deploy khi Push Code

Vercel tự động deploy mỗi khi bạn push code lên GitHub!

- **Main branch**: Deploy lên Production
- **Other branches**: Deploy lên Preview URL

## Environment Variables cần thiết

| Variable | Mô tả | Ví dụ |
|----------|-------|-------|
| `DATABASE_URL` | PostgreSQL connection string | `postgresql://user:pass@host/db` |
| `NEXTAUTH_SECRET` | Secret cho NextAuth (32+ chars) | `abcd1234...` |
| `NEXTAUTH_URL` | URL của app | `https://testing-center.vercel.app` |
| `JWT_SECRET` | Secret cho JWT tokens (32+ chars) | `xyz9876...` |

## Troubleshooting

### Lỗi: Prisma Client not found
```bash
# Trong Vercel project settings, thêm vào Build Command:
prisma generate && next build
```

### Lỗi: Database connection failed
- Kiểm tra `DATABASE_URL` có đúng không
- Đảm bảo database cho phép connection từ bên ngoài
- Với Neon/Supabase: Dùng Connection Pooling URL

### Lỗi: Authentication không hoạt động
- Kiểm tra `NEXTAUTH_URL` trùng với domain Vercel
- Đảm bảo `NEXTAUTH_SECRET` và `JWT_SECRET` đủ dài

## Giới hạn Free Tier

**Vercel Free Tier:**
- 100 GB bandwidth/tháng
- Unlimited deployments
- Unlimited preview deployments

**Neon Free Tier:**
- 0.5 GB storage
- 10 GB bandwidth/tháng
- 1 project

**Supabase Free Tier:**
- 500 MB database
- 5 GB bandwidth/tháng
- 2 organizations

## Sau khi Deploy

1. **Test ứng dụng:**
   - Đăng ký tài khoản
   - Tạo bài thi
   - Làm thử bài thi
   - Kiểm tra webcam/microphone permissions

2. **Chia sẻ URL:**
   - URL sẽ có dạng: `https://testing-center-xxx.vercel.app`
   - Có thể custom domain nếu muốn

3. **Monitor:**
   - Xem logs tại Vercel Dashboard
   - Theo dõi usage và errors

## Custom Domain (Tùy chọn)

1. Vào Vercel Project → Settings → Domains
2. Thêm domain của bạn (vd: `testingcenter.com`)
3. Cấu hình DNS theo hướng dẫn
4. Cập nhật `NEXTAUTH_URL` sang domain mới

---

**Lưu ý quan trọng:**
- Webcam/Microphone chỉ hoạt động trên HTTPS (Vercel tự động cung cấp SSL)
- Mobile app cần xin permissions riêng (hiện tại app tối ưu cho desktop)

**Hỗ trợ:**
- Nếu gặp vấn đề, kiểm tra Vercel logs
- Hoặc tạo issue trên GitHub repository
