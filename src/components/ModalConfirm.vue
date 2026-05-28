<template>
  <Teleport to="body">
    <div class="modal-overlay" @click.self="$emit('cancel')">
      <div class="modal-box">
        <p class="modal-message">{{ message }}</p>
        <div class="modal-actions">
          <button class="btn-confirm" @click="$emit('confirm')">{{ confirmText }}</button>
          <button class="btn-cancel" @click="$emit('cancel')">{{ cancelText }}</button>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<script setup>
defineProps({
  message: { type: String, required: true },
  confirmText: { type: String, default: 'OK' },
  cancelText: { type: String, default: 'Cancel' },
})
defineEmits(['confirm', 'cancel'])
</script>

<style scoped>
.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.55);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  backdrop-filter: blur(2px);
}

.modal-box {
  background: var(--card-bg);
  color: var(--color);
  border-radius: 12px;
  padding: 28px 32px;
  max-width: 420px;
  width: 90%;
  box-shadow: 0 8px 40px rgba(0, 0, 0, 0.3);
  animation: pop-in 0.2s ease;
}

@keyframes pop-in {
  from {
    transform: scale(0.85);
    opacity: 0;
  }
  to {
    transform: scale(1);
    opacity: 1;
  }
}

.modal-message {
  font-size: 16px;
  line-height: 1.5;
  margin-bottom: 24px;
  text-align: center;
}

.modal-actions {
  display: flex;
  gap: 12px;
  justify-content: center;
}

.btn-confirm,
.btn-cancel {
  padding: 10px 28px;
  border-radius: 8px;
  border: none;
  cursor: pointer;
  font-size: 14px;
  font-weight: 600;
  transition: all 0.2s;
}

.btn-confirm {
  background: #e74c3c;
  color: #fff;
}

.btn-confirm:hover {
  background: #c0392b;
}

.btn-cancel {
  background: var(--toggle-bg);
  color: var(--color);
  border: 1px solid var(--border-color);
}

.btn-cancel:hover {
  background: var(--border-color);
}
</style>
