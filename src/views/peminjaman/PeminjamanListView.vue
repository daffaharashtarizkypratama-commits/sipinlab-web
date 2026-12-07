<script setup>
import { onMounted, reactive, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useToastStore } from '@/stores/toast'
import { getPeminjaman, kembalikanPeminjaman } from '@/services/peminjamanService'
import { pesanGalat } from '@/utils/errors'
import { formatTanggal } from '@/utils/format'
import AppIcon from '@/components/base/AppIcon.vue'
import BaseButton from '@/components/base/BaseButton.vue'
import BaseInput from '@/components/base/BaseInput.vue'
import StatusBadge from '@/components/base/StatusBadge.vue'
import PaginationBar from '@/components/base/PaginationBar.vue'
import EmptyState from '@/components/base/EmptyState.vue'
import AlertMessage from '@/components/base/AlertMessage.vue'

const router = useRouter()
const toast = useToastStore()

const tabs = [
  { value: '', label: 'Semua' },
  { value: 'dipinjam', label: 'Dipinjam' },
  { value: 'terlambat', label: 'Terlambat' },
  { value: 'dikembalikan', label: 'Dikembalikan' },
]

const daftar = ref([])
const meta = ref({ current_page: 1, last_page: 1, from: 0, to: 0, total: 0 })

const filter = reactive({
  status: '',
  search: '',
  page: 1,
})

const loading = ref(false)
const galat = ref('')
const prosesId = ref(null)

async function muat() {
  loading.value = true
  galat.value = ''

  try {
    const hasil = await getPeminjaman({ ...filter, per_page: 8 })
    daftar.value = hasil.data
    meta.value = hasil.meta
  } catch (error) {
    galat.value = pesanGalat(error)
  } finally {
    loading.value = false
  }
}

function pilihTab(status) {
  filter.status = status
  filter.page = 1
  muat()
}

let penunda

watch(
  () => filter.search,
  () => {
    clearTimeout(penunda)
    penunda = setTimeout(() => {
      filter.page = 1
      muat()
    }, 400)
  },
)

function gantiHalaman(halaman) {
  filter.page = halaman
  muat()
}

function hitungTerlambat(p) {
  if (p.status !== 'dipinjam' || !p.tanggal_kembali_rencana) return 0

  const tanggalRencana = new Date(`${p.tanggal_kembali_rencana}T00:00:00`)
  const hariIni = new Date()
  hariIni.setHours(0, 0, 0, 0)

  const selisih = hariIni.getTime() - tanggalRencana.getTime()
  return Math.max(0, Math.floor(selisih / (1000 * 60 * 60 * 24)))
}

function bukaBukti(p) {
  router.push({
    name: 'peminjaman-bukti',
    params: { id: p.id },
  })
}

async function unduhCsv() {
  try {
    const seluruhData = []
    let halaman = 1
    let halamanTerakhir = 1

    do {
      const hasil = await getPeminjaman({
        status: filter.status,
        search: filter.search,
        page: halaman,
        per_page: 100,
      })

      seluruhData.push(...hasil.data)
      halamanTerakhir = hasil.meta.last_page
      halaman += 1
    } while (halaman <= halamanTerakhir)

    if (seluruhData.length === 0) {
      toast.error('Tidak ada data peminjaman untuk diekspor.')
      return
    }

    const kolom = [
      'Kode',
      'Nama Peminjam',
      'NIM',
      'Nama Alat',
      'Jumlah',
      'Tanggal Pinjam',
      'Rencana Kembali',
      'Tanggal Dikembalikan',
      'Status',
      'Terlambat (hari)',
    ]

    const escapeCsv = (nilai) => {
      const teks = String(nilai ?? '')
      return `"${teks.replace(/"/g, '""')}"`
    }

    const baris = seluruhData.map((p) => [
      p.kode,
      p.nama_peminjam,
      p.nim,
      p.alat?.nama ?? '-',
      p.jumlah,
      p.tanggal_pinjam,
      p.tanggal_kembali_rencana,
      p.tanggal_kembali ?? '-',
      p.status,
      hitungTerlambat(p),
    ])

    const isiCsv = [
      kolom.map(escapeCsv).join(','),
      ...baris.map((barisData) => barisData.map(escapeCsv).join(',')),
    ].join('\r\n')

    const blob = new Blob(['\uFEFF' + isiCsv], {
      type: 'text/csv;charset=utf-8;',
    })

    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    const tanggal = new Date().toISOString().slice(0, 10)

    link.href = url
    link.download = `daftar-peminjaman-${filter.status || 'semua'}-${tanggal}.csv`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)

    toast.success(`${seluruhData.length} data peminjaman berhasil diekspor.`)
  } catch (error) {
    toast.error(pesanGalat(error))
  }
}

async function kembalikan(p) {
  const konfirmasi = confirm(
    `Catat pengembalian ${p.jumlah} unit ${p.alat?.nama ?? 'alat'} dari ${p.nama_peminjam}?`,
  )

  if (!konfirmasi) return

  prosesId.value = p.id

  try {
    const hasil = await kembalikanPeminjaman(p.id)
    toast.success(hasil.message)
    await muat()
  } catch (error) {
    toast.error(pesanGalat(error))
  } finally {
    prosesId.value = null
  }
}

onMounted(muat)
</script>

