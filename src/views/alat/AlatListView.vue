<script setup>
import { onMounted, reactive, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useToastStore } from '@/stores/toast'
import { deleteAlat, getAlat } from '@/services/alatService'
import { getKategori } from '@/services/kategoriService'
import { pesanGalat } from '@/utils/errors'
import { opsiKondisi } from '@/utils/format'
import AppIcon from '@/components/base/AppIcon.vue'
import BaseButton from '@/components/base/BaseButton.vue'
import BaseInput from '@/components/base/BaseInput.vue'
import BaseSelect from '@/components/base/BaseSelect.vue'
import StatusBadge from '@/components/base/StatusBadge.vue'
import PaginationBar from '@/components/base/PaginationBar.vue'
import EmptyState from '@/components/base/EmptyState.vue'
import AlertMessage from '@/components/base/AlertMessage.vue'
import ConfirmDialog from '@/components/base/ConfirmDialog.vue'

const route = useRoute()
const router = useRouter()
const auth = useAuthStore()
const toast = useToastStore()

const dialogHapus = ref(false)
const alatTerpilih = ref(null)

const daftarAlat = ref([])
const meta = ref({ current_page: 1, last_page: 1, total: 0 })
const opsiKategori = ref([])
const loading = ref(false)
const galat = ref('')

// Parameter pencarian yang dikirim ke API
const filter = reactive({
  search: typeof route.query.search === 'string' ? route.query.search : '',
  kategori_id: typeof route.query.kategori_id === 'string' ? route.query.kategori_id : '',
  kondisi: typeof route.query.kondisi === 'string' ? route.query.kondisi : '',
  page: Math.max(1, Number.parseInt(route.query.page, 10) || 1),
})

function sinkronkanUrl() {
  router.replace({
    query: {
      search: filter.search || undefined,
      kategori_id: filter.kategori_id || undefined,
      kondisi: filter.kondisi || undefined,
      page: filter.page > 1 ? String(filter.page) : undefined,
    },
  })
}
async function muatAlat() {
  loading.value = true
  galat.value = ''
  try {
    const hasil = await getAlat({ ...filter, per_page: 8 })
    daftarAlat.value = hasil.data
    meta.value = hasil.meta
  } catch (error) {
    galat.value = pesanGalat(error)
  } finally {
    loading.value = false
  }
}

async function muatKategori() {
  const kategori = await getKategori()
  opsiKategori.value = kategori.map((k) => ({ value: k.id, label: k.nama }))
}

// Debounce: tunggu 400 ms setelah pengguna berhenti mengetik baru memanggil API
let penunda
watch(
  () => filter.search,
  () => {
    clearTimeout(penunda)
    penunda = setTimeout(() => {
      filter.page = 1
      sinkronkanUrl()
      muatAlat()
    }, 400)
  },
)

watch(
  () => filter.kategori_id,
  () => {
    filter.page = 1
    sinkronkanUrl()
    muatAlat()
  },
)

watch(
  () => filter.kondisi,
  () => {
    filter.page = 1
    sinkronkanUrl()
    muatAlat()
  },
)

function gantiHalaman(halaman) {
  filter.page = halaman
  sinkronkanUrl()
  muatAlat()
}

function konfirmasiHapus(alat) {
  alatTerpilih.value = alat
  dialogHapus.value = true
}

function batalHapus() {
  dialogHapus.value = false
  alatTerpilih.value = null
}

async function hapus() {
  if (!alatTerpilih.value) return

  try {
    const hasil = await deleteAlat(alatTerpilih.value.id)
    toast.success(hasil.message)
    batalHapus()
    await muatAlat()
  } catch (error) {
    toast.error(pesanGalat(error))
    batalHapus()
  }
}
onMounted(() => {
  muatAlat()
  muatKategori()
})
</script>

<template>
  <div>
    <div class="page-header">
      <div>
        <h1>Data Alat</h1>
        <p>Kelola inventaris alat laboratorium.</p>
      </div>
      <BaseButton @click="router.push('/alat/tambah')">
        <AppIcon name="plus" :size="18" /> Tambah Alat
      </BaseButton>
    </div>

    <section class="card">
      <div class="toolbar">
        <BaseInput
          v-model="filter.search"
          placeholder="Cari nama, kode, atau merek..."
        />
        <BaseSelect
          v-model="filter.kategori_id"
          :options="opsiKategori"
          placeholder="Semua kategori"
        />
        <BaseSelect
          v-model="filter.kondisi"
          :options="opsiKondisi"
          placeholder="Semua kondisi"
        />
      </div>

      <AlertMessage :message="galat" />

      <div class="table-wrap">
        <table class="table">
          <thead>
            <tr>
              <th>Kode</th>
              <th>Nama alat</th>
              <th>Kategori</th>
              <th>Lokasi</th>
              <th class="text-right">Tersedia</th>
              <th>Kondisi</th>
              <th class="text-right">Aksi</th>
            </tr>
          </thead>
          <tbody :class="{ memuat: loading }">
            <tr v-for="alat in daftarAlat" :key="alat.id">
              <td><code>{{ alat.kode }}</code></td>
              <td>
                <strong>{{ alat.nama }}</strong>
                <div class="text-muted">{{ alat.merek }}</div>
              </td>
              <td>{{ alat.kategori?.nama }}</td>
              <td>{{ alat.lokasi }}</td>
              <td class="text-right">
                <strong :class="{ 'jumlah-kosong': alat.jumlah_tersedia === 0 }">{{ alat.jumlah_tersedia }}</strong>
                <span class="text-muted"> / {{ alat.jumlah_total }}</span>
              </td>
              <td><StatusBadge :value="alat.kondisi" /></td>
              <td>
                <div class="actions">
                  <BaseButton variant="secondary" size="sm" @click="router.push({ name: 'alat-detail', params: { id: alat.id } })">
                    <AppIcon name="eye" :size="16" /> Detail
                  </BaseButton>
                  <BaseButton variant="secondary" size="sm" @click="router.push(`/alat/${alat.id}/ubah`)">
                    <AppIcon name="edit" :size="16" /> Ubah
                  </BaseButton>
                  <BaseButton v-if="auth.isAdmin" variant="danger" size="sm" @click="konfirmasiHapus(alat)">
                    <AppIcon name="trash" :size="16" /> Hapus
                  </BaseButton>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <EmptyState
        v-if="!loading && !galat && daftarAlat.length === 0"
        message="Coba ubah kata kunci atau filter kategori."
      />
      <PaginationBar :meta="meta" @change="gantiHalaman" />
    </section>
  </div>
  <ConfirmDialog
    :show="dialogHapus"
    title="Hapus Alat"
    :message="`Apakah Anda yakin ingin menghapus alat ${alatTerpilih?.nama ?? ''}?`"
    confirm-text="Ya, Hapus"
    @confirm="hapus"
    @cancel="batalHapus"
  /></template>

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
  display: grid;
  grid-template-columns: minmax(0, 2fr) minmax(220px, 1fr);
  gap: var(--space-3);
  margin-bottom: var(--space-4);
}

.table-wrap {
  width: 100%;
  overflow-x: auto;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
}

.table {
  width: 100%;
  min-width: 720px;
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

.jumlah-kosong {
  color: var(--color-danger);
}

.text-right {
  text-align: right;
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

  .toolbar {
    grid-template-columns: 1fr;
  }

  .card {
    padding: var(--space-3);
  }
}
</style>












