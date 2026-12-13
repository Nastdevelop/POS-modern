import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import { router } from '@/app/router'
import { useThemeStore } from '@/app/stores/theme'
import '@/shared/styles/main.css'

const app = createApp(App)
const pinia = createPinia()

app.use(pinia)
useThemeStore(pinia).install()
app.use(router)

app.mount('#app')
