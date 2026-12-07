import api from './api'

// Mengambil daftar peminjaman berdasarkan parameter pencarian dan filter.
export async function getPeminjaman(params = {}) {
  const { data } = await api.get('/peminjaman', { params })
  return data
}

// Membuat transaksi peminjaman baru.
export async function createPeminjaman(payload) {
  const { data } = await api.post('/peminjaman', payload)
  return data
}

// Mencatat pengembalian alat berdasarkan ID peminjaman.
export async function kembalikanPeminjaman(id) {
  const { data } = await api.patch(`/peminjaman/${id}/kembali`)
  return data
}

// Mengambil detail transaksi peminjaman berdasarkan ID.
export async function getPeminjamanById(id) {
  const { data } = await api.get(`/peminjaman/${id}`)
  return data
}
