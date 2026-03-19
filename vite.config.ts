import { fileURLToPath, URL } from 'node:url'
import type { IncomingMessage, ServerResponse } from 'node:http'
import type { PreRenderedAsset } from 'rollup'
import type { PluginOption, ViteDevServer } from 'vite'

import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import vueDevTools from 'vite-plugin-vue-devtools'

// 内存存储任务数据（Node.js 环境没有 localStorage）
const mockTasks: any[] = []

// Mock API 中间件
function mockApiMiddleware(req: IncomingMessage, res: ServerResponse, next: () => void) {
  const sendJson = (data: any, statusCode = 200) => {
    res.statusCode = statusCode
    res.setHeader('Content-Type', 'application/json')
    res.end(JSON.stringify(data))
  }

  const url = req.url || ''
  const method = req.method || ''

  // 登录接口
  if (url === '/api/login' && method === 'POST') {
    let body = ''
    req.on('data', chunk => body += chunk)
    req.on('end', () => sendJson({ code: 200, message: 'success', data: { token: 'fake-token' } }))
    return
  }

  // 注册接口
  if (url === '/api/register' && method === 'POST') {
    let body = ''
    req.on('data', chunk => body += chunk)
    req.on('end', () => sendJson({ code: 200, message: '注册成功', data: null }))
    return
  }

  // 任务列表接口 (GET /api/tasks?...)
  if (url.startsWith('/api/tasks') && method === 'GET') {
    const reqUrl = new URL(url, 'http://localhost')
    const page = parseInt(reqUrl.searchParams.get('page') || '1')
    const pageSize = parseInt(reqUrl.searchParams.get('pageSize') || '10')
    const keyword = reqUrl.searchParams.get('keyword') || ''

    let tasks = [...mockTasks]
    if (keyword) {
      tasks = tasks.filter((t: any) => t.name.includes(keyword))
    }

    const total = tasks.length
    const start = (page - 1) * pageSize
    const list = tasks.slice(start, start + pageSize)

    sendJson({ code: 200, message: 'success', data: { list, total } })
    return
  }

  // 创建任务 (POST /api/tasks/)
  if (url.startsWith('/api/tasks') && method === 'POST') {
    let body = ''
    req.on('data', chunk => body += chunk)
    req.on('end', () => {
      try {
        const data = JSON.parse(body)
        const newTask = {
          id: Date.now(),
          name: data.name,
          description: data.description || '',
          status: false,
          createdAt: new Date().toISOString()
        }
        mockTasks.unshift(newTask)
        sendJson({ code: 200, message: 'success', data: newTask })
      } catch (e) {
        sendJson({ code: 400, message: '参数错误', data: null })
      }
    })
    return
  }

  // 更新任务 (PUT /api/tasks/:id)
  const updateMatch = url.match(/^\/api\/tasks\/(\d+)$/)
  if (updateMatch && method === 'PUT') {
    const id = parseInt(updateMatch[1])
    let body = ''
    req.on('data', chunk => body += chunk)
    req.on('end', () => {
      try {
        const data = JSON.parse(body)
        const index = mockTasks.findIndex((t: any) => t.id === id)
        if (index !== -1) {
          mockTasks[index] = { ...mockTasks[index], ...data, id }
          sendJson({ code: 200, message: 'success', data: mockTasks[index] })
        } else {
          sendJson({ code: 404, message: '任务不存在', data: null }, 404)
        }
      } catch (e) {
        sendJson({ code: 400, message: '参数错误', data: null })
      }
    })
    return
  }

  // 删除任务 (DELETE /api/tasks/:id)
  const deleteMatch = url.match(/^\/api\/tasks\/(\d+)$/)
  if (deleteMatch && method === 'DELETE') {
    const id = parseInt(deleteMatch[1])
    const index = mockTasks.findIndex((t: any) => t.id === id)
    if (index !== -1) {
      mockTasks.splice(index, 1)
    }
    sendJson({ code: 200, message: 'success', data: null })
    return
  }

  // 未匹配的 API 请求返回 404
  if (url.startsWith('/api/')) {
    sendJson({ code: 404, message: '接口不存在', data: null }, 404)
    return
  }

  // 非 API 请求继续处理
  next()
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const isDev = mode === 'development'
  
  return {
    plugins: [
      vue(),
      isDev && vueDevTools(),
      isDev && {
        name: 'mock-api',
        configureServer(server: ViteDevServer) {
          server.middlewares.use(mockApiMiddleware)
        }
      }
    ].filter(Boolean),
    
    // 生产环境构建配置
    build: {
      outDir: 'dist',
      assetsDir: 'assets',
      sourcemap: false,
      // 代码分割优化
      rollupOptions: {
        output: {
          chunkFileNames: 'js/[name]-[hash].js',
          entryFileNames: 'js/[name]-[hash].js',
          assetFileNames: (assetInfo: PreRenderedAsset) => {
            const name = assetInfo.name || ''
            const info = name.split('.')
            const ext = info[info.length - 1]
            if (/\.(png|jpe?g|gif|svg|webp|ico)$/i.test(name)) {
              return 'img/[name]-[hash][extname]'
            }
            if (/\.(css)$/i.test(name)) {
              return 'css/[name]-[hash][extname]'
            }
            return 'assets/[name]-[hash][extname]'
          },
          // 手动代码分割
          manualChunks: {
            'element-plus': ['element-plus'],
            'vue-vendor': ['vue', 'vue-router', 'pinia'],
          }
        }
      },
      // 压缩配置（使用esbuild，vite默认）
      minify: 'esbuild'
    },
    
    // 开发服务器配置 - 解决跨域
    server: {
      port: 5173,
      host: true,
      open: true,
      cors: true,
      // 代理配置 - 解决开发环境跨域
      proxy: {
        '/api': {
          target: 'http://localhost:3000', // 你的后端API地址
          changeOrigin: true,
          // rewrite: (path) => path.replace(/^\/api/, '') // 如需移除/api前缀
        }
      }
    },
    
    // 预览配置（build后的预览）
    preview: {
      port: 4173,
      host: true,
      proxy: {
        '/api': {
          target: 'http://localhost:3000',
          changeOrigin: true
        }
      }
    },
    
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url))
      },
    },
    
    // CSS配置
    css: {
      devSourcemap: isDev
    }
  }
})
