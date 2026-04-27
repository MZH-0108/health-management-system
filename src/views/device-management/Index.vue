<template>
  <div class="device-management-container">
    <el-card class="filter-card">
      <el-form :inline="true" :model="searchForm">
        <el-form-item label="设备名称">
          <el-input v-model="searchForm.name" placeholder="请输入设备名称" clearable style="width: 180px" />
        </el-form-item>
        <el-form-item label="设备类型">
          <el-select v-model="searchForm.type" placeholder="请选择类型" clearable style="width: 140px">
            <el-option label="水质监测" value="水质监测" />
            <el-option label="智能水表" value="智能水表" />
          </el-select>
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="searchForm.status" placeholder="请选择状态" clearable style="width: 140px">
            <el-option label="在线" value="online" />
            <el-option label="告警" value="warning" />
            <el-option label="离线" value="offline" />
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
        <el-card class="stat-card" :body-style="{ padding: '15px' }">
          <div class="stat-content">
            <div class="stat-icon online">
              <el-icon><Monitor /></el-icon>
            </div>
            <div class="stat-info">
              <p class="stat-value">{{ deviceStats.online }}</p>
              <p class="stat-label">在线设备</p>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card" :body-style="{ padding: '15px' }">
          <div class="stat-content">
            <div class="stat-icon warning">
              <el-icon><Warning /></el-icon>
            </div>
            <div class="stat-info">
              <p class="stat-value">{{ deviceStats.warning }}</p>
              <p class="stat-label">告警设备</p>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card" :body-style="{ padding: '15px' }">
          <div class="stat-content">
            <div class="stat-icon offline">
              <el-icon><CircleClose /></el-icon>
            </div>
            <div class="stat-info">
              <p class="stat-value">{{ deviceStats.offline }}</p>
              <p class="stat-label">离线设备</p>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card" :body-style="{ padding: '15px' }">
          <div class="stat-content">
            <div class="stat-icon all">
              <el-icon><DataBoard /></el-icon>
            </div>
            <div class="stat-info">
              <p class="stat-value">{{ deviceStats.total }}</p>
              <p class="stat-label">设备总数</p>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-card class="table-card">
      <template #header>
        <div class="card-header">
          <span>设备列表</span>
          <div>
            <el-button type="primary" size="small" @click="handleAdd">
              <el-icon><Plus /></el-icon>
              新增设备
            </el-button>
          </div>
        </div>
      </template>

      <el-table :data="tableData" style="width: 100%" v-loading="loading" stripe>
        <el-table-column type="selection" width="55" />
        <el-table-column prop="name" label="设备名称" min-width="180" />
        <el-table-column prop="type" label="设备类型" width="120" />
        <el-table-column prop="model" label="型号" width="120" />
        <el-table-column prop="siteName" label="所属站点" min-width="180" />
        <el-table-column prop="runTime" label="运行时长(h)" width="120">
          <template #default="{ row }">
            {{ formatRunTime(row.runTime) }}
          </template>
        </el-table-column>
        <el-table-column prop="health" label="健康度(%)" width="120">
          <template #default="{ row }">
            <el-progress
              :percentage="row.health"
              :color="getHealthColor(row.health)"
              :stroke-width="10"
            />
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusTagType(row.status)" size="small">
              {{ getStatusText(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="lastCheck" label="最后检测" width="180" />
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link size="small" @click="handleView(row)">
              <el-icon><View /></el-icon>
              详情
            </el-button>
            <el-button type="primary" link size="small" @click="handleEdit(row)">
              <el-icon><Edit /></el-icon>
              编辑
            </el-button>
            <el-button type="danger" link size="small" @click="handleDelete(row)">
              <el-icon><Delete /></el-icon>
              删除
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
      v-model="dialogVisible"
      :title="dialogTitle"
      width="600px"
      :close-on-click-modal="false"
    >
      <el-form
        ref="dialogFormRef"
        :model="dialogForm"
        :rules="dialogRules"
        label-width="100px"
      >
        <el-form-item label="设备名称" prop="name">
          <el-input v-model="dialogForm.name" placeholder="请输入设备名称" />
        </el-form-item>
        <el-form-item label="设备类型" prop="type">
          <el-select v-model="dialogForm.type" placeholder="请选择设备类型" style="width: 100%">
            <el-option label="水质监测" value="水质监测" />
            <el-option label="智能水表" value="智能水表" />
          </el-select>
        </el-form-item>
        <el-form-item label="型号" prop="model">
          <el-input v-model="dialogForm.model" placeholder="请输入型号" />
        </el-form-item>
        <el-form-item label="所属站点" prop="siteId">
          <el-select v-model="dialogForm.siteId" placeholder="请选择站点" style="width: 100%">
            <el-option
              v-for="site in sites"
              :key="site.id"
              :label="site.name"
              :value="site.id"
            />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit" :loading="submitLoading">确定</el-button>
      </template>
    </el-dialog>

    <el-dialog
      v-model="detailVisible"
      title="设备详情"
      width="700px"
    >
      <el-descriptions :column="2" border>
        <el-descriptions-item label="设备名称" :span="2">{{ detailForm.name }}</el-descriptions-item>
        <el-descriptions-item label="设备类型">{{ detailForm.type }}</el-descriptions-item>
        <el-descriptions-item label="型号">{{ detailForm.model }}</el-descriptions-item>
        <el-descriptions-item label="所属站点">{{ detailForm.siteName }}</el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :type="getStatusTagType(detailForm.status)" size="small">
            {{ getStatusText(detailForm.status) }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="运行时长">{{ formatRunTime(detailForm.runTime) }} 小时</el-descriptions-item>
        <el-descriptions-item label="健康度">
          <el-progress
            :percentage="detailForm.health"
            :color="getHealthColor(detailForm.health)"
          />
        </el-descriptions-item>
        <el-descriptions-item label="最后检测时间" :span="2">{{ detailForm.lastCheck }}</el-descriptions-item>
      </el-descriptions>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { mockDevices, mockSites } from '@/mock/data.js'

const loading = ref(false)
const submitLoading = ref(false)
const dialogVisible = ref(false)
const detailVisible = ref(false)
const dialogTitle = ref('')
const dialogFormRef = ref(null)

const searchForm = reactive({
  name: '',
  type: '',
  status: ''
})

const pagination = reactive({
  currentPage: 1,
  pageSize: 10,
  total: 0
})

const dialogForm = reactive({
  id: null,
  name: '',
  type: '',
  model: '',
  siteId: null
})

const detailForm = reactive({
  id: null,
  name: '',
  type: '',
  model: '',
  siteId: null,
  siteName: '',
  status: '',
  runTime: 0,
  health: 0,
  lastCheck: ''
})

const dialogRules = {
  name: [
    { required: true, message: '请输入设备名称', trigger: 'blur' }
  ],
  type: [
    { required: true, message: '请选择设备类型', trigger: 'change' }
  ],
  siteId: [
    { required: true, message: '请选择所属站点', trigger: 'change' }
  ]
}

const sites = computed(() => mockSites)

const allDevices = ref([...mockDevices])

const deviceStats = computed(() => ({
  total: allDevices.value.length,
  online: allDevices.value.filter(d => d.status === 'online').length,
  warning: allDevices.value.filter(d => d.status === 'warning').length,
  offline: allDevices.value.filter(d => d.status === 'offline').length
}))

const tableData = computed(() => {
  let data = [...allDevices.value]
  
  if (searchForm.name) {
    data = data.filter(item => item.name.includes(searchForm.name))
  }
  if (searchForm.type) {
    data = data.filter(item => item.type === searchForm.type)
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
    online: '在线',
    warning: '告警',
    offline: '离线'
  }
  return texts[status] || '在线'
}

const getStatusTagType = (status) => {
  const types = {
    online: 'success',
    warning: 'warning',
    offline: 'danger'
  }
  return types[status] || 'info'
}

const getHealthColor = (percentage) => {
  if (percentage >= 80) return '#67C23A'
  if (percentage >= 60) return '#E6A23C'
  return '#F56C6C'
}

const formatRunTime = (time) => {
  if (time >= 10000) {
    return (time / 10000).toFixed(1) + '万'
  }
  return time.toLocaleString()
}

const handleSearch = () => {
  pagination.currentPage = 1
  ElMessage.success('查询成功')
}

const handleReset = () => {
  searchForm.name = ''
  searchForm.type = ''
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

const handleAdd = () => {
  dialogTitle.value = '新增设备'
  dialogForm.id = null
  dialogForm.name = ''
  dialogForm.type = ''
  dialogForm.model = ''
  dialogForm.siteId = null
  dialogVisible.value = true
}

const handleEdit = (row) => {
  dialogTitle.value = '编辑设备'
  dialogForm.id = row.id
  dialogForm.name = row.name
  dialogForm.type = row.type
  dialogForm.model = row.model
  dialogForm.siteId = row.siteId
  dialogVisible.value = true
}

const handleView = (row) => {
  detailForm.id = row.id
  detailForm.name = row.name
  detailForm.type = row.type
  detailForm.model = row.model
  detailForm.siteId = row.siteId
  detailForm.siteName = row.siteName
  detailForm.status = row.status
  detailForm.runTime = row.runTime
  detailForm.health = row.health
  detailForm.lastCheck = row.lastCheck
  detailVisible.value = true
}

const handleDelete = (row) => {
  ElMessageBox.confirm('确定要删除该设备吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    const index = allDevices.value.findIndex(item => item.id === row.id)
    if (index > -1) {
      allDevices.value.splice(index, 1)
    }
    ElMessage.success('删除成功')
  }).catch(() => {})
}

const handleSubmit = () => {
  dialogFormRef.value.validate((valid) => {
    if (valid) {
      submitLoading.value = true
      setTimeout(() => {
        submitLoading.value = false
        const site = sites.value.find(s => s.id === dialogForm.siteId)
        if (dialogForm.id) {
          const index = allDevices.value.findIndex(item => item.id === dialogForm.id)
          if (index > -1) {
            allDevices.value[index] = {
              ...allDevices.value[index],
              name: dialogForm.name,
              type: dialogForm.type,
              model: dialogForm.model,
              siteId: dialogForm.siteId,
              siteName: site?.name || '',
              lastCheck: new Date().toLocaleString('zh-CN', {
                year: 'numeric',
                month: '2-digit',
                day: '2-digit',
                hour: '2-digit',
                minute: '2-digit',
                second: '2-digit',
                hour12: false
              }).replace(/\//g, '-')
            }
          }
          ElMessage.success('编辑成功')
        } else {
          const newId = Math.max(...allDevices.value.map(item => item.id), 0) + 1
          allDevices.value.push({
            id: newId,
            name: dialogForm.name,
            type: dialogForm.type,
            model: dialogForm.model,
            siteId: dialogForm.siteId,
            siteName: site?.name || '',
            status: 'online',
            lastCheck: new Date().toLocaleString('zh-CN', {
              year: 'numeric',
              month: '2-digit',
              day: '2-digit',
              hour: '2-digit',
              minute: '2-digit',
              second: '2-digit',
              hour12: false
            }).replace(/\//g, '-'),
            runTime: 0,
            health: 100
          })
          ElMessage.success('新增成功')
        }
        dialogVisible.value = false
      }, 500)
    }
  })
}

onMounted(() => {
  pagination.total = allDevices.value.length
})
</script>

<style lang="scss" scoped>
.device-management-container {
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

        &.online {
          background-color: #67C23A;
        }

        &.warning {
          background-color: #E6A23C;
        }

        &.offline {
          background-color: #F56C6C;
        }

        &.all {
          background-color: #409EFF;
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