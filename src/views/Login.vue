<template>
  <div class="login-container">
    <h1 class="title">登录</h1>
    <el-form class="login-form"
        :model="form"
        :rules="rules" 
        ref="formRef"
        label-width="80px"
    >
        <el-form-item label="用户名" prop="username" class="form-item">
            <el-input v-model="form.username" placeholder="请输入用户名" autocomplete="off"></el-input>
        </el-form-item>

        <el-form-item label="密码" prop="password" class="form-item">
            <el-input v-model="form.password" placeholder="请输入密码" type="password" show-password autocomplete="new-password"></el-input>
        </el-form-item>
        
        <el-form-item class="form-item checkbox-item" label-width="80px">
            <el-checkbox v-model="form.checked" label="记住我" />
        </el-form-item>
        <el-form-item class="form-item button-item" label-width="0">
            <el-button type="primary" @click="handlogin" :loading="loading">登录</el-button>
            <el-button @click="router.push('/register')">注册</el-button>
        </el-form-item>

    </el-form>
  </div>
</template>

<script setup lang="ts">
import {ref, reactive} from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { loginApi } from '@/api/auth'

const formRef = ref()
const loading = ref(false)
const router = useRouter()

const form = reactive({
    username: '',
    password: '',
    checked: false
})

const rules = reactive({
    username: [{ required: true, message: '请输入用户名', trigger: 'blur'}],
    password: [{ required: true, message: '请输入密码', trigger: 'blur'}]
})



const handlogin = async () => {
    loading.value = true
    try {
        const valid = await formRef.value?.validate().catch(() => false)
        if (!valid) {
            loading.value = false
            return
        }
        const res = await loginApi({username: form.username, password: form.password })
        const token = res.data?.token
        localStorage.setItem('token', token)
        ElMessage.success('登录成功')
        router.push('/dashboard')
    } catch (error) {
        ElMessage.error('登录失败')
    } finally {
        loading.value = false
    }
}


// const reset = () => {
//     formRef.value?.resetFields()
// }
</script>

<style scoped>
    .login-container {
        display: flex;
        justify-content: center;
        align-items: center;
        flex-direction: column;
        height: 100vh;
        margin-top: -50px;
    }
    .title {
        margin-bottom: 30px;
        font-size: 24px;
        color: #333;
    }
    .login-form {
        width: 400px;
        background-color: #333;
        border-radius: 10px;
        padding: 20px;
        margin-top: -20px;
    }
    .form-item {
        margin-bottom: 20px;
        padding: 5px 0;
        /* border-bottom: 1px solid #ccc; */
    }
    .form-item:last-child {
        margin-bottom: 0;
    }
    .form-item :deep(.el-form-item__label) {
        color: #fff;
    }
    .checkbox-item :deep(.el-checkbox__label) {
        color: #fff;
    }
    .button-item {
        border-bottom: none;
        padding: 8px 16px;
    }
    .button-item :deep(.el-form-item__content) {
        justify-content: center;
        align-items: center;
        gap: 20px;
    }
    .button-item :deep(.el-button) {
        padding: 12px 20px;
        font-size: 14px;
        border-radius: 4px;
        text-align: center;
    }
    .checkbox-item :deep(.el-form-item__content) {
        justify-content: flex-end;
    }
</style>