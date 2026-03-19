<template>
    <div class="task-item">
        <div class="task-content">
            <el-checkbox
                v-model="task.status"
                @change="handleStatusChange"
            >
                <span>{{ task.name }}</span>
            </el-checkbox>

            <div class="task-meta">
                <span>{{ formatDate(task.createdAt) }}</span>
            </div>
        </div>

        <div class="task-actions">
            <el-button 
                type="primary"
                :icon="Edit"
                circle
                size="small"
                @click="handleEdit"
            />

            <el-button 
                type="danger"
                :icon="Delete"
                circle
                size="small"
                @click="handleDelete"
            />
        </div>
    </div>
</template>

<script setup lang="ts">
import { Edit, Delete } from '@element-plus/icons-vue'
import type { Task } from '@/api/task.ts'
import { ElMessageBox} from 'element-plus'

const props = defineProps<{
    task: Task
}>()

const emit = defineEmits<{
    (e: 'status-change',id: number, status: boolean): void
    (e: 'delete',task: Task): void
    (e: 'edit',task: Task): void
}>()

const handleStatusChange = (value: boolean) => {
    emit('status-change', props.task.id, value)
}

const handleEdit = () => {
    emit('edit', props.task)
}

const handleDelete = () => {
    ElMessageBox.confirm('确定要删除吗？', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
    }).then(() => {
        emit('delete', props.task)
    })
}

const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`}
</script>

<style scoped>
.task-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px;
  border-bottom: 1px solid #eee;
  transition: background-color 0.3s;
}

.task-item:hover {
  background-color: #f5f7fa;
}

.task-completed .task-name {
  text-decoration: line-through;
  color: #909399;
}

.task-content {
  flex: 1;
}

.task-meta {
  margin-top: 4px;
  font-size: 12px;
  color: #909399;
}

.task-actions {
  display: flex;
  gap: 8px;
}
</style>