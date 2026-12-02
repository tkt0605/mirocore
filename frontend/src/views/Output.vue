<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import Expressive from '../components/Mirocore/Expressive.vue';


type BotStatus = "idle" | "listening" | "thinking" | "speaking" | "error";
type MemoryMode = "memory_get" | "memory_post" | "memory_read";

const emit = defineEmits<{
  (e: 'botStatusChange', status: BotStatus): void
}>()

const props = withDefaults(
  defineProps<{
    botStatus?: BotStatus
  }>(),
  {
    botStatus: "idle"
  }
)

onMounted(() => {
  if (props.botStatus === "idle"){
    emit('botStatusChange', 'listening')
  }
})

const route = useRoute()
const router = useRouter()
const user_name = "takato"
const draft = ref<string>("")
const exactMatch = ref<boolean>(false)
const results = ref<string[]>([])
const message = ref<string>("")
const status = ref<BotStatus>('idle')
const modeFromQueryStatus = (value: unknown): BotStatus => {
    if (value === 'thinking' || value === 'listening'){
        value = 'speaking'
        console.log("modeFromQueryStatus・botStatus:", value)
        return value as BotStatus
    }
    return "idle" as BotStatus
}
const botStatus = ref<BotStatus>(modeFromQueryStatus(route.query.status))
const status_mode = ref<MemoryMode>("memory_get")
const pendingDelete = ref<string | null>(null)
let requestId = 0

const heading = computed(() => {
    if (message.value !== ''){
        return message.value
    }
    if (status_mode.value === "memory_post"){
        return "覚えた記憶"
    }
    if (status_mode.value === "memory_get" || status_mode.value === "memory_read"){
        return "検索結果"
    }
    return "記憶"
})

const queryText = (value: unknown): string => {
    if (typeof value === 'string') {
        return value
    }
    return ''
}
const asStrings = (value: unknown): string[] => {
    if(!Array.isArray(value)){
        return []
    }
    return value.filter((item): item is string => typeof item === "string")
}
const modeFromQuery = (value: unknown): MemoryMode => {
    if (value === 'memory_get' || value === 'memory_post' || value === 'memory_read'){
        return value
    }
    return "memory_get"
}

// 記憶の操作を行うAPIを呼び出す
const requestMemory = async(
    path: string,
    method: "GET" | "POST" | "DELETE",
    params: Record<string, string>,
    body?: Record<string, string>
):Promise<Record<string, unknown>> => {
    try{
        const query = new URLSearchParams(params)
        const requestUrl = `http://localhost:8000/api/memory/${path}?${query.toString()}`
        const response = await fetch(
            requestUrl,
            {
                method,
                headers: {
                    "Content-Type": "application/json"
                },
                body: body === undefined ? undefined : JSON.stringify(body)
            }
        )
        let data: Record<string, unknown>
        try {
            const parsed: unknown = await response.json()
            if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
                throw new Error("Invalid JSON response")
            }
            data = parsed as Record<string, unknown>
        } catch (error) {
            throw new Error("Invalid JSON response")
        }
        return data
    }catch(error){
        console.error("Error running request:", error)
        throw error
    }
}
// 記憶の操作を行う
const runRequest = async(
    mode: MemoryMode,
    text: string
): Promise<void> => {
    const current = ++requestId
    status.value = 'listening'
    message.value = mode === "memory_post" ? "覚えています..." : "探します..."
    status_mode.value  = mode
    pendingDelete.value = null
    results.value = []

    try {
        if (mode === "memory_post"){
            const data = await requestMemory(
                "write",
                "POST",
                {
                    "user_name": user_name,
                    "text": text
                }
            )
            if (current !== requestId){
                return
            }

            message.value = typeof data.message === 'string' ? data.message : "記憶に失敗しました。"
            results.value = data.saved === true && typeof data.memory === 'string' ? [data.memory] : []
        }else if (mode === "memory_read"){
            const data = await requestMemory(
                "read",
                "GET",
                {
                    "user_name": user_name,
                    "text": text
                }
            )
            if (current !== requestId){
                return
            }
            results.value = asStrings(data.results)
            message.value = results.value.length === 0 ? '一致する記憶はありません。' : ''
        }else {
            const data = await requestMemory(
                'search',
                "GET",
                {
                    "user_name": user_name,
                    "query": text
                }
            )
            if (current !== requestId){
                return
            }
            results.value = asStrings(data.results)
            message.value = results.value.length === 0 ? '一致する記憶はありません。' : ''
        }
        status.value = 'thinking'
    } catch (error) {
        if (current !== requestId){
            return
        }
        console.error("リクエスト要求・実行に失敗しました:", error)
        message.value = "記憶の操作に失敗しました。"
        results.value = []
        status.value = 'error'
    } finally {
        if (current === requestId){
            status.value = 'idle'
        }
    }
}
// ルートからデータを読み込む
const loadFromRoute = async(): Promise<void> => {
    const text = queryText(route.query.prompt)
    const mode = modeFromQuery(route.query.mode)
    draft.value = text
    exactMatch.value = mode === "memory_read"

    if(text === ''){
        requestId += 1
        results.value = []
        message.value = ''
        status_mode.value = "memory_get"
        status.value = 'idle'
        pendingDelete.value = null
        return
    }
    await runRequest(mode, text)
}
// ルートの変更を監視してデータを読み込む
watch(() => [route.query.mode, route.query.prompt], () => {
    void loadFromRoute()
}, { immediate: true})

