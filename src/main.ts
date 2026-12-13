import { createPinia } from 'pinia'
import { createApp } from 'vue'
import App from './App.vue'
import { hydrate, supabase } from './lib/cloud'
import router from './router'
import './style.css'

hydrate().then((signedIn) => {
  createApp(App, { needsLogin: !!supabase && !signedIn }).use(createPinia()).use(router).mount('#app')
})
