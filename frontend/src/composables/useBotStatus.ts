import type { BotStatus } from '../expressive/types';
import { ref, readonly } from 'vue';

const status = ref<BotStatus>("idle")

const setBotStatus = (newStatus: BotStatus): void => {
    status.value = newStatus
}
const resetBotStatus = (): void => {
    status.value = "idle"
}

export function useBotStatus(){
    return {
        status: readonly(status),
        setBotStatus,
        resetBotStatus
    }
}