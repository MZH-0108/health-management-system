<template>
  <div class="data-analysis-container">
    <el-card class="filter-card">
      <el-form :inline="true" :model="searchForm">
        <el-form-item label="时间范围">
          <el-date-picker
            v-model="searchForm.dateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            value-format="YYYY-MM-DD"
          />
        </el-form-item>
        <el-form-item label="统计类型">
          <el-select v-model="searchForm.type" placeholder="请选择类型" style="width: 150px">
            <el-option label="站点统计" value="site" />
            <el-option label="设备统计" value="device" />
            <el-option label="报警统计" value="alarm" />
            <el-option label="运维统计" value="operation" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">
            <el-icon><Search /></el-icon>
            查询
          </el-button>
          <el-button @click="handleReset">
            <el-icon><Refresh /></el-icon>
            重置
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-row :gutter="20" class="chart-row">
      <el-col :span="12">
        <el-card class="chart-card">
          <template #header>
            <span>站点设备分布</span>
          </template>
          <div ref="siteChartRef" class="chart-container"></div>
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card class="chart-card">
          <template #header>
            <span>设备状态占比</span>
          </template>
          <div ref="deviceChartRef" class="chart-container"></div>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="20" class="chart-row">
      <el-col :span="16">
        <el-card class="chart-card">
          <template #header>
            <div class="card-header">
              <span>月度运维趋势</span>
              <el-radio-group v-model="chartType" size="small">
                <el-radio-button label="line">折线图</el-radio-button>
                <el-radio-button label="bar">柱状图</el-radio-button>
              </el-radio-group>
            </div>
          </template>
          <div ref="operationChartRef" class="chart-container"></div>
        </el-card>
      </el-col>
      <el-col :span="8">
        <el-card class="chart-card">
          <template #header>
            <span>报警级别分布</span>
          </template>
          <div ref="alarmChartRef" class="chart-container"></div>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="20" class="chart-row">
      <el-col :span="12">
        <el-card class="chart-card">
          <template #header>
            <span>水质指标达标率趋势</span>
          </template>
          <div ref="waterChartRef" class="chart-container"></div>
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card class="chart-card">
          <template #header>
            <span>设备健康度分布</span>
          </template>
          <div ref="healthChartRef" class="chart-container"></div>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup>
import { ref, reactive, watch, onMounted, onUnmounted } from 'vue'
import { ElMessage } from 'element-plus'
import * as echarts from 'echarts'
import { mockSites, mockDevices, mockStatistics } from '@/mock/data.js'

const chartType = ref('line')
const siteChartRef = ref(null)
const deviceChartRef = ref(null)
const operationChartRef = ref(null)
const alarmChartRef = ref(null)
const waterChartRef = ref(null)
const healthChartRef = ref(null)

const searchForm = reactive({
  dateRange: [],
  type: ''
})

const handleSearch = () => {
  ElMessage.success('查询成功')
}

const handleReset = () => {
  searchForm.dateRange = []
  searchForm.type = ''
  ElMessage.success('已重置')
}

const initSiteChart = () => {
  const chart = echarts.init(siteChartRef.value)
  const option = {
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow'
      }
    },
    legend: {
      data: ['设备数量', '在线设备']
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: mockSites.map(s => s.name),
      axisLabel: {
        interval: 0,
        rotate: 30
      }
    },
    yAxis: {
      type: 'value'
    },
    series: [
      {
        name: '设备数量',
        type: 'bar',
        data: mockSites.map(s => s.deviceCount),
        itemStyle: {
          color: '#409EFF'
        }
      },
      {
        name: '在线设备',
        type: 'bar',
        data: mockSites.map(s => Math.floor(s.deviceCount * 0.85)),
        itemStyle: {
          color: '#67C23A'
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
          show: true,
          formatter: '{b}: {c}台'
        },
        emphasis: {
          label: {
            show: true,
            fontSize: 16,
            fontWeight: 'bold'
          }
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

const initOperationChart = (type = 'line') => {
  const chart = echarts.init(operationChartRef.value)
  const data = mockStatistics.monthlyOperations
  const option = {
    tooltip: {
      trigger: 'axis'
    },
    legend: {
      data: ['运维次数']
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      boundaryGap: type === 'bar',
      data: data.xAxis
    },
    yAxis: {
      type: 'value'
    },
    series: [
      {
        name: '运维次数',
        type: type,
        smooth: type === 'line',
        data: data.data,
        itemStyle: {
          color: '#409EFF'
        },
        areaStyle: type === 'line' ? {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: 'rgba(64, 158, 255, 0.3)' },
            { offset: 1, color: 'rgba(64, 158, 255, 0.05)' }
          ])
        } : undefined
      }
    ]
  }
  chart.setOption(option)
  return chart
}

