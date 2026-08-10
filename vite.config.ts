import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import dts from 'vite-plugin-dts'
import { resolve } from 'path'
import { fileURLToPath, URL } from 'url'

const __dirname = fileURLToPath(new URL('.', import.meta.url))

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    vue(),
    dts({
      include: [
        resolve(__dirname, 'src/index.ts'),
        resolve(__dirname, 'src/components/**/*.vue')
      ],
      // exclude: ['src/main.ts'],
      outDir: 'dist',
      tsconfigPath: './tsconfig.app.json'
    })
  ],
  resolve: {
    alias: {
      '@': resolve(__dirname, './src')
    }
  },
  build: {
    lib: {
      entry: resolve(__dirname, './src/index.ts'),
      name: 'vue3-openlayers-styled-controls',
      cssFileName: 'styles',
      formats: ['es', 'cjs', 'umd']
    },
    rollupOptions: {
      // 数组里的纯字符串条目会被 rollup 按 Set 精确匹配（getIdMatcher），
      // 匹配不到 ol/extent、ol-ext/layer/GetPreview 这类子路径，子路径会被打进库产物，
      // 导致与使用方各持一份 ol，ol-ext 给 ol 原型挂 getPreview 的补丁失效。
      // 用正则条目做前缀匹配，将包及其全部子路径一起外部化。
      external: [/^(vue|vue3-openlayers|ol-contextmenu|ol-ext|ol)(\/|$)/],
      output: {
        exports: 'named',
        // UMD 下每个外部模块都要有全局变量名，子路径统一归到所属包
        globals: id => {
          const map: Record<string, string> = {
            vue: 'Vue',
            'vue3-openlayers': 'Vue3OpenLayers',
            ol: 'ol',
            'ol-contextmenu': 'olContextMenu',
            'ol-ext': 'olExt'
          }
          for (const [prefix, globalName] of Object.entries(map)) {
            if (id === prefix || id.startsWith(`${prefix}/`)) return globalName
          }
          return id
        }
      }
    }
  }
})
