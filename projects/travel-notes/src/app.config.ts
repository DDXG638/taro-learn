export default defineAppConfig({
  pages: [
    'pages/index/index',
    'pages/publish/index',
    'pages/detail/index',
    'pages/mine/index'
  ],
  // 分包配置：将非核心页面放入分包，减小主包体积
  subPackages: [],
  window: {
    backgroundTextStyle: 'light',
    navigationBarBackgroundColor: '#fff',
    navigationBarTitleText: '旅行笔记',
    navigationBarTextStyle: 'black'
  },
  tabBar: {
    color: '#999',
    selectedColor: '#2d8cf0',
    backgroundColor: '#fff',
    borderStyle: 'black',
    list: [
      {
        pagePath: 'pages/index/index',
        text: '发现',
        iconPath: 'assets/tabbar/discover.png',
        selectedIconPath: 'assets/tabbar/discover-active.png'
      },
      {
        pagePath: 'pages/publish/index',
        text: '记录',
        iconPath: 'assets/tabbar/publish.png',
        selectedIconPath: 'assets/tabbar/publish-active.png'
      },
      {
        pagePath: 'pages/mine/index',
        text: '我的',
        iconPath: 'assets/tabbar/mine.png',
        selectedIconPath: 'assets/tabbar/mine-active.png'
      }
    ]
  },
  // 小程序权限声明（微信）
  permission: {
    'scope.userLocation': {
      desc: '你的位置信息将用于展示附近的旅行笔记'
    },
    'scope.record': {
      desc: '录音功能将用于记录语音笔记'
    }
  },
  // 允许使用的域名（小程序网络请求白名单）
  requiredPrivateInfos: ['getLocation', 'chooseLocation']
})
