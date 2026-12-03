<script setup>
import { onMounted, reactive, ref } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { useToastStore } from '@/stores/toast'
import {
  createKategori,
  deleteKategori,
  getKategori,
  updateKategori,
} from '@/services/kategoriService'
import { galatValidasi, pesanGalat } from '@/utils/errors'
import AppIcon from '@/components/base/AppIcon.vue'
import BaseButton from '@/components/base/BaseButton.vue'
import BaseInput from '@/components/base/BaseInput.vue'
import AlertMessage from '@/components/base/AlertMessage.vue'
import ConfirmDialog from '@/components/base/ConfirmDialog.vue'

const auth = useAuthStore()
const toast = useToastStore()

const dialogHapus = ref(false)
const kategoriTerpilih = ref(null)

const daftar = ref([])
const loading = ref(true)
const galat = ref('')

const form = reactive({
  id: null,
  nama: '',
  deskripsi: '',
})

const errors = ref({})
const menyimpan = ref(false)

async function muat() {
  loading.value = true

  try {
    daftar.value = await getKategori()
  } catch (error) {
    galat.value = pesanGalat(error)
  } finally {
    loading.value = false
  }
}

function pilihUntukDiubah(k) {
  Object.assign(form, {
    id: k.id,
    nama: k.nama,
    deskripsi: k.deskripsi ?? '',
  })

  errors.value = {}
}

function batal() {
  Object.assign(form, {
    id: null,
    nama: '',
    deskripsi: '',
  })

  errors.value = {}
}

async function simpan() {
  menyimpan.value = true
  errors.value = {}

  try {
    const payload = {
      nama: form.nama,
      deskripsi: form.deskripsi,
    }

    const hasil = form.id
      ? await updateKategori(form.id, payload)
      : await createKategori(payload)

    toast.success(hasil.message)
    batal()
    muat()
  } catch (error) {
    errors.value = galatValidasi(error)

    if (!Object.keys(errors.value).length) {
      toast.error(pesanGalat(error))
    }
  } finally {
    menyimpan.value = false
  }
}

function konfirmasiHapus(k) {
  kategoriTerpilih.value = k
  dialogHapus.value = true
}

function batalHapus() {
  dialogHapus.value = false
  kategoriTerpilih.value = null
}

async function hapus() {
  if (!kategoriTerpilih.value) return

  try {
    const hasil = await deleteKategori(kategoriTerpilih.value.id)
    toast.success(hasil.message)
    batalHapus()
    await muat()
  } catch (error) {
    toast.error(pesanGalat(error))
    batalHapus()
  }
}

onMounted(muat)
</script>

<template>
  <div>
    <div class="page-header">
      <div>
        <h1>Kategori</h1>
        <p>Kelompokkan alat agar mudah dicari.</p>
      </div>
    </div>

    <div class="layout-kategori">
      <form class="card" novalidate @submit.prevent="simpan">
        <h3 class="card-title">
          {{ form.id ? 'Ubah kategori' : 'Tambah kategori' }}
        </h3>

        <div class="stack">
          <BaseInput
            v-model="form.nama"
            label="Nama kategori"
            :error="errors.nama"
            required
          />

          <BaseInput
            v-model="form.deskripsi"
            label="Deskripsi"
            type="textarea"
            :error="errors.deskripsi"
          />
        </div>

        <div class="form-actions">
          <BaseButton
            v-if="form.id"
            variant="secondary"
            @click="batal"
          >
            Batal
          </BaseButton>

          <BaseButton type="submit" :loading="menyimpan">
            Simpan
          </BaseButton>
        </div>
      </form>

      <section class="card">
        <AlertMessage :message="galat" />

        <p v-if="loading" class="text-muted">
          Memuat data…
        </p>

        <div class="table-wrap">
          <table class="table">
            <thead>
              <tr>
                <th>Nama</th>
                <th>Deskripsi</th>
                <th class="text-right">Jenis alat</th>
                <th class="text-right">Aksi</th>
              </tr>
            </thead>

            <tbody>
              <tr v-for="k in daftar" :key="k.id">
                <td>
                  <strong>{{ k.nama }}</strong>
                </td>

                <td class="text-muted">
                  {{ k.deskripsi }}
                </td>

                <td class="text-right">
                  {{ k.jumlah_alat }}
                </td>

                <td>
                  <div class="actions">
                    <BaseButton
                      variant="secondary"
                      size="sm"
                      @click="pilihUntukDiubah(k)"
                    >
                      <AppIcon name="edit" :size="16" />
                      Ubah
                    </BaseButton>

                    <BaseButton
                      v-if="auth.isAdmin"
                      variant="danger"
                      size="sm"
                      @click="konfirmasiHapus(k)"
                    >
                      <AppIcon name="trash" :size="16" />
                    </BaseButton>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </div>
  </div>
  <ConfirmDialog
    :show="dialogHapus"
    title="Hapus Kategori"
    :message="`Apakah Anda yakin ingin menghapus kategori ${kategoriTerpilih?.nama ?? ''}?`"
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

.layout-kategori {
  display: grid;
  grid-template-columns: minmax(280px, 340px) minmax(0, 1fr);
  gap: var(--space-4);
  align-items: start;
}

.card {
  padding: var(--space-5);
  overflow: hidden;
}

.card-title {
  margin: 0 0 var(--space-4);
}

.stack {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
}

.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: var(--space-2);
  margin-top: var(--space-4);
}

.table-wrap {
  width: 100%;
  overflow-x: auto;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
}

.table {
  width: 100%;
  min-width: 680px;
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
}

.text-right {
  text-align: right;
}

.actions {
  display: flex;
  justify-content: flex-end;
  align-items: center;
  gap: var(--space-2);
  white-space: nowrap;
}

@media (max-width: 960px) {
  .layout-kategori {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 768px) {
  .page-header {
    align-items: flex-start;
    flex-direction: column;
  }

  .card {
    padding: var(--space-3);
  }
}
</style>



