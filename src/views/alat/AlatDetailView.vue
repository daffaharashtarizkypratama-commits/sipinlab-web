<script setup>
import { onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { getAlatById } from '@/services/alatService'
import { getPeminjaman } from '@/services/peminjamanService'
import { pesanGalat } from '@/utils/errors'
import { formatTanggal } from '@/utils/format'
import StatusBadge from '@/components/base/StatusBadge.vue'
import EmptyState from '@/components/base/EmptyState.vue'
import BaseButton from '@/components/base/BaseButton.vue'
import AlertMessage from '@/components/base/AlertMessage.vue'

const route = useRoute()
const router = useRouter()

const alat = ref(null)
const riwayat = ref([])
const loading = ref(true)
const error = ref('')

async function muatDetail() {
  loading.value = true
  error.value = ''

  try {
    const dataAlat = await getAlatById(route.params.id)
    alat.value = dataAlat

    const dataPeminjaman = await getPeminjaman({
      search: dataAlat.kode,
      per_page: 100,
    })

    const daftar = dataPeminjaman.data ?? []

    riwayat.value = daftar.filter(
      (item) => String(item.alat?.id) === String(route.params.id),
    )
  } catch (err) {
    error.value = pesanGalat(err)
  } finally {
    loading.value = false
  }
}

onMounted(muatDetail)
</script>

<template>
  <div class="detail-page">
    <div class="detail-topbar">
      <div>
        <div class="breadcrumb">
          <button type="button" @click="router.push({ name: 'alat' })">
            Data Alat
          </button>
          <span>/</span>
          <span>Detail Alat</span>
        </div>

        <h1>Detail Alat</h1>
        <p class="text-muted">Informasi lengkap dan riwayat peminjaman alat.</p>
      </div>

      <div class="topbar-actions">
        <BaseButton
          variant="secondary"
          @click="router.push({ name: 'alat' })"
        >
          Kembali
        </BaseButton>

        <BaseButton
          v-if="alat"
          @click="router.push({ name: 'alat-ubah', params: { id: alat.id } })"
        >
          Ubah Alat
        </BaseButton>
      </div>
    </div>

    <AlertMessage v-if="error" type="danger" :message="error" />

    <div v-if="loading" class="card loading-card">
      <p class="text-muted">Memuat informasi alat...</p>
    </div>

    <template v-else-if="alat">
      <section class="card identity-card">
        <div class="identity-main">
          <div class="identity-icon">
            <span>AL</span>
          </div>

          <div class="identity-text">
            <span class="eyebrow">INFORMASI ALAT</span>
            <h2>{{ alat.nama }}</h2>
            <p>{{ alat.kode }}</p>
          </div>
        </div>

        <div class="identity-status">
          <span class="status-label">Kondisi alat</span>
          <StatusBadge :value="alat.kondisi" />
        </div>
      </section>

      <section class="stock-grid">
        <article class="card stock-card">
          <div class="stock-label">
            <span class="stock-icon total-icon">T</span>
            <span>Jumlah Total</span>
          </div>
          <strong class="stock-number">{{ alat.jumlah_total }}</strong>
          <span class="stock-description">Total unit alat</span>
        </article>

        <article class="card stock-card">
          <div class="stock-label">
            <span class="stock-icon available-icon">T</span>
            <span>Jumlah Tersedia</span>
          </div>
          <strong class="stock-number available-number">
            {{ alat.jumlah_tersedia }}
          </strong>
          <span class="stock-description">Unit siap digunakan</span>
        </article>

        <article class="card stock-card">
          <div class="stock-label">
            <span class="stock-icon borrowed-icon">P</span>
            <span>Jumlah Dipinjam</span>
          </div>
          <strong class="stock-number">
            {{ alat.jumlah_total - alat.jumlah_tersedia }}
          </strong>
          <span class="stock-description">Unit sedang dipinjam</span>
        </article>
      </section>

      <section class="card information-card">
        <div class="section-title">
          <div>
            <h2>Informasi Umum</h2>
            <p class="text-muted">Rincian identitas dan spesifikasi alat.</p>
          </div>
        </div>

        <div class="information-grid">
          <div class="information-item">
            <span>Kode Alat</span>
            <strong>{{ alat.kode }}</strong>
          </div>

          <div class="information-item">
            <span>Nama Alat</span>
            <strong>{{ alat.nama }}</strong>
          </div>

          <div class="information-item">
            <span>Kategori</span>
            <strong>{{ alat.kategori?.nama ?? '-' }}</strong>
          </div>

          <div class="information-item">
            <span>Merek</span>
            <strong>{{ alat.merek || '-' }}</strong>
          </div>

          <div class="information-item">
            <span>Lokasi Penyimpanan</span>
            <strong>{{ alat.lokasi || '-' }}</strong>
          </div>

          <div class="information-item">
            <span>Kondisi</span>
            <StatusBadge :value="alat.kondisi" />
          </div>

          <div class="information-item information-full">
            <span>Keterangan</span>
            <p>{{ alat.keterangan || 'Tidak ada keterangan untuk alat ini.' }}</p>
          </div>
        </div>
      </section>

      <section class="card history-card">
        <div class="section-title history-heading">
          <div>
            <h2>Riwayat Peminjaman</h2>
            <p class="text-muted">
              Catatan transaksi peminjaman alat {{ alat.nama }}.
            </p>
          </div>

          <span class="transaction-count">
            {{ riwayat.length }} transaksi
          </span>
        </div>

        <div v-if="riwayat.length" class="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Kode Peminjaman</th>
                <th>Nama Peminjam</th>
                <th>NIM</th>
                <th>Jumlah</th>
                <th>Tanggal Pinjam</th>
                <th>Rencana Kembali</th>
                <th>Tanggal Kembali</th>
                <th>Status</th>
              </tr>
            </thead>

            <tbody>
              <tr v-for="item in riwayat" :key="item.id">
                <td><strong>{{ item.kode }}</strong></td>
                <td>{{ item.nama_peminjam }}</td>
                <td>{{ item.nim }}</td>
                <td>{{ item.jumlah }} unit</td>
                <td>{{ formatTanggal(item.tanggal_pinjam) }}</td>
                <td>{{ formatTanggal(item.tanggal_kembali_rencana) }}</td>
                <td>{{ formatTanggal(item.tanggal_kembali) }}</td>
                <td>
                  <StatusBadge
                    :value="item.terlambat ? 'terlambat' : item.status"
                  />
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <EmptyState
          v-else
          title="Belum ada riwayat peminjaman"
          message="Belum terdapat transaksi peminjaman untuk alat ini."
        />
      </section>
    </template>
  </div>
</template>

<style scoped>
.detail-page {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
  max-width: 100%;
}

.detail-topbar {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: var(--space-4);
  margin-bottom: var(--space-2);
}

.detail-topbar h1 {
  margin: var(--space-3) 0 var(--space-1);
  font-size: var(--font-size-2xl);
}

.detail-topbar p {
  margin: 0;
}

.breadcrumb {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  color: var(--color-muted);
  font-size: var(--font-size-sm);
}

.breadcrumb button {
  padding: 0;
  border: 0;
  background: transparent;
  color: var(--color-primary);
  cursor: pointer;
  font: inherit;
}

.topbar-actions {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);
}

