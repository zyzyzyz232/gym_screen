<script setup>
import { computed } from 'vue'
import { currentTraining } from '../mocks/currentTraining'
import { systemStatus } from '../mocks/systemStatus'
import { useRelaySessionStore } from '../stores/relaySession'

const relay = useRelaySessionStore()

const useRelay = computed(() => relay.relayConfigured && relay.connected)

const currentItemName = computed(() => {
  if (useRelay.value) {
    const item = relay.session.plan.find((p) => p.id === relay.session.currentItemId)
    return item?.title ?? '—'
  }
  return currentTraining.currentItem
})

const networkLabel = computed(() => {
  if (useRelay.value) return relay.session.networkOk ? '正常' : '异常'
  return systemStatus.networkStatus
})

const systemMessage = computed(() => {
  if (useRelay.value) {
    const parts = []
    if (relay.session.paused) parts.push('已暂停')
    parts.push(relay.session.systemOk ? 'SYSTEM OK' : 'SYSTEM ERROR')
    return parts.join(' · ')
  }
  return systemStatus.message || 'SYSTEM OK'
})
</script>

<template>
  <div class="top-bar">
    <!-- 左：当前项目 -->
    <div class="section current-item">
      <div class="accent-bar"></div>
      <div class="icon-wrap">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M2 22l5-5"/><path d="M22 2l-5 5"/>
          <path d="M12 12c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5z"/>
          <path d="M12 12v10"/><path d="M12 12H2"/><path d="M12 12h10"/>
        </svg>
      </div>
      <div>
        <div class="sub-label">当前项目</div>
        <div class="item-name">{{ currentItemName }}</div>
      </div>
    </div>

    <!-- 中：页面标题 -->
    <div class="section title-section">
      <div class="page-title">北京邮电大学羽毛球课</div>
    </div>

    <!-- 右：系统状态 -->
    <div class="section status-section">
      <div class="status-row">
        <span class="ping-wrap"><span class="ping"></span><span class="dot"></span></span>
        <span class="sub-label">网络状态:</span>
        <span class="status-ok">{{ networkLabel }}</span>
      </div>
      <div class="status-msg">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="icon-sm">
          <path d="M5 12.55a11 11 0 0 1 14.08 0"/>
          <path d="M1.42 9a16 16 0 0 1 21.16 0"/>
          <path d="M8.53 16.11a6 6 0 0 1 6.95 0"/>
          <line x1="12" y1="20" x2="12.01" y2="20"/>
        </svg>
        {{ systemMessage }}
      </div>
    </div>
  </div>
</template>

<style scoped>
.top-bar {
  height: 100%;
  display: flex;
  align-items: stretch;
  gap: var(--gap-lg);
  padding: 0 var(--gap-lg);
}

.section {
  display: flex;
  align-items: center;
  gap: 10px;
  position: relative;
}

.current-item { flex-shrink: 0; }

.accent-bar {
  position: absolute;
  left: calc(-1 * var(--gap-lg));
  top: 0; bottom: 0;
  width: 3px;
  background: var(--accent-red);
}

.icon-wrap {
  width: 32px; height: 32px;
  background: rgba(255, 107, 107, 0.15);
  border-radius: 50%;
  display: flex; align-items: center; justify-content: center;
  color: var(--accent-red);
  flex-shrink: 0;
}
.icon-wrap svg { width: 16px; height: 16px; }

.sub-label {
  font-size: var(--font-size-xs);
  color: var(--text-secondary);
  display: flex; align-items: center; gap: 4px;
}

.item-name {
  font-size: var(--font-size-lg);
  font-weight: 900;
  color: var(--accent-red);
  letter-spacing: 0.05em;
}

.title-section {
  flex: 1;
  justify-content: center;
}

.page-title {
  font-size: var(--font-size-2xl);
  font-weight: 900;
  letter-spacing: 0.08em;
  color: var(--accent-red);
  text-align: center;
  width: 100%;
}

.status-section {
  flex-shrink: 0;
  flex-direction: column;
  align-items: flex-end;
  justify-content: center;
  gap: 4px;
}

.status-row {
  display: flex; align-items: center; gap: 6px;
  font-size: var(--font-size-xs);
}

.ping-wrap { position: relative; width: 12px; height: 12px; flex-shrink: 0; }
.ping {
  position: absolute; inset: 0;
  border-radius: 50%;
  background: var(--accent-green);
  opacity: 0.75;
  animation: ping 1.5s cubic-bezier(0,0,0.2,1) infinite;
}
.dot {
  position: absolute; inset: 2px;
  border-radius: 50%;
  background: var(--accent-green);
}
@keyframes ping {
  75%, 100% { transform: scale(2); opacity: 0; }
}

.status-ok {
  font-weight: 700;
  color: var(--accent-green);
}

.status-msg {
  font-size: var(--font-size-xs);
  color: var(--text-secondary);
  display: flex; align-items: center; gap: 4px;
}

.icon-sm { width: 14px; height: 14px; flex-shrink: 0; }
</style>
