<script setup>
defineProps({
  status: {
    type: String,
    default: '正常',
  },
})
</script>

<template>
  <div class="system-status">
    <span class="status-label">网络状态:</span>
    <span class="status-value" :class="{ abnormal: status !== '正常' }">
      {{ status }}
    </span>
  </div>
</template>

<style scoped>
.system-status {
  font-size: var(--font-size-sm);
}

.status-label {
  color: var(--text-muted);
  margin-right: 6px;
}

.status-value {
  color: #3fb950;
}

.status-value.abnormal {
  color: var(--accent-red);
}
</style>
