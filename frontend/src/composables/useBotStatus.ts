import type { BotStatus, TransitionEvents } from '../expressive/types';
import { TRANSITIONS } from './transition';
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

// const setBotStatus = (newStatus: BotStatus): void => {
//     clearReturnTimer()
//     status.value = newStatus
//     if(newStatus === "speaking" || newStatus === "error"){
//         returntimeId = setTimeout(() => {
//             returntimeId = null
//             status.value = "idle"
//         }, RETURN_TIME)
//     }
// }
const resetBotStatus = (): void => {
    clearReturnTimer()
    status.value = "idle"
}

const scheduleReturn = (event: TransitionEvents): void => {
    returntimeId = setTimeout(() => {
        returntimeId = null
        dispatch(event)
    }, RETURN_TIME)
}

const dispatch = (event: TransitionEvents):void => {
    // 遷移表から次の状態を取得
    const next_status = TRANSITIONS[status.value][event]

    console.log(`${status.value} => ${event} => ${next_status}`)
    // 次の状態が未定義の場合はエラーを出力
    if(next_status === undefined){
        console.warn(`無定義のイベント検出: ${status.value} => ${event}`)
        return
    }

    // タイマーをクリア
    clearReturnTimer()
    // 状態を更新
    status.value = next_status
    // 次の状態がspeakingの場合はOUTPUT_DONEをスケジュール
    if(next_status === "speaking"){
        scheduleReturn("OUTPUT_DONE")
    // 次の状態がerrorの場合はERROR_SHOWNをスケジュール
    }else if (next_status === "error"){
        scheduleReturn("ERROR_SHOWN")
    }

}

export function useBotStatus(){
    return {
        status: readonly(status),
        // setBotStatus,
        resetBotStatus,
        dispatch
    }
}