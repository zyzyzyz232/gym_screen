<script setup>
import { ref, computed } from 'vue'
import { useIntervalFn } from '@vueuse/core'
import { teachingPlan } from '../mocks/teachingPlan'
import { useRelaySessionStore } from '../stores/relaySession'

const relay = useRelaySessionStore()

const fmt = (s) =>
  `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(Math.floor(s) % 60).padStart(2, '0')}`

const currentIndex = ref(1)
const elapsedSeconds = ref(15 * 60 + 30)

const useRelayTimers = computed(() => relay.relayConfigured && relay.connected)

const displayPlan = computed(() => {
  if (useRelayTimers.value) {
    return relay.session.plan.map((p) => ({
      id: p.id,
      name: p.title,
      durationMinutes: p.durationMin,
    }))
  }
  return teachingPlan
})

const activeIndex = computed(() => {
  if (useRelayTimers.value) {
    const i = relay.session.plan.findIndex((p) => p.id === relay.session.currentItemId)
    return i >= 0 ? i : 0
  }
  return currentIndex.value
})

const itemDurationSeconds = computed(() => {
  if (useRelayTimers.value) {
    const item = relay.session.plan.find((p) => p.id === relay.session.currentItemId)
    return (item?.durationMin ?? 0) * 60
  }
  return (teachingPlan[currentIndex.value]?.durationMinutes ?? 0) * 60
})

const durationDisplay = computed(() => {
  if (useRelayTimers.value) return fmt(relay.session.sessionElapsedSec)
  return fmt(elapsedSeconds.value)
})

const remainingDisplay = computed(() => {
  if (useRelayTimers.value) return fmt(Math.max(0, relay.session.blockRemainingSec))
  return fmt(Math.max(0, itemDurationSeconds.value - elapsedSeconds.value))
})

const progressPct = computed(() => {
  if (!itemDurationSeconds.value) return 0
  if (useRelayTimers.value) {
    const rem = relay.session.blockRemainingSec
    return Math.min(
      100,
      Math.max(0, ((itemDurationSeconds.value - rem) / itemDurationSeconds.value) * 100),
    )
  }
  return Math.min(100, (elapsedSeconds.value / itemDurationSeconds.value) * 100)
})

useIntervalFn(() => {
  if (useRelayTimers.value) return
  elapsedSeconds.value += 1
  if (elapsedSeconds.value >= itemDurationSeconds.value) {
    elapsedSeconds.value = 0
    if (currentIndex.value < teachingPlan.length - 1) currentIndex.value += 1
  }
}, 1000)
</script>

<template>
  <div class="teaching-plan">
    <!-- 标题 -->
    <div class="plan-header">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="header-icon">
        <line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/>
        <line x1="8" y1="18" x2="21" y2="18"/>
        <line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/>
        <line x1="3" y1="18" x2="3.01" y2="18"/>
      </svg>
      <h2 class="plan-title">当堂教学计划</h2>
    </div>

    <!-- 计划列表 -->
    <ul class="plan-list">
      <li
        v-for="(item, idx) in displayPlan"
        :key="item.id"
        class="plan-item"
        :class="{ active: idx === activeIndex }"
      >
        <span class="dot" :class="{ 'dot-active': idx === activeIndex }"></span>
        <span class="item-text">{{ idx + 1 }}. {{ item.name }}</span>
        <span class="item-duration">{{ item.durationMinutes }}分钟</span>
      </li>
    </ul>

    <!-- 计时器 -->
    <div class="timers">
      <div class="timer-card">
        <div class="timer-label">持续时间 Duration</div>
        <div class="timer-val">{{ durationDisplay }}</div>
      </div>
      <div class="timer-card">
        <div class="timer-label">剩余时间 Remaining</div>
        <div class="timer-val">{{ remainingDisplay }}</div>
        <div class="progress-bar" :style="{ width: progressPct + '%' }"></div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.teaching-plan {
  height: 100%;
  display: flex;
  flex-direction: column;
  padding: var(--gap-lg);
  gap: var(--gap-md);
  overflow: hidden;
  position: relative;
}

/* 背景装饰光晕 */
.teaching-plan::before {
  content: '';
  position: absolute;
  top: -40px; left: -40px;
  width: 120px; height: 120px;
  background: rgba(255, 255, 255, 0.04);
  border-radius: 50%;
  filter: blur(30px);
  pointer-events: none;
}

.plan-header {
  display: flex;
  align-items: center;
  gap: 8px;
  padding-bottom: var(--gap-md);
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
  flex-shrink: 0;
}

.header-icon {
  width: 20px; height: 20px;
  color: var(--accent-yellow);
  flex-shrink: 0;
}

.plan-title {
  font-size: var(--font-size-lg);
  font-weight: 900;
  color: var(--accent-yellow);
  letter-spacing: 0.05em;
}

.plan-list {
  flex: 1;
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 4px;
  overflow: hidden;
}

.plan-item {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: var(--font-size-sm);
  color: rgba(161, 243, 208, 0.8);
  padding: 6px 0;
  cursor: default;
}

.plan-item.active {
  font-weight: 700;
  background: var(--accent-yellow);
  color: #12422f;
  padding: 8px 12px;
  margin: 0 -12px;
  border-radius: var(--radius-sm);
  box-shadow: 0 2px 8px rgba(255, 217, 61, 0.3);
}

.dot {
  width: 6px; height: 6px;
  border-radius: 50%;
  background: currentColor;
  opacity: 0.5;
  flex-shrink: 0;
}

.dot-active {
  width: 8px; height: 8px;
  background: #12422f;
  opacity: 1;
  animation: pulse 1.5s ease-in-out infinite;
}

@keyframes pulse {
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.4); }
}

.item-text { flex: 1; }

.item-duration {
  font-size: var(--font-size-xs);
  opacity: 0.7;
  flex-shrink: 0;
}

.timers {
  display: flex;
  flex-direction: column;
  gap: var(--gap-sm);
  flex-shrink: 0;
}

.timer-card {
  position: relative;
  padding: 12px 16px;
  background: rgba(11, 41, 29, 0.6);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-sm);
  overflow: hidden;
}

.timer-label {
  font-size: var(--font-size-xs);
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: var(--text-secondary);
  margin-bottom: 4px;
}

.timer-val {
  font-size: var(--font-size-xl);
  font-weight: 900;
  font-family: monospace;
  letter-spacing: 0.1em;
  color: var(--accent-red);
}

.progress-bar {
  position: absolute;
  bottom: 0; left: 0;
  height: 3px;
  background: var(--accent-red);
  transition: width 0.3s ease;
}
</style>
