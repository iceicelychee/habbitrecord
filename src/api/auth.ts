import request from '@/utils/request'

// 定义登录参数类型
export interface LoginParams{
    username: string
    password: string
}

// 定义登录返回结构类型
export interface LoginResult {
    code: number
    message: string
    data: {
        token: string
        user?: {   // 可能还会返回用户信息
            id: number
            name: string
        }
    }
}
// 登录Api
export const loginApi = (data: LoginParams) => {
    return request.post<LoginResult>('/login', data)
}

// 注册参数类型
export interface RegisterParams {
    username: string
    password: string
    email: string
    phone: string
    confirmPassword: string
}

// 注册Api
export const registerApi = (data: RegisterParams) => {
    return request.post('/register', data)
}
