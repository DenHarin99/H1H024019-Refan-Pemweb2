import axios from 'axios'

// Membaca API yang dipilih dari file .env
const apiAktif = import.meta.env.VITE_API_AKTIF || 'fiber'

// Daftar alamat API
const daftarAPI = {
  laravel: import.meta.env.VITE_API_LARAVEL,
  fiber: import.meta.env.VITE_API_FIBER,
}

// Memilih alamat API secara otomatis
const baseURL = daftarAPI[apiAktif]

if (!baseURL) {
  throw new Error(`Konfigurasi API "${apiAktif}" tidak ditemukan`)
}

const klien = axios.create({
  baseURL,
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  },
  timeout: 10000,
})

// Menambahkan token autentikasi
klien.interceptors.request.use((konfigurasi) => {
  const token = sessionStorage.getItem('token')

  if (token) {
    konfigurasi.headers.Authorization = `Bearer ${token}`
  }

  return konfigurasi
})

// Menangani respons error
klien.interceptors.response.use(
  (respons) => respons,
  (galat) => {
    if (
      galat.response &&
      galat.response.status === 401 &&
      !galat.config?.url?.includes('/auth/login')
    ) {
      sessionStorage.removeItem('token')
      window.location.href = '/login'
    }

    return Promise.reject(galat)
  }
)

export default klien