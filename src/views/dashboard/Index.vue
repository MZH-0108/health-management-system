<template>
  <div class="dashboard-container">
    <div class="dashboard-header">
      <h1 class="title">社区智慧医疗健康管理系统 - 实时监控大屏</h1>
      <div class="header-info">
        <span class="time">{{ currentTime }}</span>
        <el-button type="primary" size="small" @click="goBack">
          <el-icon><ArrowLeft /></el-icon>
          返回系统
        </el-button>
      </div>
    </div>

    <div class="dashboard-content">
      <div class="stat-cards">
        <div
          v-for="(card, index) in statCards"
          :key="index"
          class="stat-card"
          :style="{ borderLeftColor: card.color }"
        >
          <div class="stat-info">
            <p class="stat-title">{{ card.title }}</p>
            <p class="stat-value">
              {{ card.value }}
              <span class="stat-unit" v-if="card.unit">{{ card.unit }}</span>
            </p>
            <p class="stat-change" :class="card.change >= 0 ? 'positive' : 'negative'">
              <el-icon>
                <component :is="card.change >= 0 ? 'Top' : 'Bottom'" />
              </el-icon>
              {{ Math.abs(card.change) }} 较昨日
            </p>
          </div>
          <div class="stat-icon" :style="{ backgroundColor: card.color + '20', color: card.color }">
            <el-icon :size="36">
              <component :is="card.icon" />
            </el-icon>
          </div>
        </div>
      </div>

      <div class="charts-row">
        <div class="chart-col">
          <div class="chart-box">
            <div class="chart-header">
              <h3 class="chart-title">实时水质数据</h3>
            </div>
            <div class="chart-body">
              <div class="water-quality-grid">
                <div
                  v-for="(item, index) in realTimeWaterData"
                  :key="index"
                  class="quality-item"
                  :class="item.status"
                >
                  <div class="quality-info">
                    <span class="quality-name">{{ item.name }}</span>
                    <span class="quality-range">正常值: {{ item.range }}</span>
                  </div>
                  <div class="quality-value">
                    <span class="value-num">{{ item.value }}</span>
                    <span class="value-unit">{{ item.unit }}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div class="chart-box">
            <div class="chart-header">
              <h3 class="chart-title">设备状态分布</h3>
            </div>
            <div class="chart-body">
              <div ref="deviceChartRef" class="chart"></div>
            </div>
          </div>
        </div>

        <div class="chart-col large">
          <div class="chart-box">
            <div class="chart-header">
              <h3 class="chart-title">站点分布监测</h3>
            </div>
            <div class="chart-body">
              <div class="site-list">
                <div
                  v-for="site in sites"
                  :key="site.id"
                  class="site-item"
                >
                  <div class="site-status" :class="site.status">
                    <el-icon :size="24">
                      <component :is="getSiteStatusIcon(site.status)" />
                    </el-icon>
                  </div>
                  <div class="site-info">
                    <h4 class="site-name">{{ site.name }}</h4>
                    <p class="site-address">{{ site.address }}</p>
                  </div>
                  <div class="site-detail">
                    <div class="detail-item">
                      <span class="detail-label">设备</span>
                      <span class="detail-value">{{ site.deviceCount }}台</span>
                    </div>
                    <div class="detail-item">
                      <span class="detail-label">状态</span>
                      <span class="detail-value" :class="site.status">
                        {{ getSiteStatusText(site.status) }}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div class="chart-box">
            <div class="chart-header">
              <h3 class="chart-title">24小时水质趋势</h3>
            </div>
            <div class="chart-body">
              <div ref="trendChartRef" class="chart"></div>
            </div>
          </div>
        </div>

        <div class="chart-col">
          <div class="chart-box">
            <div class="chart-header">
              <h3 class="chart-title">报警统计</h3>
            </div>
            <div class="chart-body">
              <div ref="alarmChartRef" class="chart"></div>
            </div>
          </div>

          <div class="chart-box">
            <div class="chart-header">
              <h3 class="chart-title">实时报警</h3>
            </div>
            <div class="chart-body">
              <div class="alarm-list">
                <div
                  v-for="alarm in recentAlarms"
                  :key="alarm.id"
                  class="alarm-item"
                  :class="alarm.level"
                >
                  <div class="alarm-level">
                    <el-icon><Warning /></el-icon>
                  </div>
                  <div class="alarm-content">
                    <p class="alarm-title">{{ alarm.deviceName }}</p>
                    <p class="alarm-desc">{{ alarm.message }}</p>
                    <p class="alarm-time">{{ alarm.createTime }}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import * as echarts from 'echarts'
import { mockSites, mockAlarms, mockDashboard, mockStatistics } from '@/mock/data.js'

const router = useRouter()
const currentTime = ref('')
const deviceChartRef = ref(null)
const trendChartRef = ref(null)
const alarmChartRef = ref(null)
let timer = null

