/// <reference types="vite/client" />

declare module '*.vue' {
    import type { DefineComponent } from 'vue'
    const component: DefineComponent<{}, {}, any>
    export default component
}

interface ImportMetaEnv {
    readonly VITE_APP_TITLE: string
}

interface ImportMeta {
    readonly env: ImportMetaEnv
}

interface ViteEnv extends ImportMetaEnv {}

// Element Plus 中文语言包类型声明
declare module 'element-plus/dist/locale/zh-cn.mjs' {
    const zhCn: Record<string, any>
    export default zhCn
}
