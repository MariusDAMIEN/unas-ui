import { createApp } from 'vue'
import '@unas-ui/core/style.css'
import { createSoftGlass } from '@unas-ui/core/host'
import App from './App.vue'

const app = createApp(App)
app.use(createSoftGlass())
app.mount('#app')
