import Link from 'next/link'
import { FaUserGraduate, FaUserShield, FaClipboardList, FaAward } from 'react-icons/fa'

export default function Home() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-primary-50 to-white">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-2">
              <FaClipboardList className="text-primary-600 text-3xl" />
              <h1 className="text-2xl font-bold text-primary-600">Testing Center</h1>
            </div>
            <div className="flex space-x-4">
              <Link href="/auth/login" className="btn-outline">
                Đăng nhập
              </Link>
              <Link href="/auth/register" className="btn-primary">
                Đăng ký
              </Link>
            </div>
          </div>
        </nav>
      </header>

      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center">
          <h2 className="text-5xl font-bold text-gray-900 mb-6">
            Hệ thống thi trực tuyến
            <span className="text-primary-600"> chuyên nghiệp</span>
          </h2>
          <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
            Nền tảng thi trực tuyến hiện đại với công nghệ chống gian lận tiên tiến,
            chấm điểm tự động và cấp chứng nhận ngay lập tức
          </p>
          <div className="flex justify-center space-x-4">
            <Link href="/auth/register" className="btn-primary text-lg px-8 py-3">
              Bắt đầu ngay
            </Link>
            <Link href="#features" className="btn-outline text-lg px-8 py-3">
              Tìm hiểu thêm
            </Link>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <h3 className="text-3xl font-bold text-center text-gray-900 mb-12">
          Tính năng nổi bật
        </h3>
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
          <FeatureCard
            icon={<FaUserGraduate className="text-4xl text-primary-600" />}
            title="Dành cho học viên"
            description="Giao diện thân thiện, làm bài thi dễ dàng với nhiều tính năng hỗ trợ"
          />
          <FeatureCard
            icon={<FaUserShield className="text-4xl text-primary-600" />}
            title="Chống gian lận"
            description="Giám sát qua webcam, microphone, phát hiện chuyển tab và hành vi bất thường"
          />
          <FeatureCard
            icon={<FaClipboardList className="text-4xl text-primary-600" />}
            title="Chấm điểm tự động"
            description="Hệ thống chấm điểm chính xác và hiển thị kết quả ngay lập tức"
          />
          <FeatureCard
            icon={<FaAward className="text-4xl text-primary-600" />}
            title="Cấp chứng nhận"
            description="Nhận chứng nhận điện tử ngay sau khi hoàn thành bài thi"
          />
        </div>
      </section>

      {/* Role Selection */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <h3 className="text-3xl font-bold text-center text-gray-900 mb-12">
          Bạn là ai?
        </h3>
        <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
          <Link href="/auth/register?role=student" className="card hover:shadow-xl transition-shadow cursor-pointer group">
            <div className="text-center">
              <FaUserGraduate className="text-6xl text-primary-600 mx-auto mb-4 group-hover:scale-110 transition-transform" />
              <h4 className="text-2xl font-bold text-gray-900 mb-2">Học viên</h4>
              <p className="text-gray-600">
                Đăng ký tài khoản để tham gia các bài thi và nhận chứng nhận
              </p>
            </div>
          </Link>
          <Link href="/auth/register?role=admin" className="card hover:shadow-xl transition-shadow cursor-pointer group">
            <div className="text-center">
              <FaUserShield className="text-6xl text-primary-600 mx-auto mb-4 group-hover:scale-110 transition-transform" />
              <h4 className="text-2xl font-bold text-gray-900 mb-2">Quản trị viên</h4>
              <p className="text-gray-600">
                Quản lý bài thi, học viên và theo dõi kết quả thi
              </p>
            </div>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-8 mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p>&copy; 2024 Testing Center. All rights reserved.</p>
        </div>
      </footer>
    </main>
  )
}

function FeatureCard({
  icon,
  title,
  description,
}: {
  icon: React.ReactNode
  title: string
  description: string
}) {
  return (
    <div className="card text-center hover:shadow-xl transition-shadow">
      <div className="flex justify-center mb-4">{icon}</div>
      <h4 className="text-xl font-bold text-gray-900 mb-2">{title}</h4>
      <p className="text-gray-600">{description}</p>
    </div>
  )
}
