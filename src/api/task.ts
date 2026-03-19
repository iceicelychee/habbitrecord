import request from '@/utils/request'

// 任务数据接口
export interface Task {
    id: number
    name: string
    description?: string
    status: boolean
    createdAt: string
}

// 获取任务列表参数
export interface GetTaskParams {
    page: number
    pageSize: number
    keyword?: string
}

// 通用响应格式
export interface ApiResponse<T> {
    code: number
    message: string
    data: T
}

// 获取任务列表返回
export interface GetTaskResponse {
    list: Task[]
    total: number
}

// 新增任务参数
export interface CreateTaskParmas {
    name: string
    description?: string
}

// 更新任务参数
export interface UpdateTaskParmas {
    id: number
    name: string
    description?: string
}

// Api函数
export const getTaskApi = (params: GetTaskParams) => {
    return request.get<GetTaskResponse>('/tasks/', { params })
}

export const createTaskApi = (data: CreateTaskParmas) => {
    return request.post<Task>('/tasks/', data)
}

export const updateTaskApi = (id: number, data: UpdateTaskParmas) => {
    return request.put<Task>(`/tasks/${id}`, data)
}

export const updateTaskStatusApi = (id: number, status: boolean) => {
    return request.put<Task>(`/tasks/${id}`, { status })
}

export const deleteTaskApi = (id: number) => {
    return request.delete<Task>(`/tasks/${id}`)
}

// localStorage 存储键名
const STORAGE_KEY = 'habit_tasks'

// 从 localStorage 加载任务
export const loadTasksFromStorage = (): Task[] => {
    try {
        const data = localStorage.getItem(STORAGE_KEY)
        return data ? JSON.parse(data) : []
    } catch {
        return []
    }
}

// 保存任务到 localStorage
export const saveTasksToStorage = (tasks: Task[]) => {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks))
    } catch (e) {
        console.error('保存任务失败:', e)
    }
}
