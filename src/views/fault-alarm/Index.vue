<template>
  <div class="fault-alarm-container">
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
        <el-form-item label="报警级别">
          <el-select v-model="searchForm.level" placeholder="请选择级别" clearable style="width: 140px">
            <el-option label="紧急" value="critical" />
            <el-option label="重要" value="major" />
            <el-option label="一般" value="warning" />
            <el-option label="提示" value="info" />
          </el-select>
        </el-form-item>
        <el-form-item label="处理状态">
          <el-select v-model="searchForm.status" placeholder="请选择状态" clearable style="width: 140px">
            <el-option label="未处理" value="unhandled" />
            <el-option label="处理中" value="handling" />
            <el-option label="已处理" value="handled" />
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

    <el-row :gutter="20" class="stat-row">
      <el-col :span="6">
        <el-card class="stat-card critical" :body-style="{ padding: '15px' }">
          <div class="stat-content">
            <div class="stat-icon">
              <el-icon><WarningFilled /></el-icon>
            </div>
            <div class="stat-info">
              <p class="stat-value">{{ alarmStats.critical }}</p>
              <p class="stat-label">紧急报警</p>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card major" :body-style="{ padding: '15px' }">
          <div class="stat-content">
            <div class="stat-icon">
              <el-icon><Warning /></el-icon>
            </div>
            <div class="stat-info">
              <p class="stat-value">{{ alarmStats.major }}</p>
              <p class="stat-label">重要报警</p>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card unhandled" :body-style="{ padding: '15px' }">
          <div class="stat-content">
            <div class="stat-icon">
              <el-icon><Clock /></el-icon>
            </div>
            <div class="stat-info">
              <p class="stat-value">{{ alarmStats.unhandled }}</p>
              <p class="stat-label">待处理</p>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card total" :body-style="{ padding: '15px' }">
          <div class="stat-content">
            <div class="stat-icon">
              <el-icon><DataBoard /></el-icon>
            </div>
            <div class="stat-info">
              <p class="stat-value">{{ alarmStats.total }}</p>
              <p class="stat-label">报警总数</p>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-card class="table-card">
      <template #header>
        <div class="card-header">
          <span>报警列表</span>
        </div>
      </template>

      <el-table :data="tableData" style="width: 100%" v-loading="loading" stripe>
        <el-table-column prop="level" label="级别" width="100">
          <template #default="{ row }">
            <el-tag :type="getLevelTagType(row.level)" size="small">
              {{ getLevelText(row.level) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="siteName" label="所属站点" min-width="180" />
        <el-table-column prop="deviceName" label="设备名称" min-width="150" />
        <el-table-column prop="type" label="报警类型" width="120" />
        <el-table-column prop="message" label="报警内容" min-width="250" />
        <el-table-column prop="status" label="处理状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusTagType(row.status)" size="small">
              {{ getStatusText(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="handler" label="处理人" width="100">
          <template #default="{ row }">
            {{ row.handler || '-' }}
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="报警时间" width="180" />
        <el-table-column label="操作" width="180" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link size="small" @click="handleView(row)">
              <el-icon><View /></el-icon>
              详情
            </el-button>
            <el-button
              type="warning"
              link
              size="small"
              @click="handleProcess(row)"
              v-if="row.status !== 'handled'"
            >
              <el-icon><Edit /></el-icon>
              处理
            </el-button>
          </template>
        </el-table-column>
      </el-table>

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
      title="报警详情"
      width="700px"
    >
      <el-descriptions :column="2" border>
        <el-descriptions-item label="报警级别">
          <el-tag :type="getLevelTagType(detailForm.level)" size="small">
            {{ getLevelText(detailForm.level) }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="处理状态">
          <el-tag :type="getStatusTagType(detailForm.status)" size="small">
            {{ getStatusText(detailForm.status) }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="所属站点" :span="2">{{ detailForm.siteName }}</el-descriptions-item>
        <el-descriptions-item label="设备名称" :span="2">{{ detailForm.deviceName }}</el-descriptions-item>
        <el-descriptions-item label="报警类型" :span="2">{{ detailForm.type }}</el-descriptions-item>
        <el-descriptions-item label="报警内容" :span="2">{{ detailForm.message }}</el-descriptions-item>
        <el-descriptions-item label="报警时间" :span="2">{{ detailForm.createTime }}</el-descriptions-item>
        <el-descriptions-item label="处理人">{{ detailForm.handler || '-' }}</el-descriptions-item>
        <el-descriptions-item label="处理时间">{{ detailForm.handleTime || '-' }}</el-descriptions-item>
        <el-descriptions-item label="处理结果" :span="2">
          {{ detailForm.handleResult || '暂无' }}
        </el-descriptions-item>
      </el-descriptions>
    </el-dialog>

    <el-dialog
      v-model="processVisible"
      title="处理报警"
      width="500px"
      :close-on-click-modal="false"
    >
      <el-form
        ref="processFormRef"
        :model="processForm"
        :rules="processRules"
        label-width="80px"
      >
        <el-form-item label="处理人" prop="handler">
          <el-input v-model="processForm.handler" placeholder="请输入处理人姓名" />
        </el-form-item>
        <el-form-item label="处理结果" prop="handleResult">
          <el-input
            v-model="processForm.handleResult"
            type="textarea"
            placeholder="请输入处理结果"
            :rows="4"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="processVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmitProcess" :loading="submitLoading">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { mockAlarms, mockSites } from '@/mock/data.js'

const loading = ref(false)
const submitLoading = ref(false)
const detailVisible = ref(false)
const processVisible = ref(false)
const processFormRef = ref(null)

const searchForm = reactive({
  siteId: '',
  level: '',
  status: ''
})

const pagination = reactive({
  currentPage: 1,
  pageSize: 10,
  total: 0
})

const processForm = reactive({
  id: null,
  handler: '',
  handleResult: ''
})

const detailForm = reactive({
  id: null,
  siteName: '',
  deviceName: '',
  type: '',
  level: '',
  message: '',
  status: '',
  createTime: '',
  handler: '',
  handleTime: '',
  handleResult: ''
})

const processRules = {
  handler: [
    { required: true, message: '请输入处理人姓名', trigger: 'blur' }
  ],
  handleResult: [
    { required: true, message: '请输入处理结果', trigger: 'blur' }
  ]
}

const sites = computed(() => mockSites)

const allAlarms = ref([...mockAlarms])

const alarmStats = computed(() => ({
  total: allAlarms.value.length,
  critical: allAlarms.value.filter(a => a.level === 'critical').length,
  major: allAlarms.value.filter(a => a.level === 'major').length,
  warning: allAlarms.value.filter(a => a.level === 'warning').length,
  unhandled: allAlarms.value.filter(a => a.status === 'unhandled').length
}))

const tableData = computed(() => {
  let data = [...allAlarms.value]
  
  if (searchForm.siteId) {
    data = data.filter(item => item.siteId === searchForm.siteId)
  }
  if (searchForm.level) {
    data = data.filter(item => item.level === searchForm.level)
  }
  if (searchForm.status) {
    data = data.filter(item => item.status === searchForm.status)
  }
  
  pagination.total = data.length
  
  const start = (pagination.currentPage - 1) * pagination.pageSize
  const end = start + pagination.pageSize
  return data.slice(start, end)
})

const getLevelText = (level) => {
  const texts = {
    critical: '紧急',
    major: '重要',
    warning: '一般',
    info: '提示'
  }
  return texts[level] || '一般'
}

const getLevelTagType = (level) => {
  const types = {
    critical: 'danger',
    major: 'warning',
    warning: 'primary',
    info: 'info'
  }
  return types[level] || 'info'
}

const getStatusText = (status) => {
  const texts = {
    unhandled: '未处理',
    handling: '处理中',
    handled: '已处理'
  }
  return texts[status] || '未处理'
}

const getStatusTagType = (status) => {
  const types = {
    unhandled: 'danger',
    handling: 'warning',
    handled: 'success'
  }
  return types[status] || 'info'
}

const handleSearch = () => {
  pagination.currentPage = 1
  ElMessage.success('查询成功')
}

const handleReset = () => {
  searchForm.siteId = ''
  searchForm.level = ''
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

const handleView = (row) => {
  detailForm.id = row.id
  detailForm.siteName = row.siteName
  detailForm.deviceName = row.deviceName
  detailForm.type = row.type
  detailForm.level = row.level
  detailForm.message = row.message
  detailForm.status = row.status
  detailForm.createTime = row.createTime
  detailForm.handler = row.handler
  detailForm.handleTime = row.handleTime
  detailForm.handleResult = row.handleResult
  detailVisible.value = true
}

const handleProcess = (row) => {
  processForm.id = row.id
  processForm.handler = ''
  processForm.handleResult = ''
  processVisible.value = true
}

const handleSubmitProcess = () => {
  processFormRef.value.validate((valid) => {
    if (valid) {
      submitLoading.value = true
      setTimeout(() => {
        submitLoading.value = false
        const index = allAlarms.value.findIndex(item => item.id === processForm.id)
        if (index > -1) {
          allAlarms.value[index] = {
            ...allAlarms.value[index],
            status: 'handled',
            handler: processForm.handler,
            handleTime: new Date().toLocaleString('zh-CN', {
              year: 'numeric',
              month: '2-digit',
              day: '2-digit',
              hour: '2-digit',
              minute: '2-digit',
              second: '2-digit',
              hour12: false
            }).replace(/\//g, '-'),
            handleResult: processForm.handleResult
          }
        }
        ElMessage.success('处理成功')
        processVisible.value = false
      }, 500)
    }
  })
}

onMounted(() => {
  pagination.total = allAlarms.value.length
})
</script>

<style lang="scss" scoped>
.fault-alarm-container {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.filter-card {
  flex-shrink: 0;
}

.stat-row {
  flex-shrink: 0;

  .stat-card {
    border-left: 4px solid #909399;

    &.critical {
      border-left-color: #F56C6C;
    }

    &.major {
      border-left-color: #E6A23C;
    }

    &.unhandled {
      border-left-color: #409EFF;
    }

    &.total {
      border-left-color: #67C23A;
    }

    .stat-content {
      display: flex;
      align-items: center;
      gap: 15px;

      .stat-icon {
        width: 50px;
        height: 50px;
        border-radius: 8px;
        display: flex;
        justify-content: center;
        align-items: center;
        color: #fff;
        font-size: 24px;
        background-color: #909399;

        .critical & {
          background-color: #F56C6C;
        }

        .major & {
          background-color: #E6A23C;
        }

        .unhandled & {
          background-color: #409EFF;
        }

        .total & {
          background-color: #67C23A;
        }
      }

      .stat-info {
        .stat-value {
          margin: 0 0 5px 0;
          font-size: 24px;
          font-weight: bold;
          color: #303133;
        }

        .stat-label {
          margin: 0;
          font-size: 14px;
          color: #909399;
        }
      }
    }
  }
}

.table-card {
  flex: 1;
  min-height: 0;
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
</style>