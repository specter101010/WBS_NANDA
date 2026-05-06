# Cara Pasang ke Project React Kamu

## 1. Install Axios (kalau belum)
```bash
npm install axios
npm install react-router-dom   # kalau belum ada
```

## 2. Tambah .env di ROOT project kamu
```
VITE_API_URL=http://localhost:3000/api
```

## 3. Copy folder-folder ini ke src/ project kamu
```
src/
├── api/           ← copy semua isinya
├── context/       ← copy semua isinya
├── hooks/         ← copy semua isinya
└── components/
    └── ProtectedRoute.jsx   ← copy file ini
```

## 4. Wrap App dengan AuthProvider di main.jsx
```jsx
import { BrowserRouter } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';

ReactDOM.createRoot(document.getElementById('root')).render(
  <BrowserRouter>
    <AuthProvider>
      <App />
    </AuthProvider>
  </BrowserRouter>
);
```

## 5. Proteksi halaman admin di App.jsx / router kamu
```jsx
import { ProtectedRoute, SuperAdminRoute } from './components/ProtectedRoute';

<Routes>
  {/* Halaman publik */}
  <Route path="/login" element={<LoginPage />} />

  {/* Halaman butuh login */}
  <Route element={<ProtectedRoute />}>
    <Route path="/dashboard" element={<DashboardPage />} />
    <Route path="/dashboard/pengaduan" element={<PengaduanPage />} />

    {/* Superadmin only */}
    <Route element={<SuperAdminRoute />}>
      <Route path="/dashboard/users" element={<ManajemenUser />} />
    </Route>
  </Route>
</Routes>
```

## 6. Pakai di komponen / halaman kamu

### Login
```jsx
import { useAuth } from '../hooks';

const { login, logout, user, isSuperAdmin } = useAuth();

// Login
await login(email, password);

// Logout
await logout();
```

### Fetch data (auto saat mount)
```jsx
import { useFetch } from '../hooks';
import { dashboardApi } from '../api';

const { data, loading, error, refetch } = useFetch(dashboardApi.getStats);
```

### Fetch data manual (dengan params / trigger)
```jsx
import { useApi } from '../hooks';
import { pengaduanApi } from '../api';

const { data, loading, execute } = useApi(pengaduanApi.getAll);

// Panggil kapan saja
const hasil = await execute({ status: 'Baru', page: 1 });
```

### Kirim form pengaduan (multipart)
```jsx
import { pengaduanApi } from '../api';

const formData = new FormData();
formData.append('kategori_id', '...');
formData.append('judul', '...');
formData.append('ktp', ktpFile);        // File object
formData.append('bukti', buktiFile1);   // bisa multiple

const res = await pengaduanApi.kirim(formData);
console.log(res.data.data.nomor_tiket);
```

### Update status pengaduan
```jsx
import { pengaduanApi } from '../api';

await pengaduanApi.updateStatus(id, {
  status: 'Diverifikasi',
  prioritas: 'Tinggi',
  assigned_to: userId,
  catatan: 'Laporan diterima dan sedang diverifikasi',
});
```

---

## Struktur file yang tersedia

| File | Fungsi |
|------|--------|
| `api/axios.js` | Instance axios + interceptor JWT otomatis + auto logout saat 401 |
| `api/auth.js` | Login, logout, me, ganti password, sesi |
| `api/pengaduan.js` | CRUD pengaduan + verifikasi |
| `api/dashboard.js` | Statistik, rekap bulanan/kategori/kota |
| `api/users.js` | Manajemen user |
| `api/master.js` | Kategori, kota, hero, pengaturan, notifikasi |
| `api/index.js` | Export semua api dari satu tempat |
| `context/AuthContext.jsx` | Global auth state (user, token, login, logout) |
| `hooks/useApi.js` | `useApi` (manual) dan `useFetch` (auto mount) |
| `hooks/useAuth.js` | Shortcut `useAuth` |
| `components/ProtectedRoute.jsx` | Guard route untuk admin dan superadmin |
