import { defineConfig, type UserConfigExport } from '@tarojs/cli'
import path from 'path'

const config: UserConfigExport = {
  projectName: 'travel-notes',
  date: '2024-1-1',
  designWidth: 375,
  deviceRatio: {
    640: 2.34 / 2,
    750: 1,
    828: 1.81 / 2,
    375: 2 / 1
  },
  sourceRoot: 'src',
  outputRoot: 'dist',
  compiler: 'vite',
  plugins: [
    [
      '@tarojs/plugin-framework-vue3',
      {
        vueLoaderOption: {
          compilerOptions: {
            isCustomElement: (tag: string) => tag.startsWith('ec-'),
            whitespace: 'preserve'
          }
        }
      }
    ]
  ],
  defineConstants: {
  },
  alias: {
    '@': path.resolve(__dirname, '..', 'src')
  },
  copy: {
    patterns: [],
    options: {}
  },
  framework: 'vue3',
  mini: {
    postcss: {
      pxtransform: {
        enable: true,
        config: {
          baseFontSize: 20
        }
      }
    },
    // 开启小程序主包优化
    optimizeMainPackage: {
      enable: true
    }
  },
  h5: {
    publicPath: '/',
    staticDirectory: 'static',
    devServer: {
      port: 10087,
      host: 'localhost'
    },
    router: {
      mode: 'browser',
      customRoutes: {
        '/pages/index/index': '/',
        '/pages/publish/index': '/publish',
        '/pages/detail/index': '/note/:id',
        '/pages/mine/index': '/mine'
      }
    },
    postcss: {
      autoprefixer: {
        enable: true,
        config: {
          browsers: ['last 3 versions', 'Android >= 4.1', 'ios >= 8']
        }
      }
    }
  },
  rn: {
    appName: 'TravelNotes',
    output: {
      ios: 'ios/TravelNotes',
      android: 'android/TravelNotes'
    }
  }
}

export default defineConfig(config)
