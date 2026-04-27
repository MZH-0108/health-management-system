<template>
  <div class="system-setting-container">
    <el-card class="setting-card">
      <template #header>
        <span>基本设置</span>
      </template>
      <el-form
        ref="basicFormRef"
        :model="basicForm"
        :rules="basicRules"
        label-width="120px"
        style="max-width: 600px"
      >
        <el-form-item label="系统名称" prop="systemName">
          <el-input v-model="basicForm.systemName" placeholder="请输入系统名称" />
        </el-form-item>
        <el-form-item label="系统logo" prop="systemLogo">
          <el-upload
            class="upload-demo"
            action="#"
            :auto-upload="false"
            :show-file-list="false"
          >
            <el-button size="small" type="primary">点击上传</el-button>
          </el-upload>
        </el-form-item>
        <el-form-item label="系统描述">
          <el-input
            v-model="basicForm.description"
            type="textarea"
            placeholder="请输入系统描述"
            :rows="3"
          />
        </el-form-item>
        <el-form-item label="版本号">
          <el-input v-model="basicForm.version" placeholder="请输入版本号" disabled />
        </el-form-item>
        <el-form-item label="版权信息">
          <el-input v-model="basicForm.copyright" placeholder="请输入版权信息" />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSaveBasic">保存设置</el-button>
          <el-button @click="handleResetBasic">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card class="setting-card">
      <template #header>
        <span>报警设置</span>
      </template>
      <el-form
        ref="alarmFormRef"
        :model="alarmForm"
        label-width="120px"
        style="max-width: 600px"
      >
        <el-form-item label="pH值范围">
          <el-row :gutter="10">
            <el-col :span="10">
              <el-input-number
                v-model="alarmForm.phMin"
                :min="0"
                :max="14"
                :step="0.1"
                style="width: 100%"
              />
            </el-col>
            <el-col :span="4" class="text-center" style="line-height: 32px;">至</el-col>
            <el-col :span="10">
              <el-input-number
                v-model="alarmForm.phMax"
                :min="0"
                :max="14"
                :step="0.1"
                style="width: 100%"
              />
            </el-col>
          </el-row>
        </el-form-item>
        <el-form-item label="浊度阈值(NTU)">
          <el-input-number
            v-model="alarmForm.turbidityThreshold"
            :min="0"
            :max="100"
            :step="0.1"
            style="width: 200px"
          />
        </el-form-item>
        <el-form-item label="余氯阈值(mg/L)">
          <el-input-number
            v-model="alarmForm.chlorineThreshold"
            :min="0"
            :max="10"
            :step="0.01"
            style="width: 200px"
          />
        </el-form-item>
        <el-form-item label="设备离线报警">
          <el-switch v-model="alarmForm.deviceOfflineAlarm" />
          <span class="tip">启用后，设备离线超过设定时间将触发报警</span>
        </el-form-item>
        <el-form-item label="离线报警时间(分钟)">
          <el-input-number
            v-model="alarmForm.offlineTime"
            :min="1"
            :max="1440"
            :step="5"
            style="width: 200px"
          />
        </el-form-item>
        <el-form-item label="短信通知">
          <el-switch v-model="alarmForm.smsNotification" />
        </el-form-item>
        <el-form-item label="邮件通知">
          <el-switch v-model="alarmForm.emailNotification" />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSaveAlarm">保存设置</el-button>
          <el-button @click="handleResetAlarm">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card class="setting-card">
      <template #header>
        <span>数据导出设置</span>
      </template>
      <el-form
        ref="exportFormRef"
        :model="exportForm"
        label-width="120px"
        style="max-width: 600px"
      >
        <el-form-item label="默认导出格式">
          <el-radio-group v-model="exportForm.defaultFormat">
            <el-radio value="excel">Excel (.xlsx)</el-radio>
            <el-radio value="csv">CSV (.csv)</el-radio>
            <el-radio value="pdf">PDF (.pdf)</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="默认导出路径">
          <el-input v-model="exportForm.defaultPath" placeholder="请输入默认导出路径" />
        </el-form-item>
        <el-form-item label="自动备份">
          <el-switch v-model="exportForm.autoBackup" />
        </el-form-item>
        <el-form-item label="备份频率" v-if="exportForm.autoBackup">
          <el-select v-model="exportForm.backupFrequency" style="width: 200px">
            <el-option label="每天" value="daily" />
            <el-option label="每周" value="weekly" />
            <el-option label="每月" value="monthly" />
          </el-select>
        </el-form-item>
        <el-form-item label="备份保留天数" v-if="exportForm.autoBackup">
          <el-input-number
            v-model="exportForm.backupRetentionDays"
            :min="1"
            :max="365"
            style="width: 200px"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSaveExport">保存设置</el-button>
          <el-button @click="handleResetExport">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card class="setting-card">
      <template #header>
        <span>系统维护</span>
      </template>
      <el-row :gutter="20">
        <el-col :span="6">
          <el-card shadow="hover" class="maintain-card" @click="handleClearCache">
            <div class="maintain-icon">
              <el-icon :size="40"><Delete /></el-icon>
            </div>
            <div class="maintain-title">清除缓存</div>
            <div class="maintain-desc">清除系统缓存数据</div>
          </el-card>
        </el-col>
        <el-col :span="6">
          <el-card shadow="hover" class="maintain-card" @click="handleClearLogs">
            <div class="maintain-icon">
              <el-icon :size="40"><DocumentRemove /></el-icon>
            </div>
            <div class="maintain-title">清理日志</div>
            <div class="maintain-desc">清理系统运行日志</div>
          </el-card>
        </el-col>
        <el-col :span="6">
          <el-card shadow="hover" class="maintain-card" @click="handleSystemCheck">
            <div class="maintain-icon">
              <el-icon :size="40"><Cpu /></el-icon>
            </div>
            <div class="maintain-title">系统检测</div>
            <div class="maintain-desc">检测系统运行状态</div>
          </el-card>
        </el-col>
        <el-col :span="6">
          <el-card shadow="hover" class="maintain-card" @click="handleExportConfig">
            <div class="maintain-icon">
              <el-icon :size="40"><Download /></el-icon>
            </div>
            <div class="maintain-title">导出配置</div>
            <div class="maintain-desc">导出系统配置文件</div>
          </el-card>
        </el-col>
      </el-row>
    </el-card>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'

