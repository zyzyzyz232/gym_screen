import { defineStore } from 'pinia'
import { ref, reactive, computed } from 'vue'

function emptySession() {
  return {
    plan: [],
    currentItemId: '',
    sessionElapsedSec: 0,
    blockRemainingSec: 0,
    paused: true,
    videoPlaying: false,
    overlaySkeleton: false,
    overlayError: false,
    networkOk: true,
    systemOk: true,
  }
}

let wsRef = /** @type {WebSocket | null} */ (null)

export const useRelaySessionStore = defineStore('relaySession', () => {
  const session = reactive(emptySession())

  /** @param {unknown} s */
  function applyServerState(s) {
    if (!s || typeof s !== 'object') return
    const o = /** @type {Record<string, unknown>} */ (s)
    if (Array.isArray(o.plan)) session.plan = /** @type {typeof session.plan} */ (o.plan)
    if (typeof o.currentItemId === 'string') session.currentItemId = o.currentItemId
    if (typeof o.sessionElapsedSec === 'number') session.sessionElapsedSec = o.sessionElapsedSec
    if (typeof o.blockRemainingSec === 'number') session.blockRemainingSec = o.blockRemainingSec
    if (typeof o.paused === 'boolean') session.paused = o.paused
    if (typeof o.videoPlaying === 'boolean') session.videoPlaying = o.videoPlaying
    if (typeof o.overlaySkeleton === 'boolean') session.overlaySkeleton = o.overlaySkeleton
    if (typeof o.overlayError === 'boolean') session.overlayError = o.overlayError
    if (typeof o.networkOk === 'boolean') session.networkOk = o.networkOk
    if (typeof o.systemOk === 'boolean') session.systemOk = o.systemOk
  }

  const connected = ref(false)
  const roomId = ref('')
  const token = ref('')
  const lastError = ref('')

  const relayConfigured = computed(() => {
    const u = import.meta.env.VITE_RELAY_WS
    return typeof u === 'string' && u.trim().length > 0
  })

  function disconnect() {
    if (wsRef) {
      try {
        wsRef.close()
      } catch {
        /* ignore */
      }
      wsRef = null
    }
    connected.value = false
  }

  function connect() {
    if (!relayConfigured.value) return
    const url = String(import.meta.env.VITE_RELAY_WS).trim()
    lastError.value = ''
    disconnect()

    const ws = new WebSocket(url)
    wsRef = ws

    ws.onopen = () => {
      ws.send(JSON.stringify({ type: 'join', role: 'display' }))
    }

    ws.onmessage = (ev) => {
      try {
        const msg = JSON.parse(String(ev.data))
        if (msg.type === 'joined') {
          roomId.value = msg.roomId ?? ''
          token.value = msg.token ?? ''
          if (msg.state) applyServerState(msg.state)
          connected.value = true
          lastError.value = ''
          return
        }
        if (msg.type === 'state' && msg.state) {
          applyServerState(msg.state)
          return
        }
        if (msg.type === 'error') {
          lastError.value = msg.message || msg.code || '中继错误'
        }
      } catch {
        lastError.value = '无效中继消息'
      }
    }

    ws.onerror = () => {
      if (!lastError.value) lastError.value = 'WebSocket 错误'
    }

    ws.onclose = () => {
      connected.value = false
      wsRef = null
    }
  }

  return {
    session,
    connected,
    roomId,
    token,
    lastError,
    relayConfigured,
    connect,
    disconnect,
  }
})
