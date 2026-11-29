# Page dependencies
Shared entry: frontend/src/main.ts → style.css, App.vue → Sidebar.vue, router/index.ts

## /
frontend/src/views/Index.vue
- frontend/src/components/Mirocore/Expressive.vue
- frontend/src/components/Mirocore/PromptBar.vue
- frontend/src/components/Mirocore/ModeSlecter.vue
These have no local imports.

## /output
frontend/src/views/Output.vue
- same three components, no further local imports.
Output performs memory API calls, user hardcoded; message is not rendered, prompt/mode events are not connected.
