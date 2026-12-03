<script setup>
import BaseButton from '@/components/base/BaseButton.vue'

defineProps({
  show: { type: Boolean, default: false },
  title: { type: String, default: 'Konfirmasi' },
  message: { type: String, default: 'Apakah Anda yakin?' },
  confirmText: { type: String, default: 'Ya, hapus' },
  cancelText: { type: String, default: 'Batal' },
})

defineEmits(['confirm', 'cancel'])
</script>

<template>
  <Teleport to="body">
    <div v-if="show" class="dialog-overlay" @click.self="$emit('cancel')">
      <section
        class="dialog"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="dialog-title"
        aria-describedby="dialog-message"
      >
        <div class="dialog-icon">
          <span>!</span>
        </div>

        <div class="dialog-content">
          <h2 id="dialog-title">{{ title }}</h2>
          <p id="dialog-message">{{ message }}</p>
        </div>

        <div class="dialog-actions">
          <BaseButton variant="secondary" @click="$emit('cancel')">
            {{ cancelText }}
          </BaseButton>

          <BaseButton variant="danger" @click="$emit('confirm')">
            {{ confirmText }}
          </BaseButton>
        </div>
      </section>
    </div>
  </Teleport>
</template>

<style scoped>
.dialog-overlay {
  position: fixed;
  inset: 0;
  z-index: 1000;
  display: flex;
  justify-content: center;
  align-items: center;
  padding: var(--space-4);
  background: rgb(15 23 42 / 55%);
}

.dialog {
  width: 100%;
  max-width: 420px;
  padding: var(--space-5);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  background: var(--color-surface);
  box-shadow: 0 20px 50px rgb(0 0 0 / 20%);
}

.dialog-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 42px;
  height: 42px;
  margin-bottom: var(--space-4);
  border-radius: 50%;
  background: var(--color-danger-soft);
  color: var(--color-danger);
  font-size: 24px;
  font-weight: 700;
}

.dialog-content h2 {
  margin: 0 0 var(--space-2);
  font-size: var(--font-size-lg);
}

.dialog-content p {
  margin: 0;
  color: var(--color-muted);
  line-height: 1.6;
}

.dialog-actions {
  display: flex;
  justify-content: flex-end;
  gap: var(--space-2);
  margin-top: var(--space-5);
}

@media (max-width: 480px) {
  .dialog-actions {
    flex-direction: column-reverse;
  }

  .dialog-actions :deep(.btn) {
    width: 100%;
  }
}
</style>
