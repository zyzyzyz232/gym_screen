<script setup>
defineProps({
  label: {
    type: String,
    required: true,
  },
  value: {
    type: String,
    required: true,
  },
})
</script>

<template>
  <div class="timer-display">
    <span class="timer-label">{{ label }}:</span>
    <span class="timer-value">{{ value }}</span>
  </div>
</template>

<style scoped>
.timer-display {
  display: inline-flex;
  align-items: center;
  gap: var(--gap-sm);
  padding: var(--gap-sm) var(--gap-md);
  background: var(--bg-primary);
  border: 2px solid var(--accent-red);
  border-radius: 6px;
}

.timer-label {
  font-size: var(--font-size-sm);
  color: var(--text-secondary);
}

.timer-value {
  font-size: var(--font-size-xl);
  font-weight: 700;
  color: var(--accent-red);
}
</style>
