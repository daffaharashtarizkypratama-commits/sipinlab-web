<script setup>
import { reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { galatValidasi, pesanGalat } from '@/utils/errors'
import BaseInput from '@/components/base/BaseInput.vue'
import BaseButton from '@/components/base/BaseButton.vue'
import AlertMessage from '@/components/base/AlertMessage.vue'
import logo from '@/assets/logo.svg'

const auth = useAuthStore()
const router = useRouter()
const route = useRoute()

const form = reactive({ email: '', password: '' })
const errors = ref({})
const pesan = ref(route.query.sesi === 'habis' ? 'Sesi Anda berakhir. Silakan masuk kembali.' : '')
const loading = ref(false)
const tampilkanPassword = ref(false)

async function masuk() {
  loading.value = true
  errors.value = {}
  pesan.value = ''

  try {
    await auth.login(form.email, form.password)

    router.push(route.query.redirect || { name: 'dashboard' })
  } catch (error) {
    errors.value = galatValidasi(error)

    if (!Object.keys(errors.value).length) {
      pesan.value = pesanGalat(error)
    }
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="login-page">
    <section class="brand-panel">
      <img :src="logo" alt="" width="64" height="64" />
      <h1>SIPINLAB</h1>
      <p>Sistem Informasi Peminjaman Alat Laboratorium</p>
      <ul>
        <li>Pantau stok alat secara langsung</li>
        <li>Catat peminjaman dan pengembalian</li>
        <li>Ketahui peminjaman yang terlambat</li>
      </ul>
    </section>

    <section class="form-panel">
      <form class="login-card" @submit.prevent="masuk">
        <h2>Masuk</h2>
        <p class="text-muted">Gunakan akun petugas laboratorium Anda.</p>

        <AlertMessage :message="pesan" type="warning" />

        <BaseInput
          v-model="form.email"
          label="Surel"
          type="email"
          placeholder="nama@sipinlab.test"
          :error="errors.email?.[0] || ''"
          required
        />

        <div class="password-field">
          <BaseInput
            v-model="form.password"
            label="Kata sandi"
            :type="tampilkanPassword ? 'text' : 'password'"
            placeholder="Masukkan kata sandi"
            :error="errors.password?.[0] || ''"
            required
          />

          <button
            type="button"
            class="password-toggle"
            :aria-label="tampilkanPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'"
            :title="tampilkanPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'"
            @click="tampilkanPassword = !tampilkanPassword"
          >
            <svg
              v-if="!tampilkanPassword"
              xmlns="http://www.w3.org/2000/svg"
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
              aria-hidden="true"
            >
              <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z" />
              <circle cx="12" cy="12" r="3" />
            </svg>

            <svg
              v-else
              xmlns="http://www.w3.org/2000/svg"
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
              aria-hidden="true"
            >
              <path d="m3 3 18 18" />
              <path d="M10.6 10.6a2 2 0 0 0 2.8 2.8" />
              <path d="M9.9 5.2A10.8 10.8 0 0 1 12 5c6.5 0 10 7 10 7a14.7 14.7 0 0 1-3 3.8" />
              <path d="M6.6 6.6C3.6 8.5 2 12 2 12s3.5 7 10 7c1 0 1.9-.2 2.8-.5" />
            </svg>
          </button>
        </div>

        <BaseButton type="submit" :loading="loading" block> Masuk </BaseButton>

        <p class="demo">
          Akun latihan: <code>admin@sipinlab.test</code> /
          <code>password</code>
        </p>
      </form>
    </section>
  </div>
</template>

<style scoped>
.login-page {
  min-height: 100vh;
  display: grid;
  grid-template-columns: 1fr 1fr;
}

.brand-panel {
  background: linear-gradient(160deg, var(--color-primary) 0%, var(--color-sidebar) 100%);
  color: var(--color-surface);
  padding: 64px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: var(--space-3);
}

.brand-panel h1 {
  font-size: 40px;
  letter-spacing: 0.06em;
}

.brand-panel p {
  margin: 0;
  font-size: var(--font-size-md);
  opacity: 0.9;
}

.brand-panel ul {
  margin: var(--space-5) 0 0;
  padding-left: 20px;
  line-height: 2;
  opacity: 0.9;
}

.form-panel {
  display: grid;
  place-items: center;
  padding: var(--space-5);
}

.login-card {
  width: 100%;
  max-width: 400px;
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
}

.password-field {
  position: relative;
}

.password-toggle {
  position: absolute;
  right: 12px;
  top: 38px;
  display: grid;
  place-items: center;
  padding: 4px;
  border: none;
  background: transparent;
  color: var(--color-muted);
  cursor: pointer;
}

.password-toggle:hover {
  color: var(--color-primary);
}

.password-toggle:focus-visible {
  outline: 2px solid var(--color-primary);
  outline-offset: 2px;
  border-radius: var(--radius-sm);
}
.login-card h2 {
  font-size: var(--font-size-xl);
}

.login-card > p {
  margin: -8px 0 0;
}

.demo {
  font-size: var(--font-size-xs);
  color: var(--color-muted);
  text-align: center;
}

@media (max-width: 860px) {
  .login-page {
    grid-template-columns: 1fr;
  }

  .brand-panel {
    padding: var(--space-6) var(--space-5);
  }

  .brand-panel ul {
    display: none;
  }
}
</style>


