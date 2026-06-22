/**
 * Mock 数据服务 — 旅行笔记
 */
import type { TravelNote, NoteType } from '@/types'

const delay = (ms = 300) => new Promise(resolve => setTimeout(resolve, ms))

/** 预设标签 */
export const presetTags = [
  '风景', '美食', '住宿', '交通', '购物',
  '徒步', '海滩', '雪山', '古镇', '城市',
  '日出', '日落', '美食探店', '民宿推荐'
]

/** 模拟笔记列表 */
export const mockNotes: TravelNote[] = [
  {
    id: 'note_001',
    title: '西湖日落时分',
    content: '<p>今天在西湖边看到了最美的日落，苏堤上的垂柳在夕阳的余晖下显得格外温柔。</p><img src="https://picsum.photos/seed/westlake/600/400" />',
    type: 'mixed',
    images: [
      { tempFilePath: 'https://picsum.photos/seed/westlake1/400/300', remoteUrl: 'https://picsum.photos/seed/westlake1/400/300', width: 400, height: 300, compressed: true }
    ],
    location: { latitude: 30.2592, longitude: 120.1315, address: '浙江省杭州市西湖区西湖', name: '西湖' },
    tags: ['风景', '日落', '西湖'],
    createTime: '2024-01-20T17:30:00Z',
    updateTime: '2024-01-20T17:30:00Z',
    isDraft: false,
    isSynced: true
  },
  {
    id: 'note_002',
    title: '成都火锅探店 — 藏在巷子里的老味道',
    content: '<p>推荐这家开了20年的老火锅店，牛油锅底香浓，毛肚新鲜脆嫩。</p>',
    type: 'mixed',
    images: [
      { tempFilePath: 'https://picsum.photos/seed/hotpot1/400/300', remoteUrl: 'https://picsum.photos/seed/hotpot1/400/300', width: 400, height: 300, compressed: true },
      { tempFilePath: 'https://picsum.photos/seed/hotpot2/400/300', remoteUrl: 'https://picsum.photos/seed/hotpot2/400/300', width: 400, height: 300, compressed: true }
    ],
    location: { latitude: 30.5728, longitude: 104.0668, address: '四川省成都市锦江区', name: '巷子老火锅' },
    tags: ['美食', '火锅', '成都'],
    createTime: '2024-01-19T12:00:00Z',
    updateTime: '2024-01-19T12:00:00Z',
    isDraft: false,
    isSynced: true
  },
  {
    id: 'note_003',
    title: '徒步雨崩村 — 梅里雪山脚下的秘境',
    content: '<p>徒步6小时终于到达雨崩村，梅里雪山就在正对面，震撼！</p>',
    type: 'mixed',
    images: [
      { tempFilePath: 'https://picsum.photos/seed/yubeng1/400/300', remoteUrl: 'https://picsum.photos/seed/yubeng1/400/300', width: 400, height: 300, compressed: true }
    ],
    voice: { tempFilePath: '', duration: 45, format: 'mp3', fileSize: 320000 },
    location: { latitude: 28.3986, longitude: 98.8681, address: '云南省迪庆州德钦县', name: '雨崩村' },
    tags: ['徒步', '雪山', '风景'],
    createTime: '2024-01-18T08:00:00Z',
    updateTime: '2024-01-18T08:00:00Z',
    isDraft: false,
    isSynced: true
  },
  {
    id: 'note_004',
    title: '厦门鼓浪屿 — 钢琴之岛的悠闲时光',
    content: '<p>在鼓浪屿上散步，随处可以听到钢琴声。日光岩上的全景太美了。</p>',
    type: 'mixed',
    images: [
      { tempFilePath: 'https://picsum.photos/seed/gulangyu1/400/300', remoteUrl: 'https://picsum.photos/seed/gulangyu1/400/300', width: 400, height: 300, compressed: true }
    ],
    location: { latitude: 24.4479, longitude: 118.0686, address: '福建省厦门市思明区', name: '鼓浪屿' },
    tags: ['海滩', '风景', '美食'],
    createTime: '2024-01-15T14:00:00Z',
    updateTime: '2024-01-15T14:00:00Z',
    isDraft: false,
    isSynced: true
  }
]

export async function fetchNotes(): Promise<TravelNote[]> {
  await delay()
  return [...mockNotes]
}

export async function fetchNoteById(id: string): Promise<TravelNote | null> {
  await delay(200)
  return mockNotes.find(n => n.id === id) || null
}

export async function fetchNearbyNotes(
  lat: number, lng: number, _radius = 5000
): Promise<TravelNote[]> {
  await delay()
  // Mock: 返回所有笔记（实际项目中根据距离筛选）
  return [...mockNotes]
}
