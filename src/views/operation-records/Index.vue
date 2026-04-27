<template>
  <div class="operation-records-container">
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
        <el-form-item label="运维类型">
          <el-select v-model="searchForm.type" placeholder="请选择类型" clearable style="width: 140px">
            <el-option label="巡检" value="巡检" />
            <el-option label="维修" value="维修" />
            <el-option label="保养" value="保养" />
          </el-select>
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="searchForm.status" placeholder="请选择状态" clearable style="width: 140px">
            <el-option label="进行中" value="processing" />
            <el-option label="已完成" value="completed" />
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
          <span>运维记录列表</span>
          <div>
            <el-button type="primary" size="small" @click="handleAdd">
              <el-icon><Plus /></el-icon>
              新增运维
            </el-button>
          </div>
        </div>
      </template>

      <el-table :data="tableData" style="width: 100%" v-loading="loading" stripe>
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="siteName" label="站点名称" min-width="180" />
        <el-table-column prop="type" label="运维类型" width="100">
          <template #default="{ row }">
            <el-tag :type="getTypeTagType(row.type)" size="small">
              {{ row.type }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="operator" label="运维人员" width="100" />
        <el-table-column prop="content" label="运维内容" min-width="200" show-overflow-tooltip />
        <el-table-column prop="costTime" label="耗时(分钟)" width="100">
          <template #default="{ row }">
            {{ row.costTime ? row.costTime + '分钟' : '-' }}
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusTagType(row.status)" size="small">
              {{ getStatusText(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="创建时间" width="180" />
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link size="small" @click="handleView(row)">
              <el-icon><View /></el-icon>
              详情
            </el-button>
            <el-button
              type="success"
              link
              size="small"
              @click="handleComplete(row)"
              v-if="row.status === 'processing'"
            >
              <el-icon><CircleCheck /></el-icon>
              完成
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
        <el-form-item label="站点" prop="siteId">
          <el-select v-model="dialogForm.siteId" placeholder="请选择站点" style="width: 100%">
            <el-option
              v-for="site in sites"
              :key="site.id"
              :label="site.name"
              :value="site.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="运维类型" prop="type">
          <el-select v-model="dialogForm.type" placeholder="请选择运维类型" style="width: 100%">
            <el-option label="巡检" value="巡检" />
            <el-option label="维修" value="维修" />
            <el-option label="保养" value="保养" />
          </el-select>
        </el-form-item>
        <el-form-item label="运维人员" prop="operator">
          <el-input v-model="dialogForm.operator" placeholder="请输入运维人员姓名" />
        </el-form-item>
        <el-form-item label="运维内容" prop="content">
          <el-input
            v-model="dialogForm.content"
            type="textarea"
            placeholder="请输入运维内容"
            :rows="4"
          />
        </el-form-item>
        <el-form-item label="备注" prop="remark">
          <el-input
            v-model="dialogForm.remark"
            type="textarea"
            placeholder="请输入备注信息"
            :rows="3"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit" :loading="submitLoading">确定</el-button>
      </template>
    </el-dialog>

    <el-dialog
      v-model="detailVisible"
      title="运维详情"
      width="600px"
    >
      <el-descriptions :column="2" border>
        <el-descriptions-item label="ID">{{ detailForm.id }}</el-descriptions-item>
        <el-descriptions-item label="站点名称">{{ detailForm.siteName }}</el-descriptions-item>
        <el-descriptions-item label="运维类型">
          <el-tag :type="getTypeTagType(detailForm.type)" size="small">
            {{ detailForm.type }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :type="getStatusTagType(detailForm.status)" size="small">
            {{ getStatusText(detailForm.status) }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="运维人员">{{ detailForm.operator }}</el-descriptions-item>
        <el-descriptions-item label="耗时">
          {{ detailForm.costTime ? detailForm.costTime + '分钟' : '-' }}
        </el-descriptions-item>
        <el-descriptions-item label="运维内容" :span="2">{{ detailForm.content }}</el-descriptions-item>
        <el-descriptions-item label="创建时间" :span="2">{{ detailForm.createTime }}</el-descriptions-item>
        <el-descriptions-item label="备注" :span="2">
          {{ detailForm.remark || '暂无' }}
        </el-descriptions-item>
      </el-descriptions>
    </el-dialog>

    <el-dialog
      v-model="completeVisible"
      title="完成运维"
      width="400px"
      :close-on-click-modal="false"
    >
      <el-form
        ref="completeFormRef"
        :model="completeForm"
        :rules="completeRules"
        label-width="80px"
      >
        <el-form-item label="耗时(分钟)" prop="costTime">
          <el-input-number
            v-model="completeForm.costTime"
            :min="1"
            :max="9999"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="备注" prop="remark">
          <el-input
            v-model="completeForm.remark"
            type="textarea"
            placeholder="请输入完成备注"
            :rows="3"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="completeVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmitComplete" :loading="submitLoading">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { mockOperationRecords, mockSites } from '@/mock/data.js'

const loading = ref(false)
const submitLoading = ref(false)
const dialogVisible = ref(false)
const detailVisible = ref(false)
const completeVisible = ref(false)
const dialogTitle = ref('')
const dialogFormRef = ref(null)
const completeFormRef = ref(null)

const searchForm = reactive({
  siteId: '',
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
  siteId: null,
  type: '',
  operator: '',
  content: '',
  remark: ''
})

const detailForm = reactive({
  id: null,
  siteName: '',
  type: '',
  operator: '',
  content: '',
  costTime: null,
  status: '',
  createTime: '',
  remark: ''
})

const completeForm = reactive({
  id: null,
  costTime: 30,
  remark: ''
})

const dialogRules = {
  siteId: [
    { required: true, message: '请选择站点', trigger: 'change' }
  ],
  type: [
    { required: true, message: '请选择运维类型', trigger: 'change' }
  ],
  operator: [
    { required: true, message: '请输入运维人员姓名', trigger: 'blur' }
  ],
  content: [
    { required: true, message: '请输入运维内容', trigger: 'blur' }
  ]
}

const completeRules = {
  costTime: [
    { required: true, message: '请输入耗时', trigger: 'blur' }
  ]
}

const sites = computed(() => mockSites)

const allRecords = ref([...mockOperationRecords])

const tableData = computed(() => {
  let data = [...allRecords.value]
  
  if (searchForm.siteId) {
    data = data.filter(item => item.siteId === searchForm.siteId)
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
    processing: '进行中',
    completed: '已完成'
  }
  return texts[status] || '进行中'
}

const getStatusTagType = (status) => {
  const types = {
    processing: 'warning',
    completed: 'success'
  }
  return types[status] || 'info'
}

const getTypeTagType = (type) => {
  const types = {
    '巡检': 'primary',
    '维修': 'danger',
    '保养': 'success'
  }
  return types[type] || 'info'
}

const handleSearch = () => {
  pagination.currentPage = 1
  ElMessage.success('查询成功')
}

const handleReset = () => {
  searchForm.siteId = ''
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
  dialogTitle.value = '新增运维记录'
  dialogForm.id = null
  dialogForm.siteId = null
  dialogForm.type = ''
  dialogForm.operator = ''
  dialogForm.content = ''
  dialogForm.remark = ''
  dialogVisible.value = true
}

const handleView = (row) => {
  detailForm.id = row.id
  detailForm.siteName = row.siteName
  detailForm.type = row.type
  detailForm.operator = row.operator
  detailForm.content = row.content
  detailForm.costTime = row.costTime
  detailForm.status = row.status
  detailForm.createTime = row.createTime
  detailForm.remark = row.remark
  detailVisible.value = true
}

const handleComplete = (row) => {
  completeForm.id = row.id
  completeForm.costTime = 30
  completeForm.remark = ''
  completeVisible.value = true
}

const handleDelete = (row) => {
  ElMessageBox.confirm('确定要删除该运维记录吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    const index = allRecords.value.findIndex(item => item.id === row.id)
    if (index > -1) {
      allRecords.value.splice(index, 1)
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
        const newId = Math.max(...allRecords.value.map(item => item.id), 0) + 1
        allRecords.value.unshift({
          id: newId,
          siteId: dialogForm.siteId,
          siteName: site?.name || '',
          type: dialogForm.type,
          operator: dialogForm.operator,
          content: dialogForm.content,
          createTime: new Date().toLocaleString('zh-CN', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
            hour12: false
          }).replace(/\//g, '-'),
          status: 'processing',
          costTime: null,
          remark: dialogForm.remark
        })
        ElMessage.success('新增成功')
        dialogVisible.value = false
      }, 500)
    }
  })
}

const handleSubmitComplete = () => {
  completeFormRef.value.validate((valid) => {
    if (valid) {
      submitLoading.value = true
      setTimeout(() => {
        submitLoading.value = false
        const index = allRecords.value.findIndex(item => item.id === completeForm.id)
        if (index > -1) {
          allRecords.value[index] = {
            ...allRecords.value[index],
            status: 'completed',
            costTime: completeForm.costTime,
            remark: completeForm.remark || allRecords.value[index].remark
          }
        }
        ElMessage.success('运维已完成')
        completeVisible.value = false
      }, 500)
    }
  })
}

onMounted(() => {
  pagination.total = allRecords.value.length
})
</script>

<style lang="scss" scoped>
.operation-records-container {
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