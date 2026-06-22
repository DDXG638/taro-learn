import { createApp } from 'vue'
import { createPinia } from 'pinia'
import './app.scss'

const App = createApp({
  onShow() {
    console.log('TravelNotes App onShow')
  },
  onHide() {
    console.log('TravelNotes App onHide')
  }
})

const pinia = createPinia()
App.use(pinia)

export default App
