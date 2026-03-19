import axios from 'axios'
import type { AxiosInstance, AxiosRequestConfig, AxiosResponse } from 'axios'
import { ElMessage } from 'element-plus'

// 创建axios实例
const service: AxiosInstance = axios.create({
  baseURL: import.meta.env.VITE_APP_BASE_API || '/api',
  timeout: 10000, // 生产环境网络可能较慢，增加超时时间
  headers: {
    'Content-Type': 'application/json'
  }
})

// 包装请求方法，确保返回类型正确
const request = {
  get: <T>(url: string, config?: AxiosRequestConfig) => 
    service.get<T, T>(url, config),
  post: <T>(url: string, data?: any, config?: AxiosRequestConfig) => 
    service.post<T, T>(url, data, config),
  put: <T>(url: string, data?: any, config?: AxiosRequestConfig) => 
    service.put<T, T>(url, data, config),
  delete: <T>(url: string, config?: AxiosRequestConfig) => 
    service.delete<T, T>(url, config)
}

export default request

// 请求拦截器 
service.interceptors.request.use(
    (config) => {
        // 从本地获取token
        const token = localStorage.getItem('token')
        // 如果token存在，则在请求头中添加token
        if (token) {
            config.headers['Authorization'] = token
        }
        return config
    },
    (error) => {
        return Promise.reject(error)
    }
)

// 响应拦截器
service.interceptors.response.use(
    (response: AxiosResponse) => {
        const res = response.data
        // 根据后端返回的数据结构统一处理
        if(res.code && res.code !== 200){
            // 业务错误
            ElMessage.error(res.message || '请求失败')
            return Promise.reject(new Error(res.message || 'Error'))
        }
        // 成功
        return res
    },
    (error) => {
       if(error.response) {
            switch (error.response.status) {
            case 401:
                ElMessage.error('登录已过期，请重新登录')
                localStorage.removeItem('token')
                window.location.href = '/login'
                break
            case 403:
                ElMessage.error('权限不足')
                break
            case 404:
                ElMessage.error('请求的资源不存在')
                break
            case 500:
                ElMessage.error('服务器错误')
                break
            default: 
                ElMessage.error( error.response.data?.message || '请求失败')
            }
       }else{
            ElMessage.error('网络错误，请求失败')
       }
       return Promise.reject(error)
    }

)