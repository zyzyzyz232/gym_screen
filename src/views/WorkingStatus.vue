<script setup>
import TeachingVideo from '../components/TeachingVideo.vue'
import TeachingPlan from '../components/TeachingPlan.vue'
import CurrentTraining from '../components/CurrentTraining.vue'
import { useRelayDisplay } from '../composables/useRelayDisplay'
import { useRelaySessionStore } from '../stores/relaySession'

useRelayDisplay()
const relay = useRelaySessionStore()
</script>

<template>
  <div class="working-status">
    <div v-if="relay.relayConfigured" class="relay-strip" role="status">
      <template v-if="relay.lastError">
        <span class="relay-err">{{ relay.lastError }}</span>
        <button type="button" class="relay-retry" @click="relay.connect()">重试</button>
      </template>
      <template v-else-if="relay.connected && relay.roomId">
        <span class="relay-label">房间号</span>
        <code class="relay-code">{{ relay.roomId }}</code>
        <span class="relay-label">令牌</span>
        <code class="relay-code relay-token">{{ relay.token }}</code>
      </template>
      <template v-else>
        <span class="relay-wait">正在连接中继…</span>
      </template>
    </div>
    <div class="top-bar">
      <CurrentTraining />
    </div>
    <div class="main-content">
      <div class="panel panel-left">
        <TeachingPlan />
      </div>
      <div class="panel panel-video">
        <TeachingVideo />
      </div>
    </div>
  </div>
</template>

<style scoped>
.working-status {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  padding: var(--gap-md);
  gap: var(--gap-md);
}

.relay-strip {
  flex-shrink: 0;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px 16px;
  padding: 10px 14px;
  background: rgba(11, 41, 29, 0.85);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-md);
  font-size: var(--font-size-sm);
  color: var(--text-secondary);
}

.relay-label {
  font-weight: 700;
  color: var(--accent-yellow);
}

.relay-code {
  padding: 2px 8px;
  background: rgba(0, 0, 0, 0.35);
  border-radius: 4px;
  font-size: var(--font-size-xs);
  color: var(--text-primary);
  word-break: break-all;
}

.relay-token {
  max-width: min(100%, 360px);
}

.relay-err {
  color: var(--accent-red);
  font-weight: 700;
}

.relay-retry {
  margin-left: auto;
  padding: 4px 12px;
  border-radius: var(--radius-sm);
  border: 1px solid var(--accent-yellow);
  background: transparent;
  color: var(--accent-yellow);
  cursor: pointer;
  font-weight: 700;
}

.relay-wait {
  color: var(--text-primary);
}

.top-bar {
  flex-shrink: 0;
  height: 72px;
  background: var(--bg-secondary);
  border-bottom: 4px solid var(--accent-red);
  border-radius: var(--radius-md);
  overflow: hidden;
}

.main-content {
  flex: 1;
  display: grid;
  grid-template-columns: 280px 1fr;
  gap: var(--gap-md);
  min-height: 0;
}

.panel {
  background: rgba(18, 66, 47, 0.95);
  border: 2px solid var(--border-color);
  border-radius: var(--radius-lg);
  overflow: hidden;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.5);
}
</style>
