<script setup>
import { courtAssignments } from '../mocks/courtAssignments'
</script>

<template>
  <div class="court-assignment">
    <h2 class="section-title">场地-学员分组对应情况</h2>
    <div class="courts-grid">
      <div
        v-for="court in courtAssignments"
        :key="court.courtId"
        class="court-card"
      >
        <div class="court-header">场地{{ court.courtId }}</div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.court-assignment {
  height: 100%;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.section-title {
  font-size: var(--font-size-base);
  color: var(--accent-yellow);
  margin-bottom: var(--gap-sm);
  flex-shrink: 0;
}

.courts-grid {
  flex: 1;
  display: grid;
  grid-template-columns: 1fr 1fr;
  grid-auto-rows: minmax(0, 1fr);
  gap: var(--gap-sm);
  overflow-y: auto;
}

.court-card {
  background: var(--bg-card);
  border-radius: 6px;
  padding: var(--gap-sm);
  display: flex;
  flex-direction: column;
  min-height: 0;
}

.court-header {
  font-size: var(--font-size-sm);
  font-weight: 600;
  color: var(--text-primary);
  margin-bottom: 4px;
  flex-shrink: 0;
}

</style>
