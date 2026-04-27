import { createRouter, createWebHistory } from 'vue-router'
import Layout from '@/layout/Index.vue'

const routes = [
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/login/Index.vue'),
    meta: { title: '登录' }
  },
  {
    path: '/dashboard',
    name: 'Dashboard',
    component: () => import('@/views/dashboard/Index.vue'),
    meta: { title: '可视化首页大屏' }
  },
  {
    path: '/',
    component: Layout,
    redirect: '/home',
    children: [
      {
        path: 'home',
        name: 'Home',
        component: () => import('@/views/home/Index.vue'),
        meta: { title: '首页' }
      },
      {
        path: 'site-monitoring',
        name: 'SiteMonitoring',
        component: () => import('@/views/site-monitoring/Index.vue'),
        meta: { title: '站点监测' }
      },
      {
        path: 'water-quality',
        name: 'WaterQuality',
        component: () => import('@/views/water-quality/Index.vue'),
        meta: { title: '水质数据监控' }
      },
      {
        path: 'device-management',
        name: 'DeviceManagement',
        component: () => import('@/views/device-management/Index.vue'),
        meta: { title: '设备状态管理' }
      },
      {
        path: 'fault-alarm',
        name: 'FaultAlarm',
        component: () => import('@/views/fault-alarm/Index.vue'),
        meta: { title: '故障报警' }
      },
      {
        path: 'data-analysis',
        name: 'DataAnalysis',
        component: () => import('@/views/data-analysis/Index.vue'),
        meta: { title: '数据统计分析' }
      },
      {
        path: 'operation-records',
        name: 'OperationRecords',
        component: () => import('@/views/operation-records/Index.vue'),
        meta: { title: '运维记录' }
      },
      {
        path: 'system-setting',
        name: 'SystemSetting',
        component: () => import('@/views/system-setting/Index.vue'),
        meta: { title: '系统设置' }
      },
      {
        path: 'user-management',
        name: 'UserManagement',
        component: () => import('@/views/user-management/Index.vue'),
        meta: { title: '用户管理' }
      }
    ]
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

router.beforeEach((to, from, next) => {
  document.title = to.meta.title ? `${to.meta.title} - 社区智慧医疗健康管理系统` : '社区智慧医疗健康管理系统'
  next()
})

export default router