const initAlarmChart = () => {
  const chart = echarts.init(alarmChartRef.value)
  const data = mockStatistics.alarmStatistics
  const option = {
    tooltip: {
      trigger: 'item',
      formatter: '{b}: {c}次 ({d}%)'
    },
    series: [
      {
        type: 'pie',
        radius: ['50%', '70%'],
        center: ['50%', '50%'],
        avoidLabelOverlap: false,
        itemStyle: {
          borderRadius: 10,
          borderColor: '#fff',
          borderWidth: 2
        },
        label: {
          show: true,
          position: 'outside'
        },
        emphasis: {
          label: {
            show: true,
            fontSize: 16,
            fontWeight: 'bold'
          }
        },
        data: [
          { value: data.critical, name: '紧急', itemStyle: { color: '#F56C6C' } },
          { value: data.major, name: '重要', itemStyle: { color: '#E6A23C' } },
          { value: data.warning, name: '一般', itemStyle: { color: '#409EFF' } },
          { value: data.info, name: '提示', itemStyle: { color: '#909399' } }
        ]
      }
    ]
  }
  chart.setOption(option)
  return chart
}

const initWaterChart = () => {
  const chart = echarts.init(waterChartRef.value)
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
      data: ['1月', '2月', '3月', '4月', '5月', '6月']
    },
    yAxis: {
      type: 'value',
      max: 100,
      axisLabel: {
        formatter: '{value}%'
      }
    },
    series: [
      {
        name: 'pH值',
        type: 'line',
        smooth: true,
        data: [85, 88, 90, 85, 0, 0],
        itemStyle: { color: '#409EFF' }
      },
      {
        name: '浊度',
        type: 'line',
        smooth: true,
        data: [92, 90, 95, 92, 0, 0],
        itemStyle: { color: '#67C23A' }
      },
      {
        name: '余氯',
        type: 'line',
        smooth: true,
        data: [78, 82, 80, 78, 0, 0],
        itemStyle: { color: '#E6A23C' }
      }
    ]
  }
  chart.setOption(option)
  return chart
}

const initHealthChart = () => {
  const chart = echarts.init(healthChartRef.value)
  const healthyCount = mockDevices.filter(d => d.health >= 80).length
  const warningCount = mockDevices.filter(d => d.health >= 60 && d.health < 80).length
  const unhealthyCount = mockDevices.filter(d => d.health < 60).length

  const option = {
    tooltip: {
      trigger: 'item',
      formatter: '{b}: {c}台 ({d}%)'
    },
    series: [
      {
        type: 'pie',
        radius: ['50%', '70%'],
        center: ['50%', '50%'],
        avoidLabelOverlap: false,
        itemStyle: {
          borderRadius: 10,
          borderColor: '#fff',
          borderWidth: 2
        },
        label: {
          show: true,
          position: 'outside'
        },
        emphasis: {
          label: {
            show: true,
            fontSize: 16,
            fontWeight: 'bold'
          }
        },
        data: [
          { value: healthyCount, name: '健康(≥80%)', itemStyle: { color: '#67C23A' } },
          { value: warningCount, name: '一般(60-80%)', itemStyle: { color: '#E6A23C' } },
          { value: unhealthyCount, name: '较差(<60%)', itemStyle: { color: '#F56C6C' } }
        ]
      }
    ]
  }
  chart.setOption(option)
  return chart
}

let siteChart = null
let deviceChart = null
let operationChart = null
let alarmChart = null
let waterChart = null
let healthChart = null

watch(chartType, (val) => {
  operationChart = initOperationChart(val)
})

onMounted(() => {
  siteChart = initSiteChart()
  deviceChart = initDeviceChart()
  operationChart = initOperationChart(chartType.value)
  alarmChart = initAlarmChart()
  waterChart = initWaterChart()
  healthChart = initHealthChart()

  const handleResize = () => {
    siteChart?.resize()
    deviceChart?.resize()
    operationChart?.resize()
    alarmChart?.resize()
    waterChart?.resize()
    healthChart?.resize()
  }
  window.addEventListener('resize', handleResize)

  onUnmounted(() => {
    siteChart?.dispose()
    deviceChart?.dispose()
    operationChart?.dispose()
    alarmChart?.dispose()
    waterChart?.dispose()
    healthChart?.dispose()
    window.removeEventListener('resize', handleResize)
  })
})
</script>

<style lang="scss" scoped>
.data-analysis-container {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  gap: 20px;
  overflow-y: auto;
}

.filter-card {
  flex-shrink: 0;
}

.chart-row {
  flex-shrink: 0;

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
</style>