import type { BotStatus } from '../expressive/types';
import { ref, onMounted, onUnmounted, readonly } from 'vue';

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



export function useMouse(){
    const x = ref(0)
    const y = ref(0)

    function update(event: MouseEvent){
        x.value = event.pageX
        y.value = event.pageY
    }

    onMounted(() => {
        window.addEventListener('mousemove', update)
    })

    onUnmounted(() => {
        window.removeEventListener('mousemove', update)
    })


    return{
        x, y
    }
}