const openMemory = async(mode: MemoryMode, text: string): Promise<void> => {
    const same = route.query.mode === mode && route.query.prompt === text
    if (!same){
        await router.push({
            name: 'output',
            query: {
                mode,
                prompt: text
            }
        })
        return
    }
    await runRequest(mode, text)
}

const submitSearch = (): void => {
    const text = draft.value.trim()
    if (text === ''){
        return
    }
    const mode: MemoryMode = exactMatch.value ? "memory_read" : "memory_get"
    void openMemory(mode, text)
}

const submitWrite = (): void => {
    const text = draft.value.trim()
    if (text === ''){
        return
    }
    void openMemory("memory_post", text)
}
const askDelete = (memory: string): void => {
    pendingDelete.value = memory
}
const cancelDelete = (): void => {
    pendingDelete.value = null
}
const confirmDelete = async(): Promise<void> => {
    const target = pendingDelete.value
    if (target === null){
        return
    }
    const current = ++requestId
    status.value = 'listening'
    message.value = '削除しています...'
    try {
        const data = await requestMemory(
            "delete",
            "DELETE",
            {
                "user_name": user_name,
                "text": target
            }
        )
        if (current !== requestId){
            return
        }
        message.value = typeof data.message === 'string' ? data.message : "記憶の削除に失敗しました。"
        const nextResults = asStrings(data.results)
        if (data.deleted === true) {
            results.value = results.value.filter((item) => item !== target)
        } else if(nextResults.length > 0) {
            results.value = nextResults
        }
        status.value = 'thinking'
        pendingDelete.value = null
    } catch (error) {
        if(current !== requestId){
            return
        }
        console.error('Error deleting memory:', error)
        message.value = '記憶の操作に失敗しました。'
        status.value = 'error'
    }finally{
        if (current === requestId){
            status.value = 'idle'
        }
        pendingDelete.value = null
        draft.value = ''
        exactMatch.value = false
        status_mode.value = "memory_get"
        requestId += 1
        void loadFromRoute()
        return
    }
}

</script>

<template>
  <div class="workspace">
    <header class="workspace-header">
      <RouterLink class="back-link" :to="{ name: 'index' }">← ホームへ戻る</RouterLink>
      <div class="face-center">
        <Expressive
         :face-size="100"
         :bot-status="botStatus"
         @bot-status-change="emit('botStatusChange', $event)"
        />
        <h1>記憶を見る</h1>
      </div>
    </header>

    <section class="finder">
      <form class="search-row" @submit.prevent="submitSearch">
        <label class="search-field">
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" />
          </svg>
          <input
            v-model="draft"
            type="text"
            placeholder="例：好きな食べ物"
            aria-label="探す記憶"
            @keydown.enter.prevent="submitSearch"
          />
        </label>
        <button type="button" class="remember-button" @click="submitWrite">覚えてもらう</button>
      </form>
      <label class="exact-match">
        <input v-model="exactMatch" type="checkbox" />
        <span>フレーズ完全一致で検索</span>
      </label>
    </section>

    <section class="memory-list">
      <div class="list-head">
        <h2>{{ heading }}</h2>
        <span v-if="status === 'idle'">{{ results.length }}件</span>
      </div>
      <p v-if="results.length === 0 && status === 'idle' && message === ''" class="empty-copy">
        探す言葉を入力してください。
      </p>
      <article
        v-for="(result, index) in results"
        :key="`${result}-${index}`"
        class="memory-card"
        :class="{ 'is-confirming': pendingDelete === result }"
      >
        <p :class="{ 'is-struck': pendingDelete === result }">{{ result }}</p>
        <button v-if="pendingDelete !== result" type="button" class="delete-button" @click="askDelete(result)">
          削除
        </button>
        <div v-else class="confirm-row">
          <span>この記憶を削除しますか？</span>
          <div class="confirm-actions">
            <button type="button" class="cancel-button" @click="cancelDelete">キャンセル</button>
            <button type="button" class="confirm-button" @click="confirmDelete">削除する</button>
          </div>
        </div>
      </article>
    </section>
  </div>
