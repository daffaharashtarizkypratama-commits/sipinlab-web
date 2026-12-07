<script setup>
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { getPeminjamanById } from '@/services/peminjamanService'
import { pesanGalat } from '@/utils/errors'
import { formatTanggal } from '@/utils/format'
import BaseButton from '@/components/base/BaseButton.vue'
import AlertMessage from '@/components/base/AlertMessage.vue'

const props = defineProps({
  id: {
    type: String,
    required: true,
  },
})

const router = useRouter()
const peminjaman = ref(null)
const loading = ref(true)
const galat = ref('')

function cetakBukti() {
  window.print()
}

onMounted(async () => {
  try {
    const hasil = await getPeminjamanById(props.id)
    peminjaman.value = hasil.data ?? hasil
  } catch (error) {
    galat.value = pesanGalat(error)
  } finally {
    loading.value = false
  }
})
</script>

<template>
  <div class="bukti-page">
    <div class="page-header no-print">
      <div>
        <h1>Bukti Peminjaman</h1>
        <p>Ringkasan transaksi peminjaman alat laboratorium.</p>
      </div>

      <div class="actions">
        <BaseButton variant="secondary" @click="router.back()">
          Kembali
        </BaseButton>
        <BaseButton :disabled="!peminjaman" @click="cetakBukti">
          Cetak Bukti
        </BaseButton>
      </div>
    </div>

    <div v-if="loading" class="card loading">
      Memuat bukti peminjaman...
    </div>

    <AlertMessage v-else-if="galat" :message="galat" />

    <article v-else-if="peminjaman" class="receipt">
      <header class="receipt-header">
        <div>
          <h2>SIPINLAB</h2>
          <p>Sistem Informasi Peminjaman Alat Laboratorium</p>
        </div>
        <div class="receipt-label">BUKTI PEMINJAMAN</div>
      </header>

      <div class="receipt-code">
        <span>Kode Transaksi</span>
        <strong>{{ peminjaman.kode }}</strong>
      </div>

      <section class="receipt-section">
        <h3>Informasi Peminjam</h3>
        <div class="detail-grid">
          <span>Nama peminjam</span>
          <strong>{{ peminjaman.nama_peminjam }}</strong>
          <span>NIM</span>
          <strong>{{ peminjaman.nim }}</strong>
        </div>
      </section>

      <section class="receipt-section">
        <h3>Detail Peminjaman</h3>
        <div class="detail-grid">
          <span>Nama alat</span>
          <strong>{{ peminjaman.alat?.nama ?? '-' }}</strong>
          <span>Kode alat</span>
          <strong>{{ peminjaman.alat?.kode ?? '-' }}</strong>
          <span>Jumlah</span>
          <strong>{{ peminjaman.jumlah }} unit</strong>
          <span>Tanggal pinjam</span>
          <strong>{{ formatTanggal(peminjaman.tanggal_pinjam) }}</strong>
          <span>Rencana kembali</span>
          <strong>{{ formatTanggal(peminjaman.tanggal_kembali_rencana) }}</strong>
          <span>Tanggal dikembalikan</span>
          <strong>{{ peminjaman.tanggal_kembali ? formatTanggal(peminjaman.tanggal_kembali) : '-' }}</strong>
          <span>Status</span>
          <strong>{{ peminjaman.status }}</strong>
          <span>Petugas</span>
          <strong>{{ peminjaman.petugas?.name ?? peminjaman.petugas?.nama ?? '-' }}</strong>
          <span>Catatan</span>
          <strong>{{ peminjaman.catatan || '-' }}</strong>
        </div>
      </section>

      <div class="signature">
        <div>
          <p>Peminjam,</p>
          <div class="signature-space"></div>
          <strong>{{ peminjaman.nama_peminjam }}</strong>
        </div>
        <div>
          <p>Petugas,</p>
          <div class="signature-space"></div>
          <strong>{{ peminjaman.petugas?.name ?? peminjaman.petugas?.nama ?? 'Petugas Laboratorium' }}</strong>
        </div>
      </div>

      <footer class="receipt-footer">
        Dokumen ini merupakan bukti transaksi peminjaman alat laboratorium.
      </footer>
    </article>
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
.page-header h1 { margin: 0 0 var(--space-1); }
.page-header p { margin: 0; color: var(--color-muted); }
.actions { display: flex; gap: var(--space-2); }
.receipt {
  max-width: 850px;
  margin: 0 auto;
  padding: 40px;
  background: white;
  color: #202020;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
}
.receipt-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 20px;
  padding-bottom: 24px;
  border-bottom: 2px solid #222;
}
.receipt-header h2 { margin: 0; font-size: 26px; }
.receipt-header p { margin: 5px 0 0; color: #555; font-size: 13px; }
.receipt-label { font-size: 14px; font-weight: 800; letter-spacing: 1px; }
.receipt-code {
  display: flex;
  justify-content: space-between;
  padding: 18px 0;
  border-bottom: 1px solid #ddd;
}
.receipt-section { margin-top: 26px; }
.receipt-section h3 {
  margin: 0 0 14px;
  padding-bottom: 8px;
  border-bottom: 1px solid #ddd;
  font-size: 15px;
}
.detail-grid {
  display: grid;
  grid-template-columns: 190px 1fr;
  gap: 12px;
  font-size: 14px;
}
.detail-grid span { color: #555; }
.detail-grid strong { font-weight: 600; }
.signature {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 50px;
  margin-top: 55px;
  text-align: center;
}
.signature p { margin: 0; }
.signature-space { height: 75px; }
.receipt-footer {
  margin-top: 35px;
  padding-top: 12px;
  border-top: 1px solid #ddd;
  color: #666;
  text-align: center;
  font-size: 11px;
}
.loading { padding: 30px; text-align: center; }
@media (max-width: 640px) {
  .page-header { align-items: flex-start; flex-direction: column; }
  .receipt { padding: 20px; }
  .detail-grid { grid-template-columns: 1fr; gap: 5px; }
  .detail-grid strong { margin-bottom: 8px; }
}
@media print {
  @page { size: A4; margin: 15mm; }
  :global(body) { background: white !important; }
  :global(.sidebar),
  :global(.app-sidebar),
  :global(.topbar),
  :global(.app-header) { display: none !important; }
  :global(.main-content) { margin: 0 !important; padding: 0 !important; }
  :global(.app-layout) { display: block !important; }
  .no-print { display: none !important; }
  .receipt {
    max-width: none;
    margin: 0;
    padding: 0;
    border: none;
    border-radius: 0;
  }
}
</style>
