import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import './assets/main.css'

const app = createApp(App)

// v-reveal — fades elements in as they scroll into view.
// Pass a number for a stagger delay in ms: v-reveal="120"
app.directive('reveal', {
  mounted(el, binding) {
    el.classList.add('reveal')
    if (typeof binding.value === 'number') {
      el.style.transitionDelay = `${binding.value}ms`
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          el.classList.add('revealed')
          io.disconnect()
        }
      },
      { threshold: 0.12 },
    )
    io.observe(el)
  },
})

app.use(router)
app.mount('#app')
