<script setup>
import { ref, watch, onUnmounted, computed, nextTick } from 'vue'
import { useIntervalFn } from '@vueuse/core'
import { currentTraining } from '../mocks/currentTraining'
import { useRelaySessionStore } from '../stores/relaySession'

const props = defineProps({
  videoUrl: { type: String, default: '' },
  videoFile: { type: File, default: null },
})

const relay = useRelaySessionStore()
const remainingSeconds = ref(currentTraining.remainingSeconds)

const objectUrl = ref('')
const scanPos = ref(0)
const videoRef = ref(null)

watch(
  () => props.videoFile,
  (file) => {
    if (objectUrl.value) URL.revokeObjectURL(objectUrl.value)
    objectUrl.value = file ? URL.createObjectURL(file) : ''
  },
  { immediate: true },
)

onUnmounted(() => {
  if (objectUrl.value) URL.revokeObjectURL(objectUrl.value)
})

const useRelay = computed(() => relay.relayConfigured && relay.connected)

const currentPlanItem = computed(() => {
  if (!useRelay.value) return null
  return relay.session.plan.find((p) => p.id === relay.session.currentItemId) ?? null
})

const relayVideoUrl = computed(() => currentPlanItem.value?.videoUrl || '')

const instructionText = computed(() => currentPlanItem.value?.instruction || '')
useIntervalFn(() => {
  if (useRelay.value) return
  remainingSeconds.value = Math.max(0, remainingSeconds.value - 1)
}, 1000)

const remainingDisplay = computed(() => {
  const sec = useRelay.value ? relay.session.blockRemainingSec : remainingSeconds.value
  const m = Math.floor(sec / 60)
  const s = sec % 60
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
})

const activeSrc = computed(() => {
  if (useRelay.value) return relayVideoUrl.value
  return objectUrl.value || props.videoUrl
})

watch(
  () => [useRelay.value, relay.session.videoPlaying, activeSrc.value],
  async () => {
    if (!useRelay.value) return
    await nextTick()
    const v = videoRef.value
    if (!v) return
    if (relay.session.videoPlaying) void v.play().catch(() => {})
    else v.pause()
  },
  { flush: 'post' },
)

let scanTimer = setInterval(() => {
  scanPos.value = scanPos.value > 100 ? -20 : scanPos.value + 0.8
}, 30)
onUnmounted(() => clearInterval(scanTimer))
</script>

<template>
  <div class="teaching-video">
    <div v-if="useRelay && instructionText" class="instruction-banner">
      {{ instructionText }}
    </div>
    <div class="video-wrap">
      <video
        v-if="activeSrc"
        ref="videoRef"
        class="video-player"
        :src="activeSrc"
        :controls="!useRelay"
        :autoplay="!useRelay"
        muted
        loop
        playsinline
      />
      <div v-else class="placeholder">
        <!-- HUD 四角装饰 -->
        <div class="hud hud-tl"></div>
        <div class="hud hud-tr"></div>
        <div class="hud hud-bl"></div>
        <div class="hud hud-br"></div>

        <!-- 扫描线 -->
        <div class="scan-line" :style="{ top: scanPos + '%' }"></div>

        <!-- 骨骼占位 -->
        <div class="skeleton-wrap">
          <div class="joint joint-head"></div>
          <div class="limb limb-v"></div>
          <div class="limb limb-h"></div>
          <div class="joint joint-l"></div>
          <div class="joint joint-r"></div>
          <div class="orbit"></div>
        </div>
        <span class="placeholder-label">
          {{ useRelay ? '等待教学视频地址（setPlan 含 videoUrl）' : '骨骼线 / 错误高亮占位' }}
        </span>

        <!-- relay 覆盖层 -->
        <div v-if="useRelay && relay.session.overlaySkeleton" class="overlay overlay-skel">
          骨骼线占位
        </div>
        <div v-if="useRelay && relay.session.overlayError" class="overlay overlay-err">
          错误高亮占位
        </div>

        <!-- AI 分析标记 -->
        <div class="rec-badge">
          <span class="rec-dot"></span>
          <span class="rec-text">AI_ANALYSIS</span>
        </div>
      </div>
      <div class="video-time-badge">
        <span class="time-label">剩余时间</span>
        <span class="time-value">{{ remainingDisplay }}</span>
      </div>
    </div>

    <!-- 底部信息栏 -->
    <div class="video-footer">
      <div class="footer-left">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="footer-icon">
          <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/>
          <circle cx="12" cy="13" r="4"/>
        </svg>
        {{ useRelay ? '遥控视频 REMOTE' : '本地视频 SOURCE' }}
      </div>
      <div class="footer-center">
        <div class="divider"></div>
        教学/动作纠错演示视频
        <div class="divider"></div>
      </div>
      <div class="footer-right">
        <span v-if="useRelay" class="play-hint">
          {{ relay.session.videoPlaying ? '▶ 播放中' : '⏸ 已暂停' }}
        </span>
      </div>
    </div>
  </div>
</template>

<style scoped>
.teaching-video {
  height: 100%;
  display: flex;
  flex-direction: column;
  padding: var(--gap-lg);
  gap: var(--gap-md);
}