const statCards = computed(() => [
  {
    title: '站点总数',
    value: mockStatistics.overview.totalSites,
    unit: '个',
    change: 0,
    icon: 'OfficeBuilding',
    color: '#409EFF'
  },
  {
    title: '在线设备',
    value: mockStatistics.overview.onlineDevices,
    unit: '台',
    change: 3,
    icon: 'Monitor',
    color: '#67C23A'
  },
  {
    title: '今日报警',
    value: mockStatistics.overview.todayAlarms,
    unit: '次',
    change: -2,
    icon: 'Warning',
    color: '#E6A23C'
  },
  {
    title: '待处理报警',
    value: mockStatistics.overview.unhandledAlarms,
    unit: '个',
    change: 1,
    icon: 'Bell',
    color: '#F56C6C'
  }
])

const realTimeWaterData = computed(() => mockDashboard.realTimeData)

const sites = computed(() => mockSites)

const recentAlarms = computed(() => mockAlarms.filter(a => a.status !== 'handled').slice(0, 4))

const updateTime = () => {
  const now = new Date()
  currentTime.value = now.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false
  }).replace(/\//g, '-')
}

const getSiteStatusIcon = (status) => {
  const icons = {
    online: 'CircleCheck',
    warning: 'WarningFilled',
    offline: 'CircleClose'
  }
  return icons[status] || 'CircleCheck'
}

const getSiteStatusText = (status) => {
  const texts = {
    online: '在线',
    warning: '告警',
    offline: '离线'
  }
  return texts[status] || '在线'
}

const initDeviceChart = () => {
  const chart = echarts.init(deviceChartRef.value)
  const option = {
    tooltip: {
      trigger: 'item',
      formatter: '{b}: {c}台 ({d}%)'
    },
    legend: {
      orient: 'vertical',
      right: '5%',
      top: 'center',
      textStyle: {
        color: '#fff'
      }
    },
    series: [
      {
        type: 'pie',
        radius: ['40%', '70%'],
        center: ['35%', '50%'],
        avoidLabelOverlap: false,
        itemStyle: {
          borderRadius: 10,
          borderColor: '#0f1a3a',
          borderWidth: 2
        },
        label: {
          show: false,
          position: 'center'
        },
        emphasis: {
          label: {
            show: true,
            fontSize: 16,
            fontWeight: 'bold',
            color: '#fff'
          }
        },
        labelLine: {
          show: false
        },
        data: [
          { value: mockStatistics.deviceStatus.online, name: '在线', itemStyle: { color: '#67C23A' } },
          { value: mockStatistics.deviceStatus.offline, name: '离线', itemStyle: { color: '#F56C6C' } },
          { value: mockStatistics.deviceStatus.warning, name: '告警', itemStyle: { color: '#E6A23C' } }
        ]
      }
    ]
  }
  chart.setOption(option)
  return chart
}

const initTrendChart = () => {
  const chart = echarts.init(trendChartRef.value)
  const trendData = mockStatistics.waterQualityTrend
  const option = {
    tooltip: {
      trigger: 'axis',
      backgroundColor: 'rgba(15, 26, 58, 0.8)',
      borderColor: '#36cfc9',
      textStyle: {
        color: '#fff'
      }
    },
    legend: {
      data: ['pH值', '浊度', '余氯'],
      textStyle: {
        color: '#fff'
      },
      top: 0
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      top: '15%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: trendData.xAxis,
      axisLine: {
        lineStyle: {
          color: '#36cfc9'
        }
      },
      axisLabel: {
        color: '#fff'
      }
    },
    yAxis: {
      type: 'value',
      splitLine: {
        lineStyle: {
          color: 'rgba(54, 207, 201, 0.2)'
        }
      },
      axisLine: {
        lineStyle: {
          color: '#36cfc9'
        }
      },
      axisLabel: {
        color: '#fff'
      }
    },
    series: [
      {
        name: 'pH值',
        type: 'line',
        stack: 'Total',
        data: trendData.ph,
        smooth: true,
        lineStyle: {
          color: '#409EFF',
          width: 2
        },
        itemStyle: {
          color: '#409EFF'
        },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: 'rgba(64, 158, 255, 0.3)' },
            { offset: 1, color: 'rgba(64, 158, 255, 0.05)' }
          ])
        }
      },
      {
        name: '浊度',
        type: 'line',
        stack: 'Total',
        data: trendData.turbidity,
        smooth: true,
        lineStyle: {
          color: '#67C23A',
          width: 2
        },
        itemStyle: {
          color: '#67C23A'
        },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: 'rgba(103, 194, 58, 0.3)' },
            { offset: 1, color: 'rgba(103, 194, 58, 0.05)' }
          ])
        }
      },
      {
        name: '余氯',
        type: 'line',
        stack: 'Total',
        data: trendData.chlorine,
        smooth: true,
        lineStyle: {
          color: '#E6A23C',
          width: 2
        },
        itemStyle: {
          color: '#E6A23C'
        },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: 'rgba(230, 162, 60, 0.3)' },
            { offset: 1, color: 'rgba(230, 162, 60, 0.05)' }
          ])
        }
      }
    ]
  }
  chart.setOption(option)
  return chart
}

