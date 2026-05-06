import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { useDarkMode } from '@/hooks/useDarkMode'

// Pages
import LandingPage from '@/pages/LandingPage'
import LoginPage from './pages/Loginpage'
import FormPengaduanPage from './pages/Formpengaduanpage '
import SuperAdminDashboard from './pages/SuperAdminDashboard'

// Placeholder while pages are being built
function ComingSoon({ page }) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-[var(--color-bg-primary)]">
      <div className="text-center">
        <div className="w-16 h-16 rounded-2xl bg-primary-100 dark:bg-primary-900 flex items-center justify-center mx-auto mb-4">
          <span className="text-2xl">🚧</span>
        </div>
        <h1 className="text-xl font-semibold text-[var(--color-text-primary)] mb-2">
          {page}
        </h1>
        <p className="text-[var(--color-text-secondary)] text-sm">
          Halaman ini sedang dalam pengembangan
        </p>
      </div>
    </div>
  )
}

function App() {
  // Initialize dark mode (reads from localStorage/system preference)
  useDarkMode()

  return (
    <BrowserRouter>
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: {
            background: 'var(--color-bg-card)',
            color: 'var(--color-text-primary)',
            border: '1px solid var(--color-border)',
            borderRadius: '10px',
            fontSize: '14px',
          },
        }}
      />

      <Routes>
        {/* Public routes */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/pengaduan" element={<FormPengaduanPage />} />
        <Route path="/konfirmasi" element={<ComingSoon page="Konfirmasi Pengaduan" />} />

        {/* Admin routes */}
        <Route path="/admin" element={<ComingSoon page="Dashboard Admin" />} />
        <Route path="/admin/pengaduan" element={<ComingSoon page="Daftar Pengaduan" />} />
        <Route path="/admin/pengaduan/:id" element={<ComingSoon page="Detail Pengaduan" />} />
        <Route path="/admin/kategori" element={<ComingSoon page="Manajemen Kategori" />} />
        <Route path="/admin/laporan" element={<ComingSoon page="Laporan & Rekapitulasi" />} />

        {/* Super Admin routes */}
        <Route path="/superadmin" element={<SuperAdminDashboard />} />
        <Route path="/superadmin/pengaduan" element={<ComingSoon page="Daftar Pengaduan" />} />
        <Route path="/superadmin/pengaduan/:id" element={<ComingSoon page="Detail Pengaduan" />} />
        <Route path="/superadmin/verifikasi" element={<ComingSoon page="Verifikasi & Pemeriksaan" />} />
        <Route path="/superadmin/pengguna" element={<ComingSoon page="Manajemen Pengguna" />} />
        <Route path="/superadmin/kategori" element={<ComingSoon page="Manajemen Kategori & Status" />} />
        <Route path="/superadmin/laporan" element={<ComingSoon page="Laporan & Rekapitulasi" />} />

        {/* Auth */}
        <Route path="/login" element={<LoginPage />} />

        {/* 404 */}
        <Route path="*" element={<ComingSoon page="404 — Halaman tidak ditemukan" />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
