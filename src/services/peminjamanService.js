import api from './api'

// Mengambil riwayat peminjaman berdasarkan parameter pencarian.
export async function getPeminjaman(params = {}) {
  const { data } = await api.get('/peminjaman', { params })
  return data
}