const initAlarmChart = () => {
  const chart = echarts.init(alarmChartRef.value)
  const option = {
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow'
      },
      backgroundColor: 'rgba(15, 26, 58, 0.8)',
      borderColor: '#36cfc9',
      textStyle: {
        color: '#fff'
      }
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: ['紧急', '重要', '一般', '提示'],
      axisLine: {
        lineStyle: {
          color: '#36cfc9'
        }
      },
      axisLabel: {
        color: '#fff'
      }
    },
    yAxis: {
      type: 'value',
      splitLine: {
        lineStyle: {
          color: 'rgba(54, 207, 201, 0.2)'
        }
      },
      axisLine: {
        lineStyle: {
          color: '#36cfc9'
        }
      },
      axisLabel: {
        color: '#fff'
      }
    },
    series: [
      {
        type: 'bar',
        barWidth: '60%',
        data: [
          { value: mockStatistics.alarmStatistics.critical, itemStyle: { color: '#F56C6C' } },
          { value: mockStatistics.alarmStatistics.major, itemStyle: { color: '#E6A23C' } },
          { value: mockStatistics.alarmStatistics.warning, itemStyle: { color: '#409EFF' } },
          { value: mockStatistics.alarmStatistics.info, itemStyle: { color: '#909399' } }
        ],
        itemStyle: {
          borderRadius: [4, 4, 0, 0]
        }
      }
    ]
  }
  chart.setOption(option)
  return chart
}

const goBack = () => {
  router.push('/home')
}

onMounted(() => {
  updateTime()
  timer = setInterval(updateTime, 1000)

  const deviceChart = initDeviceChart()
  const trendChart = initTrendChart()
  const alarmChart = initAlarmChart()

  const handleResize = () => {
    deviceChart?.resize()
    trendChart?.resize()
    alarmChart?.resize()
  }
  window.addEventListener('resize', handleResize)

  onUnmounted(() => {
    clearInterval(timer)
    deviceChart?.dispose()
    trendChart?.dispose()
    alarmChart?.dispose()
    window.removeEventListener('resize', handleResize)
  })
})
</script>