.card {
  padding: var(--space-5);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  background: var(--color-surface);
}

.loading-card {
  text-align: center;
  padding: var(--space-6);
}

.identity-card {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-4);
}

.identity-main {
  display: flex;
  align-items: center;
  gap: var(--space-4);
  min-width: 0;
}

.identity-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  flex: 0 0 56px;
  width: 56px;
  height: 56px;
  border-radius: var(--radius-lg);
  background: var(--color-primary-soft);
  color: var(--color-primary);
  font-weight: 800;
  font-size: var(--font-size-lg);
}

.identity-text {
  min-width: 0;
}

.eyebrow {
  color: var(--color-muted);
  font-size: var(--font-size-xs);
  font-weight: 700;
  letter-spacing: 0.08em;
}

.identity-text h2 {
  margin: var(--space-1) 0;
  font-size: var(--font-size-xl);
  overflow-wrap: anywhere;
}

.identity-text p {
  margin: 0;
  color: var(--color-muted);
  font-size: var(--font-size-sm);
}

.identity-status {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: var(--space-2);
}

.status-label {
  color: var(--color-muted);
  font-size: var(--font-size-xs);
}

.stock-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: var(--space-4);
}

.stock-card {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}

.stock-label {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  color: var(--color-muted);
  font-size: var(--font-size-sm);
}

.stock-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 30px;
  height: 30px;
  border-radius: var(--radius-md);
  font-size: var(--font-size-sm);
  font-weight: 800;
}

.total-icon {
  background: var(--color-info-soft);
  color: var(--color-info);
}

.available-icon {
  background: var(--color-success-soft);
  color: var(--color-success);
}

.borrowed-icon {
  background: var(--color-warning-soft);
  color: var(--color-warning);
}

.stock-number {
  font-size: var(--font-size-2xl);
  line-height: 1.2;
}

.available-number {
  color: var(--color-success);
}

.stock-description {
  color: var(--color-muted);
  font-size: var(--font-size-xs);
}

.section-title {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-3);
  margin-bottom: var(--space-4);
}

.section-title h2 {
  margin: 0 0 var(--space-1);
  font-size: var(--font-size-lg);
}

.section-title p {
  margin: 0;
  font-size: var(--font-size-sm);
}

.information-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: var(--space-5) var(--space-4);
}

.information-item {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--space-2);
  min-width: 0;
}

.information-item > span {
  color: var(--color-muted);
  font-size: var(--font-size-sm);
}

.information-item strong {
  overflow-wrap: anywhere;
}

.information-full {
  grid-column: 1 / -1;
  padding-top: var(--space-3);
  border-top: 1px solid var(--color-border);
}

.information-full p {
  margin: 0;
  line-height: 1.6;
}

.history-heading {
  margin-bottom: var(--space-4);
}

.transaction-count {
  flex-shrink: 0;
  padding: var(--space-2) var(--space-3);
  border-radius: var(--radius-md);
  background: var(--color-info-soft);
  color: var(--color-info);
  font-size: var(--font-size-sm);
  font-weight: 700;
}

.table-wrapper {
  overflow-x: auto;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
}

table {
  width: 100%;
  border-collapse: collapse;
  white-space: nowrap;
}

th,
td {
  padding: var(--space-3);
  border-bottom: 1px solid var(--color-border);
  text-align: left;
  font-size: var(--font-size-sm);
}

th {
  background: var(--color-background);
  color: var(--color-muted);
  font-weight: 700;
}

tbody tr:last-child td {
  border-bottom: 0;
}

tbody tr:hover {
  background: var(--color-background);
}

@media (max-width: 900px) {
  .information-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 640px) {
  .detail-topbar,
  .identity-card {
    align-items: flex-start;
    flex-direction: column;
  }

  .topbar-actions {
    width: 100%;
  }

  .stock-grid {
    grid-template-columns: 1fr;
  }

  .information-grid {
    grid-template-columns: 1fr;
  }

  .information-full {
    grid-column: auto;
  }

  .identity-status {
    align-items: flex-start;
  }

  .card {
    padding: var(--space-4);
  }

  .history-heading {
    align-items: flex-start;
    flex-direction: column;
  }
}
</style>
