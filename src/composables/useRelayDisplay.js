import { onMounted, onUnmounted } from 'vue'
import { useRelaySessionStore } from '../stores/relaySession'

/**
 * 大屏端：在挂载时连接中继（若已配置 VITE_RELAY_WS），卸载时断开。
 */
export function useRelayDisplay() {
  const relay = useRelaySessionStore()

  onMounted(() => {
    if (relay.relayConfigured) relay.connect()
  })

  onUnmounted(() => {
    if (relay.relayConfigured) relay.disconnect()
  })

  return relay
}
