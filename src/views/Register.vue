<template>
    <div class="register-container">
        <h2 class="title">注册</h2>
        <el-form class="register-form"
            :model="registerForm"
            :rules="registerRules"
            ref="registerFormRef"
            label-width="80px"
        >
            <el-form-item label="用户名" prop="username" class="form-item">
                <el-input v-model="registerForm.username" placeholder="请输入用户名"></el-input>
            </el-form-item>

            <el-form-item label="密码" prop="password" class="form-item">
                <el-input v-model="registerForm.password" placeholder="请输入密码"></el-input>
            </el-form-item>

            <el-form-item label="确认密码" prop="confirmPassword" class="form-item">
                <el-input v-model="registerForm.confirmPassword" placeholder="请输入确认密码"></el-input>
            </el-form-item>

            <el-form-item label="邮箱" prop="email" class="form-item">
                <el-input v-model="registerForm.email" placeholder="请输入邮箱"></el-input>
            </el-form-item>

            <el-form-item label="手机号" prop="phone" class="form-item">
                <el-input v-model="registerForm.phone" placeholder="请输入手机号"></el-input>
            </el-form-item>

            <el-form-item class="form-button form-item" label-width="0">
               <el-button type="primary" @click="handleRegister" :loading="loading">注册</el-button>
            </el-form-item>
        </el-form>
    </div>
</template>

<script setup lang="ts">
import { ref, reactive} from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { registerApi } from '@/api/auth'

const loading = ref(false)
const router = useRouter()

const registerForm = reactive({
    username: '',
    password: '',
    confirmPassword: '',
    email: '',
    phone: ''
})

const registerRules = {
    username: [ { required: true, min: 2, max: 5, message: '请输入用户名', trigger: 'blur' }],
    password: [ { required: true, min: 6, max: 20, message: '请输入密码', trigger: 'blur' }],
    confirmPassword: [ { required: true, min: 6, max: 20, message: '请输入确认密码', trigger: 'blur' }],
    email: [ { required: true, min: 6, max: 20, message: '请输入邮箱', trigger: 'blur' }],
    phone: [ { required: true, min: 6, max: 20, message: '请输入手机号', trigger: 'blur' }]
};

const handleRegister = async () => {
    if(registerForm.password !== registerForm.confirmPassword)
        return ElMessage.error('密码不一致')
    if(!registerForm.username || !registerForm.password || !registerForm.confirmPassword || !registerForm.email || !registerForm.phone)
        return ElMessage.error('请填写完整信息')

    loading.value = true
    try{
        const res = await registerApi({username: registerForm.username, password: registerForm.password, email: registerForm.email, phone: registerForm.phone, confirmPassword: registerForm.confirmPassword})
        ElMessage.success('注册成功，跳转登录页面')
        router.push('./login')
    }catch(error){
        ElMessage.error('注册失败，请稍后重试')
    }finally{
        loading.value = false
    }

}
</script>

<style scoped>

.register-container {
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    height: 100vh;
}
.title {
    margin-bottom: 20px;
    font-size: 24px;
    font-weight: bold;
}
.register-form {
    width: 400px;
    padding: 20px;
    border-radius: 10px;
    background-color: #f5f5f5;
    box-shadow: 0 0 10px rgba(0, 0, 0, 0.1);
}
.form-item{
    margin: 10px 0;
    padding: 5px 0;
   
}

.form-button :deep(.el-form-item__content) {
    justify-content: center;
}
</style>
