<template>
  <div class="site-monitoring-container">
    <el-card class="filter-card">
      <el-form :inline="true" :model="searchForm">
        <el-form-item label="站点名称">
          <el-input v-model="searchForm.name" placeholder="请输入站点名称" clearable style="width: 180px" />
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

    <el-card class="table-card">
      <template #header>
        <div class="card-header">
          <span>站点列表</span>
          <div>
            <el-button type="primary" size="small" @click="handleAdd">
              <el-icon><Plus /></el-icon>
              新增站点
            </el-button>
          </div>
        </div>
      </template>

      <el-table :data="tableData" style="width: 100%" v-loading="loading">
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="name" label="站点名称" min-width="180" />
        <el-table-column prop="address" label="地址" min-width="250" />
        <el-table-column prop="deviceCount" label="设备数量" width="120" />
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusTagType(row.status)" size="small">
              {{ getStatusText(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="lastUpdate" label="更新时间" width="180" />
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link size="small" @click="handleView(row)">
              <el-icon><View /></el-icon>
              查看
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
        <el-form-item label="站点名称" prop="name">
          <el-input v-model="dialogForm.name" placeholder="请输入站点名称" />
        </el-form-item>
        <el-form-item label="地址" prop="address">
          <el-input v-model="dialogForm.address" type="textarea" placeholder="请输入地址" :rows="2" />
        </el-form-item>
        <el-form-item label="纬度" prop="lat">
          <el-input v-model="dialogForm.lat" placeholder="请输入纬度" />
        </el-form-item>
        <el-form-item label="经度" prop="lng">
          <el-input v-model="dialogForm.lng" placeholder="请输入经度" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit" :loading="submitLoading">确定</el-button>
      </template>
    </el-dialog>

    <el-dialog
      v-model="detailVisible"
      title="站点详情"
      width="700px"
    >
      <el-descriptions :column="2" border>
        <el-descriptions-item label="ID">{{ detailForm.id }}</el-descriptions-item>
        <el-descriptions-item label="站点名称">{{ detailForm.name }}</el-descriptions-item>
        <el-descriptions-item label="地址" :span="2">{{ detailForm.address }}</el-descriptions-item>
        <el-descriptions-item label="设备数量">{{ detailForm.deviceCount }}台</el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :type="getStatusTagType(detailForm.status)" size="small">
            {{ getStatusText(detailForm.status) }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="经纬度">{{ detailForm.lng }}, {{ detailForm.lat }}</el-descriptions-item>
        <el-descriptions-item label="更新时间">{{ detailForm.lastUpdate }}</el-descriptions-item>
      </el-descriptions>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { mockSites } from '@/mock/data.js'

const loading = ref(false)
const submitLoading = ref(false)
const dialogVisible = ref(false)
const detailVisible = ref(false)
const dialogTitle = ref('')
const dialogFormRef = ref(null)

const searchForm = reactive({
  name: '',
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
  address: '',
  lat: '',
  lng: ''
})

const detailForm = reactive({
  id: null,
  name: '',
  address: '',
  lat: '',
  lng: '',
  deviceCount: 0,
  status: '',
  lastUpdate: ''
})

const dialogRules = {
  name: [
    { required: true, message: '请输入站点名称', trigger: 'blur' }
  ],
  address: [
    { required: true, message: '请输入地址', trigger: 'blur' }
  ]
}

const allSites = ref([...mockSites])

const tableData = computed(() => {
  let data = [...allSites.value]
  
  if (searchForm.name) {
    data = data.filter(item => item.name.includes(searchForm.name))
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

const handleSearch = () => {
  pagination.currentPage = 1
  ElMessage.success('查询成功')
}

const handleReset = () => {
  searchForm.name = ''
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
  dialogTitle.value = '新增站点'
  dialogForm.id = null
  dialogForm.name = ''
  dialogForm.address = ''
  dialogForm.lat = ''
  dialogForm.lng = ''
  dialogVisible.value = true
}

const handleEdit = (row) => {
  dialogTitle.value = '编辑站点'
  dialogForm.id = row.id
  dialogForm.name = row.name
  dialogForm.address = row.address
  dialogForm.lat = String(row.lat)
  dialogForm.lng = String(row.lng)
  dialogVisible.value = true
}

const handleView = (row) => {
  detailForm.id = row.id
  detailForm.name = row.name
  detailForm.address = row.address
  detailForm.lat = row.lat
  detailForm.lng = row.lng
  detailForm.deviceCount = row.deviceCount
  detailForm.status = row.status
  detailForm.lastUpdate = row.lastUpdate
  detailVisible.value = true
}

const handleDelete = (row) => {
  ElMessageBox.confirm('确定要删除该站点吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    const index = allSites.value.findIndex(item => item.id === row.id)
    if (index > -1) {
      allSites.value.splice(index, 1)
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
        if (dialogForm.id) {
          const index = allSites.value.findIndex(item => item.id === dialogForm.id)
          if (index > -1) {
            allSites.value[index] = {
              ...allSites.value[index],
              name: dialogForm.name,
              address: dialogForm.address,
              lat: parseFloat(dialogForm.lat) || 0,
              lng: parseFloat(dialogForm.lng) || 0,
              lastUpdate: new Date().toLocaleString('zh-CN', {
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
          const newId = Math.max(...allSites.value.map(item => item.id), 0) + 1
          allSites.value.push({
            id: newId,
            name: dialogForm.name,
            address: dialogForm.address,
            lat: parseFloat(dialogForm.lat) || 0,
            lng: parseFloat(dialogForm.lng) || 0,
            status: 'online',
            deviceCount: 0,
            lastUpdate: new Date().toLocaleString('zh-CN', {
              year: 'numeric',
              month: '2-digit',
              day: '2-digit',
              hour: '2-digit',
              minute: '2-digit',
              second: '2-digit',
              hour12: false
            }).replace(/\//g, '-')
          })
          ElMessage.success('新增成功')
        }
        dialogVisible.value = false
      }, 500)
    }
  })
}

onMounted(() => {
  pagination.total = allSites.value.length
})
</script>

<style lang="scss" scoped>
.site-monitoring-container {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.filter-card {
  flex-shrink: 0;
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