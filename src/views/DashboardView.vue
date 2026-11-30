<script setup>
import { computed, onMounted, ref } from 'vue'
import { RouterLink } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { getDashboard } from '@/services/dashboardService'
import { pesanGalat } from '@/utils/errors'
import { formatTanggal } from '@/utils/format'
import StatCard from '@/components/base/StatCard.vue'
import StatusBadge from '@/components/base/StatusBadge.vue'
import AlertMessage from '@/components/base/AlertMessage.vue'

const auth = useAuthStore()
const data = ref(null)
const loading = ref(true)
const galat = ref('')

const maksKategori = computed(() =>
  Math.max(1, ...(data.value?.alat_per_kategori ?? []).map((k) => k.jumlah)),
)

onMounted(async () => {
  try {
    data.value = await getDashboard()
  } catch (error) {
    galat.value = pesanGalat(error)
  } finally {
    loading.value = false
  }
})
</script>

<template>
  <div class="dashboard">
    <div class="page-header">
      <div>
        <h1>Selamat datang, {{ auth.user?.name?.split(' ')[0] }}</h1>
        <p>Ringkasan kondisi laboratorium hari ini.</p>
      </div>
    </div>

    <AlertMessage :message="galat" />
    <p v-if="loading" class="text-muted">Memuat data...</p>

    <template v-if="data">
      <div class="stats">
        <StatCard label="Jenis alat" :value="data.total_alat" icon="box" />
        <StatCard
          label="Unit tersedia"
          :value="data.unit_tersedia"
          icon="check"
          tone="success"
          :note="`dari ${data.total_unit} unit`"
        />
        <StatCard
          label="Sedang dipinjam"
          :value="data.peminjaman_aktif"
          icon="clipboard"
          tone="warning"
        />
        <StatCard
          label="Terlambat"
          :value="data.terlambat"
          icon="alert"
          tone="danger"
        />
      </div>

      <div class="grid-2">
        <section class="card dashboard-panel">
          <h3 class="card-title">Jenis alat per kategori</h3>

          <div
            v-for="k in data.alat_per_kategori"
            :key="k.nama"
            class="bar-row"
          >
            <span class="bar-label">{{ k.nama }}</span>

            <div class="bar-track">
              <div
                class="bar-fill"
                :style="{ width: `${(k.jumlah / maksKategori) * 100}%` }"
              ></div>
            </div>

            <span class="bar-value">{{ k.jumlah }}</span>
          </div>
        </section>

        <section class="card dashboard-panel">
          <div class="card-head">
            <h3 class="card-title">Peminjaman terbaru</h3>
            <RouterLink to="/peminjaman" class="view-all">
              Lihat semua
            </RouterLink>
          </div>

          <div class="table-wrap">
            <table class="table dashboard-table">
              <thead>
                <tr>
                  <th>Peminjam</th>
                  <th>Alat</th>
                  <th>Kembali</th>
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>
                <tr v-for="p in data.peminjaman_terbaru" :key="p.id">
                  <td>{{ p.nama_peminjam }}</td>
                  <td>{{ p.alat?.nama }} ({{ p.jumlah }})</td>
                  <td>{{ formatTanggal(p.tanggal_kembali_rencana) }}</td>
                  <td>
                    <StatusBadge
                      :value="p.terlambat ? 'terlambat' : p.status"
                    />
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </template>
  </div>
</template>

<style scoped>
.dashboard {
  width: 100%;
}

.stats {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: var(--space-4);
  margin-bottom: var(--space-5);
}

.stats :deep(.stat) {
  min-height: 112px;
  padding: var(--space-5);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  background: var(--color-surface);
  box-shadow: 0 2px 8px rgb(15 23 42 / 4%);
}

.stats :deep(.stat-value) {
  font-size: 26px;
  line-height: 1.3;
}

.grid-2 {
  display: grid;
  grid-template-columns: minmax(0, 2fr) minmax(0, 3fr);
  gap: var(--space-5);
  align-items: start;
}

.grid-2 > * {
  min-width: 0;
}

.dashboard-panel {
  min-height: 100%;
  padding: var(--space-5);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  background: var(--color-surface);
  box-shadow: 0 2px 8px rgb(15 23 42 / 4%);
}

.card-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: var(--space-3);
  margin-bottom: var(--space-4);
}

.card-head .card-title {
  margin-bottom: 0;
}

.view-all {
  color: var(--color-primary);
  font-size: var(--font-size-sm);
  font-weight: 600;
  white-space: nowrap;
}

.view-all:hover {
  color: var(--color-primary-hover);
  text-decoration: underline;
}

.bar-row {
  display: grid;
  grid-template-columns: minmax(85px, 110px) minmax(50px, 1fr) 32px;
  align-items: center;
  gap: var(--space-3);
  margin-bottom: var(--space-4);
}

.bar-row:last-child {
  margin-bottom: 0;
}

.bar-label {
  overflow-wrap: anywhere;
  font-size: var(--font-size-sm);
  font-weight: 500;
}

.bar-track {
  height: 10px;
  overflow: hidden;
  border-radius: 999px;
  background: var(--color-bg);
}

.bar-fill {
  height: 100%;
  border-radius: 999px;
  background: var(--color-primary);
  transition: width 0.3s ease;
}

.bar-value {
  text-align: right;
  font-size: var(--font-size-sm);
  font-weight: 600;
}

.dashboard-table {
  width: 100%;
}

.dashboard-table th,
.dashboard-table td {
  padding: 12px 10px;
  vertical-align: middle;
}

.dashboard-table th {
  white-space: nowrap;
}

.dashboard-table td {
  font-size: var(--font-size-sm);
}

@media (max-width: 1100px) {
  .stats {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .grid-2 {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 650px) {
  .stats {
    grid-template-columns: 1fr;
  }

  .stats :deep(.stat) {
    min-height: auto;
    padding: var(--space-4);
  }

  .dashboard-panel {
    padding: var(--space-4);
  }

  .bar-row {
    grid-template-columns: 85px minmax(40px, 1fr) 28px;
    gap: var(--space-2);
  }

  .dashboard-table {
    min-width: 580px;
  }
}
</style>