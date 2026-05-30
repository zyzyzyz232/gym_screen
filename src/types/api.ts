/* API 响应类型 - 后续替换为真实接口 */

export interface CourtGroup {
  groupName: string
  students: string[]
}

export interface CourtAssignment {
  courtId: number
  groups: CourtGroup[]
}

export interface PlanItem {
  id: string
  name: string
  durationMinutes: number
}

export interface CurrentTraining {
  currentItem: string
  keyPoints: string
  remainingSeconds: number
  elapsedSeconds: number
}

export interface SystemStatus {
  networkStatus: '正常' | '异常'
  message?: string
}

export interface ClassSessionResponse {
  courtAssignments: CourtAssignment[]
  teachingPlan: PlanItem[]
  currentTraining: CurrentTraining
  systemStatus: SystemStatus
}