<template>
  <div>
    <div class="page-header">
      <div>
        <h1>Peminjaman</h1>
        <p>Catat dan pantau peminjaman alat laboratorium.</p>
      </div>

      <BaseButton @click="router.push('/peminjaman/tambah')">
        <AppIcon name="plus" :size="18" />
        Catat Peminjaman
      </BaseButton>
    </div>

    <section class="card">
      <div class="toolbar">
        <div class="tabs" role="tablist" aria-label="Filter status peminjaman">
          <button
            v-for="tab in tabs"
            :key="tab.value"
            type="button"
            class="tab"
            :class="{ active: filter.status === tab.value }"
            role="tab"
            :aria-selected="filter.status === tab.value"
            @click="pilihTab(tab.value)"
          >
            {{ tab.label }}
          </button>
        </div>

        <div class="toolbar-tools">
          <div class="search-box">
            <BaseInput
              v-model="filter.search"
              placeholder="Cari kode, nama peminjam, NIM, atau alat..."
            />
          </div>

          <BaseButton variant="secondary" @click="unduhCsv">
            Unduh CSV
          </BaseButton>
        </div>
      </div>

      <AlertMessage :message="galat" />

      <div v-if="loading" class="loading-state">
        Memuat data peminjaman...
      </div>

      <div v-else class="table-wrap">
        <table class="table">
          <thead>
            <tr>
              <th>Kode</th>
              <th>Peminjam</th>
              <th>Alat</th>
              <th>Tanggal pinjam</th>
              <th>Rencana kembali</th>
              <th>Terlambat (hari)</th>
              <th>Status</th>
              <th class="text-right">Aksi</th>
            </tr>
          </thead>

          <tbody :class="{ memuat: loading }">
            <tr v-for="p in daftar" :key="p.id">
              <td>
                <code>{{ p.kode }}</code>
              </td>

              <td>
                <strong>{{ p.nama_peminjam }}</strong>
                <div class="text-muted">{{ p.nim }}</div>
              </td>

              <td>
                <strong>{{ p.alat?.nama ?? '-' }}</strong>
                <div class="text-muted">{{ p.jumlah }} unit</div>
              </td>

              <td>{{ formatTanggal(p.tanggal_pinjam) }}</td>

              <td>
                <div>{{ formatTanggal(p.tanggal_kembali_rencana) }}</div>
                <div v-if="p.tanggal_kembali" class="text-muted">
                  Kembali {{ formatTanggal(p.tanggal_kembali) }}
                </div>
              </td>

              <td>
                <strong>{{ hitungTerlambat(p) }}</strong>
              </td>

              <td>
                <StatusBadge
                  :value="p.terlambat ? 'terlambat' : p.status"
                />
              </td>

              <td class="text-right">
                <div class="action-buttons">
                  <BaseButton
                    variant="secondary"
                    size="sm"
                    @click="bukaBukti(p)"
                  >
                    Cetak Bukti
                  </BaseButton>

                  <BaseButton
                    v-if="p.status === 'dipinjam'"
                    variant="secondary"
                    size="sm"
                    :loading="prosesId === p.id"
                    @click="kembalikan(p)"
                  >
                    <AppIcon name="undo" :size="16" />
                    Kembalikan
                  </BaseButton>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <EmptyState
        v-if="!loading && !galat && daftar.length === 0"
        message="Belum ada data peminjaman. Coba ubah filter pencarian atau status."
      />

      <PaginationBar :meta="meta" @change="gantiHalaman" />
    </section>
  </div>
</template>

<style scoped>
.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: var(--space-4);
  margin-bottom: var(--space-5);
}

.page-header h1 {
  margin: 0 0 var(--space-1);
}

.page-header p {
  margin: 0;
  color: var(--color-muted);
}

.card {
  padding: var(--space-5);
  overflow: hidden;
}

.toolbar {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
  margin-bottom: var(--space-4);
}

.tabs {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  border-bottom: 1px solid var(--color-border);
  overflow-x: auto;
}

.tab {
  padding: var(--space-3) var(--space-4);
  border: none;
  border-bottom: 2px solid transparent;
  margin-bottom: -1px;
  background: transparent;
  color: var(--color-muted);
  font: inherit;
  font-size: var(--font-size-sm);
  font-weight: 600;
  cursor: pointer;
  white-space: nowrap;
  transition: color 0.15s ease;
}

.tab:hover {
  color: var(--color-primary);
}

.tab.active {
  color: var(--color-primary);
  border-bottom-color: var(--color-primary);
}

.toolbar-tools {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-3);
}

.search-box {
  width: 100%;
  max-width: 420px;
}

.table-wrap {
  width: 100%;
  overflow-x: auto;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
}

.table {
  width: 100%;
  min-width: 850px;
  border-collapse: collapse;
  text-align: left;
}

.table th {
  padding: var(--space-3) var(--space-4);
  background: var(--color-bg);
  color: var(--color-muted);
  font-size: var(--font-size-xs);
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  white-space: nowrap;
}

.table td {
  padding: var(--space-3) var(--space-4);
  border-top: 1px solid var(--color-border);
  vertical-align: middle;
}

.table tbody tr {
  transition: background-color 0.15s ease;
}

.table tbody tr:hover {
  background: var(--color-bg);
}

.table strong {
  font-weight: 600;
}

.table .text-muted {
  font-size: var(--font-size-xs);
  margin-top: 3px;
}

.text-right {
  text-align: right;
}

.action-buttons {
  display: flex;
  justify-content: flex-end;
  align-items: center;
  gap: var(--space-2);
}

.loading-state {
  padding: var(--space-6);
  text-align: center;
  color: var(--color-muted);
}

.memuat {
  opacity: 0.5;
}

code {
  font-size: var(--font-size-xs);
  background: var(--color-bg);
  padding: 4px 7px;
  border-radius: var(--radius-sm);
  white-space: nowrap;
}

@media (max-width: 768px) {
  .page-header {
    align-items: flex-start;
    flex-direction: column;
  }

  .card {
    padding: var(--space-3);
  }

  .search-box {
    max-width: 100%;
  }
}
</style>