</template>

<style scoped>
.workspace {
  display: flex;
  flex-direction: column;
  gap: 16px;
  box-sizing: border-box;
  width: min(100%, 800px);
  height: 100%;
  min-height: 0;
  padding: 24px;
  overflow-y: auto;
}

.workspace-header {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.back-link {
  color: var(--text);
  font-size: 14px;
  text-decoration: none;
}

.back-link:hover {
  text-decoration: underline;
}

.face-center {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
}

.face-center h1 {
  margin: 0;
  font-size: 16px;
  white-space: nowrap;
  font-weight: 500;
  letter-spacing: -0.24px;
  line-height: 118%;
  color: var(--text-h);
}

.finder {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.search-row {
  display: flex;
  align-items: center;
  gap: 8px;
}

.search-field {
  display: flex;
  flex: 1;
  align-items: center;
  gap: 8px;
  min-width: 0;
  height: 44px;
  padding: 0 12px;
  border: 1px solid var(--control-border);
  border-radius: 999px;
  background: var(--control);
  color: var(--text);
}

.search-field input {
  flex: 1;
  min-width: 0;
  border: 0;
  background: transparent;
  color: var(--text-h);
  font: inherit;
  font-size: 16px;
}

.search-field input:focus {
  outline: none;
}

.remember-button{
    height: 44px;
  padding: 0 12px;
  border-radius: 999px;
  font: inherit;
  font-size: 13px;
  cursor: pointer;    
}

.delete-button,
.cancel-button,
.confirm-button {
  height: 36px;
  padding: 0 12px;
  border-radius: 999px;
  font: inherit;
  font-size: 13px;
  cursor: pointer;
}

.delete-button,
.cancel-button {
  border: 1px solid var(--control-border);
  background: var(--bg);
  color: var(--text-h);
}

.remember-button,
.confirm-button {
  border: 0;
  background: var(--text-h);
  color: var(--bg);
}

.remember-button {
  white-space: nowrap;
}

.exact-match {
  display: flex;
  align-items: center;
  gap: 8px;
  color: var(--text);
  font-size: 14px;
  cursor: pointer;
}

.exact-match input {
  width: 16px;
  height: 16px;
  accent-color: var(--text-h);
}

.memory-list {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.list-head {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 12px;
  padding-bottom: 4px;
}

.list-head h2,
.list-head span,
.empty-copy {
  margin: 0;
  color: var(--text);
  font-size: 14px;
  font-weight: 400;
  letter-spacing: 0;
  line-height: 145%;
}

.empty-copy {
  font-size: 16px;
}

.memory-card {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 4px 0;
  border: 0;
  background: transparent;
}

.memory-card p {
  color: var(--text-h);
  font-size: 16px;
  line-height: 145%;
}

.memory-card.is-confirming {
  flex-direction: column;
  align-items: stretch;
  gap: 8px;
  padding: 4px 0;
  border: 0;
  background: transparent;
}

.is-struck {
  color: var(--text);
  text-decoration: line-through;
}

.confirm-row {
  display: flex;
  align-items: center;
  gap: 8px;
}

.confirm-row > span {
  flex: 1;
  color: var(--text-h);
  font-size: 14px;
  font-weight: 500;
}

.confirm-actions {
  display: flex;
  gap: 8px;
}

.delete-button,
.cancel-button,
.confirm-button {
  font-size: 12px;
}

button:focus-visible,
.back-link:focus-visible,
.search-field:focus-within {
  outline: 2px solid var(--text-h);
  outline-offset: 2px;
}

@media (max-width: 720px) {
  .search-row,
  .memory-card.is-confirming,
  .confirm-row {
    flex-direction: column;
    align-items: stretch;
  }

  .remember-button,
  .confirm-actions button {
    width: 100%;
  }
}
</style>
