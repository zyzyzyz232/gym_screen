/* API 层 - 后续替换为真实 fetch */
import type { ClassSessionResponse } from '../types/api'
import { courtAssignments } from '../mocks/courtAssignments'
import { teachingPlan } from '../mocks/teachingPlan'
import { currentTraining } from '../mocks/currentTraining'
import { systemStatus } from '../mocks/systemStatus'

export async function fetchClassSession(): Promise<ClassSessionResponse> {
  // 模拟异步，后续改为: return fetch('/api/class-session').then(r => r.json())
  return Promise.resolve({
    courtAssignments,
    teachingPlan,
    currentTraining,
    systemStatus,
  })
}
