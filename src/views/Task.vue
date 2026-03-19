<template>
  <div class="task-page"> 
    <div class="task-container">
      <StatusCards />
    <!-- 搜索框 -->
  <div class="search-container">
    <el-input
      v-model="searchQuery"
      placeholder="请输入搜索内容"
      @keydown.enter="handleSearch"
      style="width: 200px; margin-right: 16px;"
      clearable
       />
    <el-button type="primary" @click="handleSearch">搜索</el-button>
    <el-button type="warning" @click="handleAddTask">新增任务</el-button>
    
    <el-dropdown @command="handleAddFromTemplate" style="width: 200px; margin-left: 16px;">
      <el-button type="success">
        从模板添加<el-icon class="el-icon--right"><arrow-down /></el-icon>
      </el-button>
      <template #dropdown>
        <el-dropdown-menu>
          <el-dropdown-item 
            v-for="(template, index) in templateTasks" 
            :key="index"
            :command="template"
          >
            {{ template.name }}
          </el-dropdown-item>
        </el-dropdown-menu>
      </template>
    </el-dropdown>
  </div>
<!-- 表格 -->
  <!-- 任务列表 -->
    <el-card class="task-list">
      <template #header>
        <div class="card-header">
          <span>任务列表</span>
          <el-tag :type="store.completionPercentage === 100 ? 'success' : 'info'">
            完成率 {{ store.completionPercentage }}%
          </el-tag>
        </div>
      </template>

       <div v-loading="store.loading">
        <TaskItem
          v-for="task in store.tasks"
          :key="task.id"
          :task="task"
          @status-change="handleStatusChange"
          @edit="handleEdit"
          @delete="handleDelete"
        />
        
        <el-empty v-if="!store.tasks.length && !store.loading" description="暂无任务" />
      </div>
    </el-card>


 <!-- <el-table class="table-container" :data="store.tasks" v-loading="store.loading" border>
  <el-table-column prop="ID" label="ID"></el-table-column>、
  <el-table-column prop="name" label="任务名称"></el-table-column>、
  <el-table-column prop="desc" label="任务描述"></el-table-column>
  <el-table-column label="状态" width="120">
    <template #default="{row}">
      <el-switch 
      v-model="row.status" 
      :active-value="true" 
      :inactive-value="false"
      @change="handleStatusChange(row)">

      </el-switch>
    </template>
  </el-table-column>
  <el-table-column prop="createAt" label="创建时间" width="160"></el-table-column>
  <el-table-column  label="操作" >
    <template #default="{ row }">
      <el-button type="primary" size="small" @click="handleEdit(row)">编辑</el-button>
      <el-button type="danger" size="small" @click="handleDelete(row)">删除</el-button>
    </template>
  </el-table-column>
</el-table> -->

<!-- 分页 -->
 <el-pagination class="task-pagination"
  v-model:current-page="store.currentPage"
  v-model:page-size="store.pageSize"
  layout="total, sizes, prev, pager, next, jumper"
  :total="store.total"
  :page-sizes = [5,10,20]
  @size-change="store.setPageSize"
  @current-change="store.setPage"
 >
 </el-pagination>


  <!-- 新增/编辑任务 -->
  <el-dialog class="task-dialog" v-model="dialogVisible" :title="dialogTitle" width="500px">
    <!-- 新增任务 -->
    <el-form class="task-form" :model="taskForm" :rules="newTaskRules" ref="taskFormRef">
      <el-form-item label="任务名称" prop="name" label-width="80px">
        <el-input v-model="taskForm.name" placeholder="请输入任务名称"></el-input>
      </el-form-item>

      <el-form-item label="任务描述" prop="description" label-width="80px">
        <el-input v-model="taskForm.description" placeholder="请输入任务描述"></el-input>
      </el-form-item>

      <el-form-item label="状态" prop="status" v-if="isEdit">
        <el-switch v-model="taskForm.status" :active-value="true" :inactive-value="false"></el-switch>
      </el-form-item>

      <div class="form-button">
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit">提交</el-button>
      </div>
    </el-form>
  </el-dialog>
  </div>
  </div>
</template>
<script setup lang="ts">
import { ArrowDown } from '@element-plus/icons-vue'
import { ref, reactive, computed } from 'vue'
import { useTaskStore } from '@/stores/task'
import { ElMessageBox } from 'element-plus'
import type { FormInstance, FormRules } from 'element-plus'
import TaskItem from '@/components/TaskItem.vue'
import StatusCards from '@/components/StatusCards.vue'

const store = useTaskStore()

// 搜索
const searchQuery = ref(store.keyword)
const handleSearch = () => {
  store.setKeyword(searchQuery.value)
}

// 弹窗
const dialogVisible = ref(false)
const isEdit = ref(false)
const dialogTitle = computed(() => (isEdit.value ? '编辑任务' : '新增任务'))


// 表单
const taskFormRef = ref<FormInstance>()
const taskForm = reactive({
  id: 0,
  name: '',
  description: '',
  status: false,
})

const newTaskRules = {
  name: [
    { required: true, message: '请输入任务名称', trigger: 'blur' }
  ],
  description: [
    { message: '请输入任务描述', trigger: 'blur' }
  ],

}

const handleAddTask = () => {
  isEdit.value = false
  dialogVisible.value = true
  taskForm.id = 0
  taskForm.name = ''
  taskForm.description = ''
  taskForm.status = false
}

const handleEdit = (row: any) => {
  isEdit.value = true
  dialogVisible.value = true
  taskForm.id = row.id
  taskForm.name = row.name
  taskForm.description = row.description || ''
  taskForm.status = row.status
}

// 提交
const handleSubmit = async() => {
  if(!taskFormRef.value) return 
  await taskFormRef.value.validate()
  if(isEdit.value){
    await store.updateTask(taskForm.id,
    {
      name: taskForm.name,
      description: taskForm.description
    })
  }else{
      await store.addTask({
        name: taskForm.name,
        description: taskForm.description
      })
    }
    dialogVisible.value = false
}
// 删除
const handleDelete = (row: any) => {
  ElMessageBox.confirm('确认要删除该任务吗？','提示',{
    type: 'warning'
  }).then(async () => {
    await store.deleteTask(row.id)
  }).catch(() => {})
}
// 状态切换
const handleStatusChange = async (id: number, status: boolean) => {
  await store.updateStatus(id, status)
}

const handleFormSuccess = () => {
  store.fetchTasks()
}

// 初始加载
store.fetchTasks()

// 模板任务列表
const templateTasks = [
  { name: '晨跑30分钟', description: '每天早上跑步30分钟，保持健康' },
  { name: '阅读1小时', description: '每天阅读书籍1小时，提升自我' },
  { name: '喝水8杯', description: '每天喝够8杯水，保持水分充足' },
  { name: '冥想15分钟', description: '每天冥想15分钟，放松身心' },
  { name: '写日记', description: '记录今天的心情和收获' },
  { name: '早睡', description: '晚上11点前睡觉，保证充足睡眠' },
]

// 从模板添加任务
const handleAddFromTemplate = (template: { name: string; description: string }) => {
  store.addTask({
    name: template.name,
    description: template.description
  })
}
</script>

<style scoped>
  .task-container {
    padding: 40px 20px;

}
.search-container {
  margin-bottom: 20px;
  display: flex;
}
.task-pagination {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}
.task-dialog {
  margin: 0 auto;
  width: 500px;
  max-width: 500px;
}
.task-form {
  display: flex;
  flex-direction: column;
  justify-content: center; 
}
.form-button {
  display: flex;
  justify-content: flex-end;
}
</style>
