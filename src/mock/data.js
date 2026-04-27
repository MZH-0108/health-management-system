export const mockSites = [
  {
    id: 1,
    name: '阳光社区卫生服务中心',
    address: '阳光路123号',
    status: 'online',
    deviceCount: 15,
    lastUpdate: '2026-04-27 10:30:00',
    lat: 39.9042,
    lng: 116.4074
  },
  {
    id: 2,
    name: '幸福社区卫生服务站',
    address: '幸福街45号',
    status: 'online',
    deviceCount: 12,
    lastUpdate: '2026-04-27 10:28:00',
    lat: 39.9142,
    lng: 116.4174
  },
  {
    id: 3,
    name: '和平社区卫生服务中心',
    address: '和平大道789号',
    status: 'warning',
    deviceCount: 18,
    lastUpdate: '2026-04-27 09:45:00',
    lat: 39.8942,
    lng: 116.3974
  },
  {
    id: 4,
    name: '民主社区卫生服务站',
    address: '民主路56号',
    status: 'online',
    deviceCount: 8,
    lastUpdate: '2026-04-27 10:32:00',
    lat: 39.9242,
    lng: 116.4274
  },
  {
    id: 5,
    name: '富强社区卫生服务中心',
    address: '富强路999号',
    status: 'offline',
    deviceCount: 20,
    lastUpdate: '2026-04-26 18:00:00',
    lat: 39.8842,
    lng: 116.3874
  }
]

export const mockWaterQuality = [
  {
    id: 1,
    siteId: 1,
    siteName: '阳光社区卫生服务中心',
    ph: 7.2,
    turbidity: 0.8,
    chlorine: 0.3,
    temperature: 22.5,
    conductivity: 450,
    status: 'normal',
    updateTime: '2026-04-27 10:30:00'
  },
  {
    id: 2,
    siteId: 2,
    siteName: '幸福社区卫生服务站',
    ph: 7.5,
    turbidity: 1.2,
    chlorine: 0.25,
    temperature: 23.1,
    conductivity: 480,
    status: 'warning',
    updateTime: '2026-04-27 10:28:00'
  },
  {
    id: 3,
    siteId: 3,
    siteName: '和平社区卫生服务中心',
    ph: 6.8,
    turbidity: 2.5,
    chlorine: 0.15,
    temperature: 24.2,
    conductivity: 520,
    status: 'abnormal',
    updateTime: '2026-04-27 09:45:00'
  },
  {
    id: 4,
    siteId: 4,
    siteName: '民主社区卫生服务站',
    ph: 7.3,
    turbidity: 0.6,
    chlorine: 0.35,
    temperature: 21.8,
    conductivity: 430,
    status: 'normal',
    updateTime: '2026-04-27 10:32:00'
  }
]

export const mockDevices = [
  {
    id: 1,
    name: '水质监测仪-001',
    type: '水质监测',
    model: 'WM-2000',
    siteId: 1,
    siteName: '阳光社区卫生服务中心',
    status: 'online',
    lastCheck: '2026-04-27 10:30:00',
    runTime: 12580,
    health: 95
  },
  {
    id: 2,
    name: '智能水表-001',
    type: '智能水表',
    model: 'SM-1000',
    siteId: 1,
    siteName: '阳光社区卫生服务中心',
    status: 'online',
    lastCheck: '2026-04-27 10:29:00',
    runTime: 8960,
    health: 98
  },
  {
    id: 3,
    name: '水质监测仪-002',
    type: '水质监测',
    model: 'WM-2000',
    siteId: 2,
    siteName: '幸福社区卫生服务站',
    status: 'warning',
    lastCheck: '2026-04-27 10:28:00',
    runTime: 15200,
    health: 72
  },
  {
    id: 4,
    name: '智能水表-002',
    type: '智能水表',
    model: 'SM-1000',
    siteId: 3,
    siteName: '和平社区卫生服务中心',
    status: 'offline',
    lastCheck: '2026-04-26 18:00:00',
    runTime: 20500,
    health: 45
  },
  {
    id: 5,
    name: '水质监测仪-003',
    type: '水质监测',
    model: 'WM-2000',
    siteId: 4,
    siteName: '民主社区卫生服务站',
    status: 'online',
    lastCheck: '2026-04-27 10:32:00',
    runTime: 5680,
    health: 99
  }
]

export const mockAlarms = [
  {
    id: 1,
    siteId: 3,
    siteName: '和平社区卫生服务中心',
    deviceName: '水质监测仪-002',
    type: '水质异常',
    level: 'critical',
    message: 'pH值低于正常值，当前值：6.8',
    status: 'unhandled',
    createTime: '2026-04-27 09:45:00',
    handler: null,
    handleTime: null,
    handleResult: null
  },
  {
    id: 2,
    siteId: 5,
    siteName: '富强社区卫生服务中心',
    deviceName: '智能水表-003',
    type: '设备离线',
    level: 'major',
    message: '设备离线超过6小时',
    status: 'unhandled',
    createTime: '2026-04-27 06:00:00',
    handler: null,
    handleTime: null,
    handleResult: null
  },
  {
    id: 3,
    siteId: 2,
    siteName: '幸福社区卫生服务站',
    deviceName: '水质监测仪-002',
    type: '浊度异常',
    level: 'warning',
    message: '浊度值偏高，当前值：1.2 NTU',
    status: 'handling',
    createTime: '2026-04-27 10:28:00',
    handler: '张工',
    handleTime: '2026-04-27 10:30:00',
    handleResult: null
  },
  {
    id: 4,
    siteId: 1,
    siteName: '阳光社区卫生服务中心',
    deviceName: '智能水表-001',
    type: '流量异常',
    level: 'warning',
    message: '瞬时流量异常波动',
    status: 'handled',
    createTime: '2026-04-27 08:15:00',
    handler: '李工',
    handleTime: '2026-04-27 08:45:00',
    handleResult: '已检查，为正常波动，设备状态良好'
  }
]

