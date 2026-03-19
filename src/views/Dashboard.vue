<template>
  <div class="dashboard-container">
    <h2 class="dashboard-title">仪表盘</h2>
    <nav>
      <div class="dashboard-sidebar">
        <router-link to="/">登录</router-link> |
        <router-link to="/register">注册</router-link>
        <div class="dashboard-sidebar-button">
          <el-button @click="logout">退出登录</el-button>
        </div>
      </div>

    </nav>
    
    <router-view />
  </div>
</template>

<script setup lang="ts">
import { ElMessage } from 'element-plus'
import { useRouter } from 'vue-router'

const router = useRouter()
const logout = () => {
  localStorage.removeItem('token')
  ElMessage.success('退出登录成功')
  router.push('./login')
} 

</script>
<style scoped>
.dashboard-container {
  padding: 30px;
  /* display: flex; */
  border-bottom: 1px solid #ddd;
}
.dashboard-title {
  float: left;
  margin-bottom: 20px;
  font-size: 24px;
  color: #333;
}
nav{
  padding: -20px 0;
  display: flex;
  justify-content: flex-end;
  align-items: center;
  
}
.dashboard-sidebar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
}
.dashboard-sidebar a {
  color: #333;
  text-decoration: none;
}
.router-link-active {
  text-decoration: none;
}
</style>