<style lang="scss" scoped>
.dashboard-container {
  width: 100%;
  height: 100%;
  background: linear-gradient(135deg, #0a1628 0%, #0f1a3a 50%, #1a2a4a 100%);
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.dashboard-header {
  height: 80px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 40px;
  background: linear-gradient(90deg, rgba(15, 26, 58, 0.9) 0%, rgba(26, 42, 74, 0.9) 100%);
  border-bottom: 2px solid rgba(54, 207, 201, 0.3);

  .title {
    margin: 0;
    font-size: 28px;
    font-weight: bold;
    color: #36cfc9;
    text-shadow: 0 0 20px rgba(54, 207, 201, 0.5);
  }

  .header-info {
    display: flex;
    align-items: center;
    gap: 20px;

    .time {
      color: #36cfc9;
      font-size: 18px;
      font-weight: 500;
    }
  }
}

.dashboard-content {
  flex: 1;
  padding: 20px;
  overflow-y: auto;
}

.stat-cards {
  display: flex;
  gap: 20px;
  margin-bottom: 20px;

  .stat-card {
    flex: 1;
    background: rgba(15, 26, 58, 0.8);
    border-radius: 8px;
    padding: 20px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    border-left: 4px solid #409EFF;
    position: relative;
    overflow: hidden;

    &::before {
      content: '';
      position: absolute;
      top: 0;
      right: 0;
      width: 60px;
      height: 60px;
      background: radial-gradient(circle, rgba(54, 207, 201, 0.1) 0%, transparent 70%);
      border-radius: 0 8px 0 60px;
    }

    .stat-info {
      .stat-title {
        margin: 0 0 8px 0;
        color: #99a9bf;
        font-size: 14px;
      }

      .stat-value {
        margin: 0 0 8px 0;
        color: #fff;
        font-size: 32px;
        font-weight: bold;

        .stat-unit {
          font-size: 16px;
          margin-left: 5px;
        }
      }

      .stat-change {
        margin: 0;
        font-size: 12px;
        display: flex;
        align-items: center;
        gap: 3px;

        &.positive {
          color: #67C23A;
        }

        &.negative {
          color: #F56C6C;
        }
      }
    }

    .stat-icon {
      width: 60px;
      height: 60px;
      border-radius: 12px;
      display: flex;
      justify-content: center;
      align-items: center;
    }
  }
}

.charts-row {
  display: flex;
  gap: 20px;
  height: calc(100% - 180px);

  .chart-col {
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: 20px;

    &.large {
      flex: 2;
    }

    .chart-box {
      flex: 1;
      background: rgba(15, 26, 58, 0.8);
      border-radius: 8px;
      border: 1px solid rgba(54, 207, 201, 0.2);
      display: flex;
      flex-direction: column;
      min-height: 0;

      .chart-header {
        padding: 15px 20px;
        border-bottom: 1px solid rgba(54, 207, 201, 0.2);

        .chart-title {
          margin: 0;
          font-size: 16px;
          font-weight: 500;
          color: #36cfc9;
        }
      }

      .chart-body {
        flex: 1;
        padding: 15px;
        overflow-y: auto;
        min-height: 0;

        .chart {
          width: 100%;
          height: 100%;
          min-height: 200px;
        }
      }
    }
  }
}

.water-quality-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 10px;
  height: 100%;

  .quality-item {
    background: rgba(54, 207, 201, 0.05);
    border-radius: 8px;
    padding: 12px;
    border: 1px solid rgba(103, 194, 58, 0.3);

    .quality-info {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 8px;

      .quality-name {
        color: #fff;
        font-size: 14px;
        font-weight: 500;
      }

      .quality-range {
        color: #99a9bf;
        font-size: 12px;
      }
    }

    .quality-value {
      text-align: right;

      .value-num {
        color: #67C23A;
        font-size: 24px;
        font-weight: bold;
      }

      .value-unit {
        color: #99a9bf;
        font-size: 12px;
        margin-left: 4px;
      }
    }

    &.warning {
      border-color: rgba(230, 162, 60, 0.3);

      .quality-value .value-num {
        color: #E6A23C;
      }
    }

    &.abnormal {
      border-color: rgba(245, 108, 108, 0.3);

      .quality-value .value-num {
        color: #F56C6C;
      }
    }
  }
}

.site-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
  height: 100%;

  .site-item {
    display: flex;
    align-items: center;
    padding: 12px;
    background: rgba(54, 207, 201, 0.05);
    border-radius: 8px;
    gap: 12px;

    .site-status {
      width: 48px;
      height: 48px;
      border-radius: 50%;
      display: flex;
      justify-content: center;
      align-items: center;

      &.online {
        background: rgba(103, 194, 58, 0.2);
        color: #67C23A;
      }

      &.warning {
        background: rgba(230, 162, 60, 0.2);
        color: #E6A23C;
      }

      &.offline {
        background: rgba(245, 108, 108, 0.2);
        color: #F56C6C;
      }
    }

    .site-info {
      flex: 1;

      .site-name {
        margin: 0 0 4px 0;
        color: #fff;
        font-size: 14px;
        font-weight: 500;
      }

      .site-address {
        margin: 0;
        color: #99a9bf;
        font-size: 12px;
      }
    }

    .site-detail {
      display: flex;
      flex-direction: column;
      align-items: flex-end;
      gap: 4px;

      .detail-item {
        .detail-label {
          color: #99a9bf;
          font-size: 12px;
          margin-right: 8px;
        }

        .detail-value {
          color: #fff;
          font-size: 14px;
          font-weight: 500;

          &.online {
            color: #67C23A;
          }

          &.warning {
            color: #E6A23C;
          }

          &.offline {
            color: #F56C6C;
          }
        }
      }
    }
  }
}

.alarm-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
  height: 100%;

  .alarm-item {
    display: flex;
    gap: 10px;
    padding: 10px;
    background: rgba(54, 207, 201, 0.05);
    border-radius: 6px;
    border-left: 3px solid #67C23A;

    &.critical {
      border-left-color: #F56C6C;
      background: rgba(245, 108, 108, 0.05);
    }

    &.major {
      border-left-color: #E6A23C;
      background: rgba(230, 162, 60, 0.05);
    }

    &.warning {
      border-left-color: #409EFF;
      background: rgba(64, 158, 255, 0.05);
    }

    .alarm-level {
      color: #67C23A;

      .critical & {
        color: #F56C6C;
      }

      .major & {
        color: #E6A23C;
      }

      .warning & {
        color: #409EFF;
      }
    }

    .alarm-content {
      flex: 1;
      min-width: 0;

      .alarm-title {
        margin: 0 0 4px 0;
        color: #fff;
        font-size: 13px;
        font-weight: 500;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }

      .alarm-desc {
        margin: 0 0 4px 0;
        color: #99a9bf;
        font-size: 12px;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }

      .alarm-time {
        margin: 0;
        color: #666;
        font-size: 11px;
      }
    }
  }
}
</style>