<template>
  <div class="water-quality-container">
    <el-card class="filter-card">
      <el-form :inline="true" :model="searchForm">
        <el-form-item label="站点名称">
          <el-select v-model="searchForm.siteId" placeholder="请选择站点" clearable style="width: 180px">
            <el-option
              v-for="site in sites"
              :key="site.id"
              :label="site.name"
              :value="site.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="searchForm.status" placeholder="请选择状态" clearable style="width: 140px">
            <el-option label="正常" value="normal" />
            <el-option label="预警" value="warning" />
            <el-option label="异常" value="abnormal" />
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
      <el-col :span="16">
        <el-card class="chart-card">
          <template #header>
            <div class="card-header">
              <span>水质趋势图</span>
              <el-radio-group v-model="chartPeriod" size="small">
                <el-radio-button label="hour">1小时</el-radio-button>
                <el-radio-button label="day">24小时</el-radio-button>
                <el-radio-button label="week">7天</el-radio-button>
              </el-radio-group>
            </div>
          </template>
          <div ref="trendChartRef" class="chart-container"></div>
        </el-card>
      </el-col>
      <el-col :span="8">
        <el-card class="chart-card">
          <template #header>
            <span>各项指标达标率</span>
          </template>
          <div ref="rateChartRef" class="chart-container"></div>
        </el-card>
      </el-col>
    </el-row>

    <el-card class="table-card">
      <template #header>
        <div class="card-header">
          <span>实时监测数据</span>
          <div>
            <el-button type="success" size="small" @click="handleExport">
              <el-icon><Download /></el-icon>
              导出数据
            </el-button>
          </div>
        </div>
      </template>

      <div class="table-wrapper">
        <el-table :data="tableData" style="width: 100%" v-loading="loading" stripe max-height="350">
          <el-table-column prop="siteName" label="站点名称" min-width="180" />
          <el-table-column prop="ph" label="pH值" width="120">
            <template #default="{ row }">
              <span :class="getPhStatus(row.ph)">{{ row.ph }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="turbidity" label="浊度(NTU)" width="120">
            <template #default="{ row }">
              <span :class="getTurbidityStatus(row.turbidity)">{{ row.turbidity }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="chlorine" label="余氯(mg/L)" width="120">
            <template #default="{ row }">
              <span :class="getChlorineStatus(row.chlorine)">{{ row.chlorine }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="temperature" label="温度(℃)" width="100" />
          <el-table-column prop="conductivity" label="电导率(μS/cm)" width="120" />
          <el-table-column prop="status" label="状态" width="100">
            <template #default="{ row }">
              <el-tag :type="getStatusTagType(row.status)" size="small">
                {{ getStatusText(row.status) }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="updateTime" label="更新时间" width="180" />
          <el-table-column label="操作" width="120" fixed="right">
            <template #default="{ row }">
              <el-button type="primary" link size="small" @click="handleView(row)">
                <el-icon><View /></el-icon>
                详情
              </el-button>
            </template>
          </el-table-column>
        </el-table>
      </div>

      <el-pagination
        v-model:current-page="pagination.currentPage"
        v-model:page-size="pagination.pageSize"
        :page-sizes="[10, 20, 50, 100]"
        :total="pagination.total"
        layout="total, sizes, prev, pager, next, jumper"
        class="pagination"
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
      />
    </el-card>

    <el-dialog
      v-model="detailVisible"
      title="水质详情"
      width="600px"
    >
      <el-descriptions :column="2" border>
        <el-descriptions-item label="站点名称" :span="2">{{ detailForm.siteName }}</el-descriptions-item>
        <el-descriptions-item label="pH值">
          <span :class="getPhStatus(detailForm.ph)">{{ detailForm.ph }}</span>
          <span class="normal-range"> (正常范围: 6.5-8.5)</span>
        </el-descriptions-item>
        <el-descriptions-item label="浊度">
          <span :class="getTurbidityStatus(detailForm.turbidity)">{{ detailForm.turbidity }} NTU</span>
          <span class="normal-range"> (正常范围: ≤1.0)</span>
        </el-descriptions-item>
        <el-descriptions-item label="余氯">
          <span :class="getChlorineStatus(detailForm.chlorine)">{{ detailForm.chlorine }} mg/L</span>
          <span class="normal-range"> (正常范围: ≥0.05)</span>
        </el-descriptions-item>
        <el-descriptions-item label="温度">{{ detailForm.temperature }} ℃</el-descriptions-item>
        <el-descriptions-item label="电导率">{{ detailForm.conductivity }} μS/cm</el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :type="getStatusTagType(detailForm.status)" size="small">
            {{ getStatusText(detailForm.status) }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="更新时间">{{ detailForm.updateTime }}</el-descriptions-item>
      </el-descriptions>

      <div class="history-chart" v-if="detailVisible">
        <h4 class="chart-title">历史数据趋势</h4>
        <div ref="historyChartRef" class="chart"></div>
      </div>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted, onUnmounted, watch } from 'vue'
import { ElMessage } from 'element-plus'
import * as echarts from 'echarts'
import { mockWaterQuality, mockSites } from '@/mock/data.js'

const loading = ref(false)
const detailVisible = ref(false)
const trendChartRef = ref(null)
const rateChartRef = ref(null)
const historyChartRef = ref(null)
const chartPeriod = ref('day')

const searchForm = reactive({
  siteId: '',
  status: ''
})

const pagination = reactive({
  currentPage: 1,
  pageSize: 10,
  total: 0
})

const detailForm = reactive({
  siteName: '',
  ph: 0,
  turbidity: 0,
  chlorine: 0,
  temperature: 0,
  conductivity: 0,
  status: '',
  updateTime: ''
})

const sites = computed(() => mockSites)

const allData = ref([...mockWaterQuality])

const tableData = computed(() => {
  let data = [...allData.value]
  
  if (searchForm.siteId) {
    data = data.filter(item => item.siteId === searchForm.siteId)
  }
  if (searchForm.status) {
    data = data.filter(item => item.status === searchForm.status)
  }
  
  pagination.total = data.length
  
  const start = (pagination.currentPage - 1) * pagination.pageSize
  const end = start + pagination.pageSize
  return data.slice(start, end)
})

const getStatusText = (status) => {
  const texts = {
    normal: '正常',
    warning: '预警',
    abnormal: '异常'
  }
  return texts[status] || '正常'
}

const getStatusTagType = (status) => {
  const types = {
    normal: 'success',
    warning: 'warning',
    abnormal: 'danger'
  }
  return types[status] || 'info'
}

const getPhStatus = (value) => {
  if (value >= 6.5 && value <= 8.5) return 'status-normal'
  if (value >= 6.0 && value <= 9.0) return 'status-warning'
  return 'status-abnormal'
}

const getTurbidityStatus = (value) => {
  if (value <= 1.0) return 'status-normal'
  if (value <= 3.0) return 'status-warning'
  return 'status-abnormal'
}

const getChlorineStatus = (value) => {
  if (value >= 0.05) return 'status-normal'
  if (value >= 0.03) return 'status-warning'
  return 'status-abnormal'
}

const handleSearch = () => {
  pagination.currentPage = 1
  ElMessage.success('查询成功')
}

const handleReset = () => {
  searchForm.siteId = ''
  searchForm.status = ''
  pagination.currentPage = 1
  ElMessage.success('已重置')
}

const handleSizeChange = (val) => {
  pagination.pageSize = val
}

const handleCurrentChange = (val) => {
  pagination.currentPage = val
}

const handleExport = () => {
  ElMessage.success('导出功能模拟成功')
}

const handleView = (row) => {
  detailForm.siteName = row.siteName
  detailForm.ph = row.ph
  detailForm.turbidity = row.turbidity
  detailForm.chlorine = row.chlorine
  detailForm.temperature = row.temperature
  detailForm.conductivity = row.conductivity
  detailForm.status = row.status
  detailForm.updateTime = row.updateTime
  detailVisible.value = true
}

const initTrendChart = () => {
  const chart = echarts.init(trendChartRef.value)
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
      data: ['00:00', '04:00', '08:00', '12:00', '16:00', '20:00', '24:00']
    },
    yAxis: [
      {
        type: 'value',
        name: 'pH值/余氯',
        position: 'left'
      },
      {
        type: 'value',
        name: '浊度(NTU)',
        position: 'right'
      }
    ],
    series: [
      {
        name: 'pH值',
        type: 'line',
        smooth: true,
        data: [7.2, 7.1, 7.3, 7.2, 7.4, 7.3, 7.2],
        itemStyle: { color: '#409EFF' },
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
        yAxisIndex: 1,
        data: [0.8, 0.9, 0.7, 0.8, 0.9, 0.8, 0.85],
        itemStyle: { color: '#67C23A' },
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
        data: [0.3, 0.32, 0.28, 0.3, 0.31, 0.29, 0.3],
        itemStyle: { color: '#E6A23C' },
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

const initRateChart = () => {
  const chart = echarts.init(rateChartRef.value)
  const option = {
    tooltip: {
      trigger: 'item',
      formatter: '{b}: {c}% ({d}%)'
    },
    legend: {
      orient: 'vertical',
      left: 'left'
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
          { value: 85, name: 'pH值达标率', itemStyle: { color: '#409EFF' } },
          { value: 92, name: '浊度达标率', itemStyle: { color: '#67C23A' } },
          { value: 78, name: '余氯达标率', itemStyle: { color: '#E6A23C' } }
        ]
      }
    ]
  }
  chart.setOption(option)
  return chart
}

const initHistoryChart = () => {
  if (!historyChartRef.value) return
  const chart = echarts.init(historyChartRef.value)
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
      data: ['4/25', '4/26', '4/27', '4/28', '4/29', '4/30', '5/1']
    },
    yAxis: {
      type: 'value'
    },
    series: [
      {
        name: 'pH值',
        type: 'line',
        smooth: true,
        data: [7.2, 7.3, 7.1, 7.2, 7.3, 7.2, 7.2],
        itemStyle: { color: '#409EFF' }
      },
      {
        name: '浊度',
        type: 'line',
        smooth: true,
        data: [0.8, 0.85, 0.9, 0.8, 0.75, 0.8, 0.8],
        itemStyle: { color: '#67C23A' }
      },
      {
        name: '余氯',
        type: 'line',
        smooth: true,
        data: [0.3, 0.31, 0.29, 0.3, 0.32, 0.3, 0.3],
        itemStyle: { color: '#E6A23C' }
      }
    ]
  }
  chart.setOption(option)
  return chart
}

let trendChart = null
let rateChart = null
let historyChart = null

watch(detailVisible, (val) => {
  if (val) {
    setTimeout(() => {
      historyChart = initHistoryChart()
    }, 100)
  }
})

onMounted(() => {
  pagination.total = allData.value.length
  trendChart = initTrendChart()
  rateChart = initRateChart()

  const handleResize = () => {
    trendChart?.resize()
    rateChart?.resize()
    historyChart?.resize()
  }
  window.addEventListener('resize', handleResize)

  onUnmounted(() => {
    trendChart?.dispose()
    rateChart?.dispose()
    historyChart?.dispose()
    window.removeEventListener('resize', handleResize)
  })
})
</script>

<style lang="scss" scoped>
.water-quality-container {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.filter-card {
  flex-shrink: 0;
}

.chart-row {
  flex-shrink: 0;

  .chart-card {
    height: 300px;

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

.table-card {
  flex: 1;
  min-height: 300px;
  display: flex;
  flex-direction: column;

  .card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }

  :deep(.el-card__body) {
    flex: 1;
    display: flex;
    flex-direction: column;
    min-height: 0;
    overflow: hidden;
  }

  .table-wrapper {
    flex: 1;
    min-height: 0;
    overflow: auto;
  }

  :deep(.el-table) {
    flex: 1;
    min-height: 0;
  }

  .pagination {
    margin-top: 20px;
    justify-content: flex-end;
    flex-shrink: 0;
  }
}

.status-normal {
  color: #67C23A;
  font-weight: bold;
}

.status-warning {
  color: #E6A23C;
  font-weight: bold;
}

.status-abnormal {
  color: #F56C6C;
  font-weight: bold;
}

.normal-range {
  color: #909399;
  font-size: 12px;
}

.history-chart {
  margin-top: 20px;

  .chart-title {
    margin: 0 0 10px 0;
    font-size: 14px;
    font-weight: 500;
  }

  .chart {
    width: 100%;
    height: 250px;
  }
}
</style>