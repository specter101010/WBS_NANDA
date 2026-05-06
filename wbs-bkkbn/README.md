# Frontend API Integration — WBS BKKBN Sumsel

## Install axios di project frontend

```powershell
cd path-ke-project-frontend
pnpm add axios
```

## File yang perlu di-copy ke project frontend kamu

Copy folder `src/services/` ke project frontend kamu:

```
src/
├── services/
│   ├── api.ts              ← API client (axios instance + interceptors)
│   ├── authService.js      ← Login, logout, me
│   ├── pengaduanService.js ← Submit, track, admin CRUD
│   ├── verifikasiService.js← Checklist, catatan
│   ├── dashboardService.js ← Stats, trend
│   └── index.js            ← Rekap, Users, Kategori, Hero, Notifikasi, Profil, Settings, Kota
```

## File halaman yang sudah di-update

```
src/
├── pages/
│   ├── LoginPage.jsx         ← Sudah pakai authService (bukan dummy lagi)
│   └── FormPengaduanPage.jsx ← Sudah pakai pengaduanService (real upload + submit)
```

## Environment Variable

Buat file `.env` di root project frontend:

```env
VITE_API_URL=http://localhost:5000/api
```

## Perubahan utama dari versi dummy:

### LoginPage.jsx
- Import `authService` bukan hardcoded credentials
- `handleLogin` → panggil `authService.login(email, password)`
- Token disimpan di localStorage otomatis
- Error handling dari response backend

### FormPengaduanPage.jsx
- Import `pengaduanService`, `kategoriService`, `kotaService`
- `useEffect` fetch kategori & kota dari API (bukan hardcoded)
- `submit()` → upload KTP dulu → upload bukti → submit pengaduan
- Nomor tiket dari response backend (bukan random)
- Email notifikasi dikirim otomatis oleh backend

### Halaman Admin (SuperAdminDashboard, SemuaPengaduanPagess, VerifikasiPage, RekapLaporanPage, ProfilPage)
- Tinggal ganti import dummy data → pakai service functions
- Pattern yang sama: `useEffect` → fetch data → set state
- Contoh:

```jsx
// SEBELUM (dummy):
const [data, setData] = useState(DUMMY_PENGADUAN)

// SESUDAH (API):
import { pengaduanService } from '@/services/pengaduanService'

const [data, setData] = useState([])
const [loading, setLoading] = useState(true)

useEffect(() => {
  pengaduanService.getAll({ page: 1, limit: 10 })
    .then(res => setData(res.data))
    .catch(console.error)
    .finally(() => setLoading(false))
}, [])
```

## Cara update halaman admin yang belum di-update

Untuk setiap halaman admin, pattern-nya sama:

1. Import service yang sesuai
2. Ganti `useState(DUMMY_DATA)` → `useState([])`
3. Tambah `useEffect` untuk fetch dari API
4. Ganti handler CRUD (create/update/delete) → panggil service
5. Tambah loading state & error handling

Contoh lengkap untuk panel pengguna:

```jsx
// Di PanelPengguna:
import { usersService } from '@/services/index'

const [users, setUsers] = useState([])
const [loading, setLoading] = useState(true)

useEffect(() => {
  loadUsers()
}, [])

const loadUsers = async () => {
  try {
    const res = await usersService.getAll()
    setUsers(res.data)
  } catch (err) { console.error(err) }
  finally { setLoading(false) }
}

const save = async () => {
  try {
    if (editUser) {
      await usersService.update(editUser.id, form)
    } else {
      await usersService.create({ ...form, password: 'defaultpass123' })
    }
    setModalOpen(false)
    loadUsers() // refresh data
  } catch (err) {
    alert(err.response?.data?.message || 'Gagal menyimpan')
  }
}

const confirmDelete = async () => {
  try {
    await usersService.remove(deleteTarget.id)
    setDeleteTarget(null)
    loadUsers()
  } catch (err) {
    alert(err.response?.data?.message || 'Gagal menghapus')
  }
}
```