const basicFormRef = ref(null)
const alarmFormRef = ref(null)
const exportFormRef = ref(null)

const basicForm = reactive({
  systemName: '社区智慧医疗健康管理系统',
  systemLogo: '',
  description: '基于Vue3+Element的社区智慧医疗健康管理系统，提供站点监测、水质监控、设备管理、故障报警、数据统计分析等功能。',
  version: 'v1.0.0',
  copyright: '© 2026 社区智慧医疗健康管理系统'
})

const basicRules = {
  systemName: [
    { required: true, message: '请输入系统名称', trigger: 'blur' }
  ]
}

const alarmForm = reactive({
  phMin: 6.5,
  phMax: 8.5,
  turbidityThreshold: 1.0,
  chlorineThreshold: 0.05,
  deviceOfflineAlarm: true,
  offlineTime: 30,
  smsNotification: false,
  emailNotification: true
})

const exportForm = reactive({
  defaultFormat: 'excel',
  defaultPath: 'C:/Export',
  autoBackup: true,
  backupFrequency: 'daily',
  backupRetentionDays: 30
})

const handleSaveBasic = () => {
  basicFormRef.value.validate((valid) => {
    if (valid) {
      ElMessage.success('基本设置保存成功')
    }
  })
}

const handleResetBasic = () => {
  basicForm.systemName = '社区智慧医疗健康管理系统'
  basicForm.systemLogo = ''
  basicForm.description = '基于Vue3+Element的社区智慧医疗健康管理系统，提供站点监测、水质监控、设备管理、故障报警、数据统计分析等功能。'
  basicForm.version = 'v1.0.0'
  basicForm.copyright = '© 2026 社区智慧医疗健康管理系统'
  ElMessage.success('已重置')
}

const handleSaveAlarm = () => {
  ElMessage.success('报警设置保存成功')
}

const handleResetAlarm = () => {
  alarmForm.phMin = 6.5
  alarmForm.phMax = 8.5
  alarmForm.turbidityThreshold = 1.0
  alarmForm.chlorineThreshold = 0.05
  alarmForm.deviceOfflineAlarm = true
  alarmForm.offlineTime = 30
  alarmForm.smsNotification = false
  alarmForm.emailNotification = true
  ElMessage.success('已重置')
}

const handleSaveExport = () => {
  ElMessage.success('导出设置保存成功')
}

const handleResetExport = () => {
  exportForm.defaultFormat = 'excel'
  exportForm.defaultPath = 'C:/Export'
  exportForm.autoBackup = true
  exportForm.backupFrequency = 'daily'
  exportForm.backupRetentionDays = 30
  ElMessage.success('已重置')
}

const handleClearCache = () => {
  ElMessageBox.confirm('确定要清除系统缓存吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    ElMessage.success('缓存清除成功')
  }).catch(() => {})
}

const handleClearLogs = () => {
  ElMessageBox.confirm('确定要清理系统日志吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    ElMessage.success('日志清理成功')
  }).catch(() => {})
}

const handleSystemCheck = () => {
  ElMessage.loading('正在检测系统状态...', {
    duration: 2000
  }).then(() => {
    ElMessage.success('系统检测完成，一切正常')
  })
}

const handleExportConfig = () => {
  ElMessage.success('配置文件导出成功')
}
</script>

<style lang="scss" scoped>
.system-setting-container {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  gap: 20px;
  overflow-y: auto;
}

.setting-card {
  flex-shrink: 0;

  .tip {
    margin-left: 10px;
    color: #909399;
    font-size: 12px;
  }
}

.maintain-card {
  text-align: center;
  cursor: pointer;
  transition: all 0.3s;

  &:hover {
    transform: translateY(-5px);
  }

  .maintain-icon {
    color: #409EFF;
    margin-bottom: 10px;
  }

  .maintain-title {
    font-size: 16px;
    font-weight: 500;
    color: #303133;
    margin-bottom: 8px;
  }

  .maintain-desc {
    font-size: 12px;
    color: #909399;
  }
}
</style>