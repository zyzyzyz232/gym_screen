import type { CourtAssignment } from '../types/api'

export const courtAssignments: CourtAssignment[] = [
  {
    courtId: 1,
    groups: [
      { groupName: '组A', students: ['张三'] },
      { groupName: '组D', students: ['李四'] },
    ],
  },
  {
    courtId: 2,
    groups: [
      { groupName: '组B', students: ['张三'] },
      { groupName: '组C', students: ['李五'] },
    ],
  },
  {
    courtId: 3,
    groups: [
      { groupName: '组C', students: ['张三'] },
      { groupName: '组D', students: ['李六'] },
    ],
  },
  {
    courtId: 4,
    groups: [
      { groupName: '组A', students: ['张三', '李四'] },
      { groupName: '组D', students: ['张和', '李四'] },
    ],
  },
  {
    courtId: 5,
    groups: [
      { groupName: '组A', students: ['张二'] },
      { groupName: '组A', students: ['李三'] },
    ],
  },
  {
    courtId: 6,
    groups: [
      { groupName: '组B', students: ['张二'] },
      { groupName: '组C', students: ['李四'] },
    ],
  },
  {
    courtId: 7,
    groups: [
      { groupName: '组F', students: ['张三'] },
      { groupName: '组D', students: ['李硅'] },
    ],
  },
  {
    courtId: 8,
    groups: [
      { groupName: '组A', students: ['张三', '李四'] },
      { groupName: '组H', students: ['李四'] },
    ],
  },
]
