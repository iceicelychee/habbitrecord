<template>
    <div class="status-cards">
        <el-row :gutter="20">
            <el-col :span="6">
                <el-card shadow="hover">
                    <div class="stat-label">总任务数</div>
                    <div class="stat-value">{{ store.totalCount }}</div>
                </el-card>
            </el-col>

            <el-col :span="6">
                <el-card shadow="hover">
                    <div class="stat-label">完成任务数</div>
                    <div class="stat-value" style="color:#67C23A">{{ store.completedCount }}</div>
                </el-card>
            </el-col>

            <el-col :span="6">
                <el-card shadow="hover">
                    <div class="stat-label">未完成任务数</div>
                    <div class="stat-value" style="color:#E6A23C">{{ store.pendingCount }}</div>
                </el-card>
            </el-col>

            <el-col :span="6">
                <el-card shadow="hover">
                    <div class="stat-label">今日新增</div>
                    <div class="stat-value" style="color:#409EFF">{{ store.todayCreatedCount }}</div>
                </el-card>
            </el-col>
        </el-row>

        <!-- 进度条显示完成率 -->
         <el-card class="process-card" shadow="hover">
            <div class="process-header">
                <span>总进度</span>
                <span>{{ store.completionPercentage }}%</span>
            </div>

            <el-progress 
            :percentage="store.completionPercentage"
            :color="progressColor"
            :stroke-width="15"
            striped
            striped-flow
            :duration="2000"
            />

            <div class="process-footer">
                <span>{{ store.completedCount }} / {{ store.totalCount }} 任务完成</span>
            </div>
         </el-card>
    </div> 
    
</template>

<script setup lang="ts">
import { useTaskStore } from '@/stores/task'
import { computed } from 'vue'
const store = useTaskStore()

const progressColor = computed(() => {
    if (store.completionPercentage >= 70) return '#67C23A'
    if (store.completionPercentage >= 50) return '#E6A23C'
    return '#409EFF'
})
</script>

<style scoped>
.status-cards{
    margin-bottom: 20px;
}
.stat-item {
    text-align: center;
    padding: 10px;
}
.stat-label {
    font-size: 14px;
    color: #909399;
    margin-bottom: 5px;
}
.stat-value {
    font-size: 20px;
    font-weight: bold;
}
.process-card {
    margin-top: 20px;
}
.process-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 10px;
    font-size: 16px;
}
.process-footer {
    margin-top: 10px;
    text-align: center;
    color: #67C23A;
    font-size: 14px;
}
</style>

