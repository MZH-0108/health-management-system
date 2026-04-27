<template>
  <div class="home-container">
    <el-row :gutter="20" class="stat-row">
      <el-col :span="6" v-for="(stat, index) in statistics" :key="index">
        <el-card class="stat-card" :body-style="{ padding: '20px' }">
          <div class="stat-content">
            <div class="stat-info">
              <p class="stat-label">{{ stat.label }}</p>
              <p class="stat-value">
                <span class="number">{{ stat.value }}</span>
                <span class="unit" v-if="stat.unit">{{ stat.unit }}</span>
              </p>
              <p class="stat-trend" :class="stat.trend">
                <el-icon>
                  <component :is="stat.trend === 'up' ? 'TrendCharts' : 'TrendCharts'" />
                </el-icon>
                {{ stat.percent }}
              </p>
            </div>
            <div class="stat-icon" :style="{ backgroundColor: stat.color }">
              <el-icon :size="32">
                <component :is="stat.icon" />
              </el-icon>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="20" class="chart-row">
      <el-col :span="16">
        <el-card class="chart-card">
          <template #header>
            <div class="card-header">
              <span>水质趋势分析</span>
              <el-radio-group v-model="trendPeriod" size="small">
                <el-radio-button label="day">今日</el-radio-button>
                <el-radio-button label="week">本周</el-radio-button>
                <el-radio-button label="month">本月</el-radio-button>
              </el-radio-group>
            </div>
          </template>
          <div ref="trendChartRef" class="chart-container"></div>
        </el-card>
      </el-col>
      <el-col :span="8">
        <el-card class="chart-card">
          <template #header>
            <span>设备状态分布</span>
          </template>
          <div ref="deviceChartRef" class="chart-container"></div>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="20" class="alarm-row">
      <el-col :span="12">
        <el-card class="alarm-card">
          <template #header>
            <div class="card-header">
              <span>最新报警</span>
              <el-button type="primary" link @click="goToAlarm">查看全部</el-button>
            </div>
          </template>
          <el-table :data="recentAlarms" style="width: 100%">
            <el-table-column prop="level" label="级别" width="80">
              <template #default="{ row }">
                <el-tag :type="getAlarmTagType(row.level)" size="small">
                  {{ getAlarmLevelText(row.level) }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="deviceName" label="设备名称" />
            <el-table-column prop="message" label="报警内容" />
            <el-table-column prop="status" label="状态" width="80">
              <template #default="{ row }">
                <el-tag :type="getAlarmStatusTagType(row.status)" size="small">
                  {{ getAlarmStatusText(row.status) }}
                </el-tag>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card class="alarm-card">
          <template #header>
            <div class="card-header">
              <span>站点状态</span>
              <el-button type="primary" link @click="goToSite">查看全部</el-button>
            </div>
          </template>
          <el-table :data="sites" style="width: 100%">
            <el-table-column prop="name" label="站点名称" />
            <el-table-column prop="deviceCount" label="设备数" width="80" />
            <el-table-column prop="status" label="状态" width="80">
              <template #default="{ row }">
                <el-tag :type="getSiteTagType(row.status)" size="small">
                  {{ getSiteStatusText(row.status) }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="lastUpdate" label="更新时间" />
          </el-table>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import * as echarts from 'echarts'
import { mockSites, mockAlarms, mockStatistics } from '@/mock/data.js'

const router = useRouter()
const trendPeriod = ref('day')
const trendChartRef = ref(null)
const deviceChartRef = ref(null)

const statistics = computed(() => [
  {
    label: '站点总数',
    value: mockStatistics.overview.totalSites,
    unit: '个',
    icon: 'OfficeBuilding',
    color: '#409EFF',
    trend: 'up',
    percent: '+0%'
  },
  {
    label: '在线设备',
    value: mockStatistics.overview.onlineDevices,
    unit: '台',
    icon: 'Monitor',
    color: '#67C23A',
    trend: 'up',
    percent: '+3台'
  },
  {
    label: '今日报警',
    value: mockStatistics.overview.todayAlarms,
    unit: '次',
    icon: 'Warning',
    color: '#E6A23C',
    trend: 'down',
    percent: '-2次'
  },
  {
    label: '今日运维',
    value: mockStatistics.overview.todayOperations,
    unit: '次',
    icon: 'Tools',
    color: '#F56C6C',
    trend: 'up',
    percent: '+1次'
  }
])

const recentAlarms = computed(() => mockAlarms.slice(0, 5))

const sites = computed(() => mockSites)

const getAlarmLevelText = (level) => {
  const texts = {
    critical: '紧急',
    major: '重要',
    warning: '一般',
    info: '提示'
  }
  return texts[level] || '一般'
}

const getAlarmTagType = (level) => {
  const types = {
    critical: 'danger',
    major: 'warning',
    warning: 'primary',
    info: 'info'
  }
  return types[level] || 'info'
}

const getAlarmStatusText = (status) => {
  const texts = {
    unhandled: '未处理',
    handling: '处理中',
    handled: '已处理'
  }
  return texts[status] || '未处理'
}

const getAlarmStatusTagType = (status) => {
  const types = {
    unhandled: 'danger',
    handling: 'warning',
    handled: 'success'
  }
  return types[status] || 'info'
}

const getSiteStatusText = (status) => {
  const texts = {
    online: '在线',
    warning: '告警',
    offline: '离线'
  }
  return texts[status] || '在线'
}

const getSiteTagType = (status) => {
  const types = {
    online: 'success',
    warning: 'warning',
    offline: 'danger'
  }
  return types[status] || 'info'
}

const initTrendChart = () => {
  const chart = echarts.init(trendChartRef.value)
  const data = mockStatistics.waterQualityTrend
  const option = {
    tooltip: {
      trigger: 'axis'
    },
    legend: {
      data: ['pH值', '浊度', '余氯']
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: data.xAxis
    },
    yAxis: {
      type: 'value'
    },
    series: [
      {
        name: 'pH值',
        type: 'line',
        smooth: true,
        data: data.ph,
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
        smooth: true,
        data: data.turbidity,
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
        smooth: true,
        data: data.chlorine,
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

const initDeviceChart = () => {
  const chart = echarts.init(deviceChartRef.value)
  const data = mockStatistics.deviceStatus
  const option = {
    tooltip: {
      trigger: 'item'
    },
    legend: {
      bottom: '0%',
      left: 'center'
    },
    series: [
      {
        type: 'pie',
        radius: ['40%', '70%'],
        avoidLabelOverlap: false,
        itemStyle: {
          borderRadius: 10,
          borderColor: '#fff',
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
            fontWeight: 'bold'
          }
        },
        labelLine: {
          show: false
        },
        data: [
          { value: data.online, name: '在线', itemStyle: { color: '#67C23A' } },
          { value: data.offline, name: '离线', itemStyle: { color: '#F56C6C' } },
          { value: data.warning, name: '告警', itemStyle: { color: '#E6A23C' } }
        ]
      }
    ]
  }
  chart.setOption(option)
  return chart
}

const goToAlarm = () => {
  router.push('/fault-alarm')
}

const goToSite = () => {
  router.push('/site-monitoring')
}

onMounted(() => {
  const trendChart = initTrendChart()
  const deviceChart = initDeviceChart()

  const handleResize = () => {
    trendChart?.resize()
    deviceChart?.resize()
  }
  window.addEventListener('resize', handleResize)

  onUnmounted(() => {
    trendChart?.dispose()
    deviceChart?.dispose()
    window.removeEventListener('resize', handleResize)
  })
})
</script>

<style lang="scss" scoped>
.home-container {
  width: 100%;
  height: 100%;
}

.stat-row {
  margin-bottom: 20px;

  .stat-card {
    height: 120px;

    .stat-content {
      display: flex;
      justify-content: space-between;
      align-items: center;
      height: 100%;

      .stat-info {
        .stat-label {
          margin: 0 0 8px 0;
          color: #909399;
          font-size: 14px;
        }

        .stat-value {
          margin: 0 0 8px 0;

          .number {
            color: #303133;
            font-size: 28px;
            font-weight: bold;
          }

          .unit {
            color: #909399;
            font-size: 14px;
            margin-left: 5px;
          }
        }

        .stat-trend {
          margin: 0;
          font-size: 12px;
          display: flex;
          align-items: center;
          gap: 3px;

          &.up {
            color: #67C23A;
          }

          &.down {
            color: #F56C6C;
          }
        }
      }

      .stat-icon {
        width: 64px;
        height: 64px;
        border-radius: 12px;
        display: flex;
        justify-content: center;
        align-items: center;
        color: #fff;
      }
    }
  }
}

.chart-row {
  margin-bottom: 20px;

  .chart-card {
    height: 320px;

    .card-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .chart-container {
      width: 100%;
      height: calc(100% - 20px);
    }
  }
}

.alarm-row {
  .alarm-card {
    height: 280px;

    .card-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
  }
}
</style>