import { defineStore } from 'pinia'
import { ref,computed } from 'vue'
import type { Task, GetTaskParams, GetTaskResponse, ApiResponse,  } from '@/api/task'
import { getTaskApi, createTaskApi, updateTaskApi, updateTaskStatusApi, deleteTaskApi, loadTasksFromStorage } from '@/api/task'
import { ElMessage } from 'element-plus'

export const useTaskStore = defineStore('task', () => {
  // 状态
  const tasks = ref<Task[]>([])
  const total = ref(0)
  const loading = ref(false)
  const currentPage = ref(1)
  const pageSize = ref(10)
  const keyword = ref('')
  const allTasks = ref<Task[]>(loadTasksFromStorage())

  // 获取任务列表
  const fetchTasks = async () => {
    loading.value = true
    try {
      const params: GetTaskParams = {
        page: currentPage.value,
        pageSize: pageSize.value,
        keyword: keyword.value
      }
      const res = await getTaskApi(params) as unknown as ApiResponse<GetTaskResponse>
      tasks.value = res.data?.list || []
      total.value = res.data?.total || 0
    } catch (error) {
      ElMessage.error('获取任务列表失败')
    } finally {
      loading.value = false
    }
  }

  // 新增任务
  const addTask = async (data: { name: string; description?: string }) => {
    try {
      const newTask = await createTaskApi(data)
      // 如果是第一页且没有搜索关键字，可以将新任务加到列表最前面，但为了简单，重新加载列表
      await fetchTasks()
      ElMessage.success('新增成功')
    } catch (error) {
      ElMessage.error('新增失败')
    }
  }

  // 更新任务（完整更新）
  const updateTask = async (id: number, data: { name: string; description?: string }) => {
    try {
      await updateTaskApi(id, { id, ...data })
      await fetchTasks()
      ElMessage.success('更新成功')
    } catch (error) {
      ElMessage.error('更新失败')
    }
  }

  // 更新状态
  const updateStatus = async (id: number, status: boolean) => {
    try {
      await updateTaskStatusApi(id, status)
      // 更新本地列表中的状态，避免重新请求（可选）
      const task = tasks.value.find(t => t.id === id)
      if (task) task.status = status
      ElMessage.success('状态更新成功')
    } catch (error) {
      ElMessage.error('状态更新失败')
    }
  }

  // 删除任务
  const deleteTask = async (id: number) => {
    try {
      await deleteTaskApi(id)
      await fetchTasks()
      ElMessage.success('删除成功')
    } catch (error) {
      ElMessage.error('删除失败')
    }
  }

  // 分页、搜索条件变化时重新获取
  const setPage = (page: number) => {
    currentPage.value = page
    fetchTasks()
  }

  const setPageSize = (size: number) => {
    pageSize.value = size
    currentPage.value = 1 // 通常切换每页条数回到第一页
    fetchTasks()
  }

  const setKeyword = (kw: string) => {
    keyword.value = kw
    currentPage.value = 1
    fetchTasks()
  }

    // ---------- 统计计算属性 ----------
  // 总任务数
  const totalCount = computed(() => allTasks.value.length)
  
  // 已完成任务数
  const completedCount = computed(() => 
    allTasks.value.filter(t => t.status).length
  )
  
  // 未完成任务数
  const pendingCount = computed(() => 
    allTasks.value.filter(t => !t.status).length
  )
  
  // 完成百分比
  const completionPercentage = computed(() => {
    if (totalCount.value === 0) return 0
    return Math.round((completedCount.value / totalCount.value) * 100)
  })
  
  // 今日创建的任务数
  const todayCreatedCount = computed(() => {
    const today = new Date().toDateString()
    return allTasks.value.filter(t => {
      return new Date(t.createdAt).toDateString() === today
    }).length
  })

  return {
    tasks,
    total,
    loading,
    currentPage,
    pageSize,
    keyword,
    fetchTasks,
    addTask,
    updateTask,
    updateStatus,
    deleteTask,
    setPage,
    setPageSize,
    setKeyword,
    totalCount,
    completedCount,
    pendingCount,
    completionPercentage,
    todayCreatedCount,
  }
}, {
  // 启用持久化，保存任务数据到 localStorage
  persist: {
    key: 'habit-task-store'
  }
})