.instruction-banner {
  flex-shrink: 0;
  padding: 10px 14px;
  background: rgba(11, 41, 29, 0.75);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-sm);
  font-size: var(--font-size-sm);
  color: var(--text-primary);
  line-height: 1.4;
}

.video-wrap {
  flex: 1;
  min-height: 0;
  border-radius: var(--radius-md);
  overflow: hidden;
  border: 2px solid var(--border-color);
  background: var(--bg-card);
  position: relative;
}

.video-player {
  width: 100%; height: 100%;
  object-fit: contain;
  display: block;
}

.video-time-badge {
  position: absolute;
  right: 14px;
  bottom: 14px;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 6px 10px;
  background: rgba(0, 0, 0, 0.6);
  border: 1px solid rgba(255, 255, 255, 0.25);
  border-radius: 999px;
  backdrop-filter: blur(2px);
  z-index: 4;
}

.time-label {
  font-size: var(--font-size-xs);
  color: var(--text-secondary);
}

.time-value {
  font-size: var(--font-size-sm);
  font-family: monospace;
  font-weight: 900;
  letter-spacing: 0.08em;
  color: var(--accent-red);
}

/* 占位区 */
.placeholder {
  width: 100%; height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: var(--gap-md);
  position: relative;
}

.overlay {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 900;
  letter-spacing: 0.1em;
  z-index: 3;
  pointer-events: none;
}
.overlay-skel {
  background: rgba(0, 0, 0, 0.45);
  color: var(--accent-yellow);
}
.overlay-err {
  background: rgba(255, 107, 107, 0.25);
  color: var(--accent-red);
}

/* HUD 四角 */
.hud {
  position: absolute;
  width: 28px; height: 28px;
  border-color: rgba(255, 217, 61, 0.5);
  border-style: solid;
}
.hud-tl { top: 16px; left: 16px; border-width: 2px 0 0 2px; }
.hud-tr { top: 16px; right: 16px; border-width: 2px 2px 0 0; }
.hud-bl { bottom: 16px; left: 16px; border-width: 0 0 2px 2px; }
.hud-br { bottom: 16px; right: 16px; border-width: 0 2px 2px 0; }

/* 扫描线 */
.scan-line {
  position: absolute;
  left: 0; right: 0;
  height: 2px;
  background: var(--accent-red);
  opacity: 0.4;
  box-shadow: 0 0 10px var(--accent-red);
  z-index: 2;
  pointer-events: none;
}

/* 骨骼占位 */
.skeleton-wrap {
  position: relative;
  width: 100px; height: 100px;
}

.joint {
  position: absolute;
  border-radius: 50%;
  border: 3px solid var(--accent-red);
}
.joint-head { width: 16px; height: 16px; top: 0; left: 50%; transform: translateX(-50%); }
.joint-l { width: 12px; height: 12px; top: 32px; left: 16px; background: var(--accent-yellow); border: none; }
.joint-r { width: 12px; height: 12px; top: 32px; right: 16px; background: var(--accent-yellow); border: none; }

.limb {
  position: absolute;
  background: rgba(161, 243, 208, 0.4);
}
.limb-v { width: 2px; height: 48px; top: 16px; left: 50%; transform: translateX(-50%); }
.limb-h { height: 2px; width: 68px; top: 32px; left: 16px; }

.orbit {
  position: absolute;
  inset: -16px;
  border: 1px dashed rgba(255,255,255,0.15);
  border-radius: var(--radius-sm);
  animation: spin 10s linear infinite;
}
@keyframes spin { to { transform: rotate(360deg); } }

.placeholder-label {
  font-size: var(--font-size-sm);
  letter-spacing: 0.15em;
  color: var(--text-primary);
  background: rgba(0,0,0,0.2);
  padding: 6px 20px;
  border-radius: 999px;
  z-index: 1;
}

/* AI 标记 */
.rec-badge {
  position: absolute;
  top: 20px; right: 20px;
  display: flex; align-items: center; gap: 6px;
}
.rec-dot {
  width: 8px; height: 8px;
  border-radius: 50%;
  background: var(--accent-red);
  animation: pulse 1s ease-in-out infinite;
}
@keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.3} }
.rec-text {
  font-size: var(--font-size-xs);
  font-family: monospace;
  letter-spacing: 0.1em;
  color: var(--text-secondary);
}

/* 底部信息栏 */
.video-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-shrink: 0;
}

.footer-left {
  display: flex; align-items: center; gap: 6px;
  font-size: var(--font-size-sm);
  color: var(--text-secondary);
}
.footer-icon { width: 16px; height: 16px; }

.footer-center {
  display: flex; align-items: center; gap: 10px;
  font-size: var(--font-size-base);
  font-weight: 700;
  letter-spacing: 0.1em;
  color: var(--text-primary);
}
.divider {
  width: 28px; height: 1px;
  background: currentColor;
  opacity: 0.3;
}

.footer-right {
  width: 120px;
  text-align: right;
  font-size: var(--font-size-xs);
  font-weight: 700;
  color: var(--accent-yellow);
}
.play-hint {
  letter-spacing: 0.05em;
}
</style>