export const mockOperationRecords = [
  {
    id: 1,
    siteId: 1,
    siteName: '阳光社区卫生服务中心',
    type: '巡检',
    operator: '张工',
    content: '日常巡检，设备运行正常',
    createTime: '2026-04-27 09:00:00',
    status: 'completed',
    costTime: 45,
    remark: '无异常'
  },
  {
    id: 2,
    siteId: 2,
    siteName: '幸福社区卫生服务站',
    type: '维修',
    operator: '李工',
    content: '更换水质监测仪传感器',
    createTime: '2026-04-27 10:00:00',
    status: 'processing',
    costTime: null,
    remark: '正在进行中'
  },
  {
    id: 3,
    siteId: 3,
    siteName: '和平社区卫生服务中心',
    type: '保养',
    operator: '王工',
    content: '设备季度保养',
    createTime: '2026-04-26 14:00:00',
    status: 'completed',
    costTime: 120,
    remark: '完成设备清洁、校准、紧固'
  },
  {
    id: 4,
    siteId: 4,
    siteName: '民主社区卫生服务站',
    type: '巡检',
    operator: '赵工',
    content: '周巡检',
    createTime: '2026-04-25 08:30:00',
    status: 'completed',
    costTime: 30,
    remark: '一切正常'
  }
]

export const mockUsers = [
  {
    id: 1,
    username: 'admin',
    name: '管理员',
    role: '超级管理员',
    department: '技术部',
    phone: '13800138000',
    email: 'admin@example.com',
    status: 'enabled',
    createTime: '2026-01-01 00:00:00'
  },
  {
    id: 2,
    username: 'zhanggong',
    name: '张工',
    role: '运维工程师',
    department: '运维部',
    phone: '13800138001',
    email: 'zhanggong@example.com',
    status: 'enabled',
    createTime: '2026-02-15 09:00:00'
  },
  {
    id: 3,
    username: 'ligong',
    name: '李工',
    role: '运维工程师',
    department: '运维部',
    phone: '13800138002',
    email: 'ligong@example.com',
    status: 'enabled',
    createTime: '2026-03-01 14:00:00'
  },
  {
    id: 4,
    username: 'viewer',
    name: '查看员',
    role: '查看人员',
    department: '办公室',
    phone: '13800138003',
    email: 'viewer@example.com',
    status: 'disabled',
    createTime: '2026-03-15 10:00:00'
  }
]

export const mockStatistics = {
  overview: {
    totalSites: 5,
    onlineSites: 3,
    offlineSites: 1,
    warningSites: 1,
    totalDevices: 73,
    onlineDevices: 58,
    offlineDevices: 10,
    warningDevices: 5,
    todayAlarms: 8,
    unhandledAlarms: 2,
    todayOperations: 5,
    completedOperations: 3
  },
  waterQualityTrend: {
    xAxis: ['00:00', '04:00', '08:00', '12:00', '16:00', '20:00'],
    ph: [7.2, 7.1, 7.3, 7.2, 7.4, 7.3],
    turbidity: [0.8, 0.9, 0.7, 0.8, 0.9, 0.8],
    chlorine: [0.3, 0.32, 0.28, 0.3, 0.31, 0.29]
  },
  deviceStatus: {
    online: 58,
    offline: 10,
    warning: 5
  },
  alarmStatistics: {
    critical: 2,
    major: 3,
    warning: 3,
    info: 0
  },
  monthlyOperations: {
    xAxis: ['1月', '2月', '3月', '4月', '5月', '6月'],
    data: [120, 135, 142, 128, 0, 0]
  }
}

export const mockDashboard = {
  statistics: [
    { title: '站点总数', value: 5, icon: 'OfficeBuilding', color: '#409EFF', change: 0 },
    { title: '设备总数', value: 73, icon: 'Monitor', color: '#67C23A', change: 3 },
    { title: '今日报警', value: 8, icon: 'Warning', color: '#E6A23C', change: -2 },
    { title: '今日运维', value: 5, icon: 'Tools', color: '#F56C6C', change: 1 }
  ],
  mapData: [
    { name: '阳光社区', value: [116.4074, 39.9042, 15] },
    { name: '幸福社区', value: [116.4174, 39.9142, 12] },
    { name: '和平社区', value: [116.3974, 39.8942, 18] },
    { name: '民主社区', value: [116.4274, 39.9242, 8] },
    { name: '富强社区', value: [116.3874, 39.8842, 20] }
  ],
  realTimeData: [
    { name: 'pH值', value: 7.2, unit: 'pH', status: 'normal', range: '6.5-8.5' },
    { name: '浊度', value: 0.8, unit: 'NTU', status: 'normal', range: '≤1.0' },
    { name: '余氯', value: 0.3, unit: 'mg/L', status: 'normal', range: '≥0.05' },
    { name: '温度', value: 22.5, unit: '℃', status: 'normal', range: '-' }
  ]
}