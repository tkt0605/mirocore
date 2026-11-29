# Routes
/ → Index.vue: face, prompt, four memory modes.
/output → Output.vue: smaller face, memory results, prompt, modes. Shared App.vue shell.
## frontend/src/router/index.ts
```vue
import { createRouter, createWebHistory } from 'vue-router';
import Index from '../views/Index.vue';
import Output from '../views/Output.vue';

const router = createRouter({
    history: createWebHistory(),
    routes: [
        {
            path: "/",
            name: 'index',
            component: Index
        },
        {
            path: "/output",
            name: 'output',
            component: Output
        }
    ]
})

export default router
```