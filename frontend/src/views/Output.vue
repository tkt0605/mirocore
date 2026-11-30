<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { useRoute } from 'vue-router';
import Expressive from '../components/Mirocore/Expressive.vue';
import PromptBar from '../components/Mirocore/PromptBar.vue';
import ModeSlecter from '../components/Mirocore/ModeSlecter.vue';


const route = useRoute();
const results = ref<string[]>([])

const mode = route.query.mode
const prompt = route.query.prompt

const user = "takato"
const message = ref<string>("")

onMounted(async () => {
    if (typeof prompt !== "string"){
        return;
    }
    try {
        // if(mode === "memory_get"){
        //     await searchMemory(user, prompt)
        // }else if (mode === "memory_read"){
        //     await readMemory(user, prompt)
        // }else if (mode === "memory_write"){
        //     await writeMemory(user, prompt)
        // }else if (mode === "memory_delete"){
        //     await deleteMemory(user, prompt)
        // }
        if (mode==="memory_get"){
            await searchMemory(user, prompt)
        }else if (mode==="memory_post"){
            await writeMemory(user, prompt)
        }
    } catch (error) {
        console.error("Error fetching memory search results:", error)
        message.value = "エラーが発生しました。"
        return;
    }
})

const searchMemory = async(user: string, prompt: string): Promise<void> => {
    try{
        const params = new URLSearchParams({
            user_name: user,
            query: prompt,
        })
        const response = await fetch(
            `http://localhost:8000/api/memory/search?${params.toString()}`,
            {
                method: "GET",
                headers: {
                    "Content-Type": "application/json",
                }
            }
        )
        const data = await response.json()
        if (!response.ok) {
            throw new Error(data.detail || "Failed to fetch memory search results")
        }
        results.value = data.results
    }catch(error){
        console.error("Error fetching memory search results:", error)
    }
}

const readMemory = async(user: string, prompt: string): Promise<void> => {
    try {
        const params = new URLSearchParams({
            user_name: user,
            text: prompt
        })
        const response = await fetch(
            `http://localhost:8000/api/memory/read?${params.toString()}`,
            {
                method: "GET",
                headers: {
                    "Content-Type": "application/json",
                }
            }
        )
        const data = await response.json()
        if (!response.ok){
            throw new Error(data.detail || "Failed to read memory")
        }
        results.value = data.results
    } catch (error) {
        console.error("Error reading memory:", error)
        message.value = "エラーが発生しました。"
        return;
    }
}
const writeMemory = async(user: string, prompt: string): Promise<void> => {
    try {
        const params = new URLSearchParams({
            user_name: user,
            text:  prompt
        })
        const response = await fetch(
            `http://localhost:8000/api/memory/write?${params.toString()}`,
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    user_name: user,
                    text: prompt
                })
            }
        )
        const data = await response.json()
        if (!response.ok){
            throw new Error(data.detail || "Failed to write memory")
        }
        message.value = data.message
        results.value = data.saved && typeof data.memory === "string" ? [data.memory] : []
    }catch (error) {
        console.error("Error writing memory:", error)
        message.value = "エラーが発生しました。"
        return;
    }
}

const deleteMemory = async(user: string, prompt: string): Promise<void> => {
    try {
        const params = new URLSearchParams({
            user_name: user,
            text: prompt
        })
        const response = await fetch(
            `http://localhost:8000/api/memory/delete?${params.toString()}`,
            {
                method: "delete",
                headers: {
                    "Content-Type": "application/json",
                }
            }
        )
        const data = await response.json()
        if (!response.ok){
            throw new Error(data.detail || "Failed to delete memory")
        }
        message.value = data.message
        results.value = data.deleted
    } catch (error) {
        console.error("Error deleting memory:", error)
        message.value = "エラーが発生しました。"
        return;
    }
}

</script>

<template>
  <div class="workspace">
    <header class="workspace-header">
      <RouterLink class="back-link" :to="{ name: 'index' }">← ホームへ戻る</RouterLink>
      <div class="face-center">
        <Expressive :face-size="100" />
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
        <span v-if="status === 'ready'">{{ results.length }}件</span>
      </div>
      <p v-if="results.length === 0 && status === 'idle'" class="empty-copy">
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
