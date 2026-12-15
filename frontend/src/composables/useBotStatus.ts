import type { BotStatus } from '../expressive/types';
// import { TRANSITIONS } from './transition';
import { ref, readonly } from 'vue';

const RETURN_TIME = 3000
const status = ref<BotStatus>("idle")
let returntimeId: ReturnType<typeof setTimeout> | null = null


const clearReturnTimer = (): void => {
    if (returntimeId !== null){
        clearTimeout(returntimeId)
        returntimeId = null
    }
}

const setBotStatus = (newStatus: BotStatus): void => {
    clearReturnTimer()
    status.value = newStatus
    if(newStatus === "speaking" || newStatus === "error"){
        returntimeId = setTimeout(() => {
            returntimeId = null
            status.value = "idle"
        }, RETURN_TIME)
    }
}
const resetBotStatus = (): void => {
    clearReturnTimer()
    status.value = "idle"
}

// const dispatch = (): void => {
    
// }

export function useBotStatus(){
    return {
        status: readonly(status),
        setBotStatus,
        resetBotStatus
    }
}