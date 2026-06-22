import { defineConfig, type UserConfigExport } from '@tarojs/cli'
import path from 'path'

const config: UserConfigExport = {
  projectName: 'mini-mall',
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
  // 使用 Vite 作为编译器
  compiler: 'vite',
  // 框架插件配置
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
  // 全局变量注入
  defineConstants: {
  },
  // 文件别名
  alias: {
    '@': path.resolve(__dirname, '..', 'src')
  },
  copy: {
    patterns: [
    ],
    options: {
    }
  },
  framework: 'vue3',
  compilerOptions: {
    // Vite 编译配置
  },
  // 小程序配置
  mini: {
    postcss: {
      pxtransform: {
        enable: true,
        config: {
          // 375 设计稿下 1px = 2rpx
          baseFontSize: 20
        }
      },
      cssModules: {
        enable: false,
        config: {
          namingPattern: 'module',
          generateScopedName: '[name]__[local]___[hash:base64:5]'
        }
      }
    },
    // 小程序优化配置
    optimizeMainPackage: {
      enable: true
    }
  },
  h5: {
    publicPath: '/',
    staticDirectory: 'static',
    devServer: {
      port: 10086,
      host: 'localhost'
    },
    router: {
      mode: 'browser',
      customRoutes: {
        '/pages/index/index': '/',
        '/pages/detail/index': '/detail/:id',
        '/pages/cart/index': '/cart',
        '/pages/user/index': '/user',
        '/pages/orders/index': '/orders'
      }
    },
    postcss: {
      autoprefixer: {
        enable: true,
        config: {
          browsers: [
            'last 3 versions',
            'Android >= 4.1',
            'ios >= 8'
          ]
        }
      },
      cssModules: {
        enable: false,
        config: {
          namingPattern: 'module',
          generateScopedName: '[name]__[local]___[hash:base64:5]'
        }
      }
    }
  },
  rn: {
    appName: 'MiniMall',
    output: {
      ios: 'ios/MiniMall',
      android: 'android/MiniMall'
    }
  }
}

export default defineConfig(config)
