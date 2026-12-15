import type { BotStatus, TransitionEvents } from "../expressive/types";

export const TRANSITIONS: Record<BotStatus, Partial<Record<TransitionEvents, BotStatus>>> = {
    "idle": {
        "START_LISTENING": "listening",
        "CONFIRM_INPUT": "thinking",
        "FAILED": "error",
    },
    "listening": {
        "CONFIRM_INPUT": "thinking",
        "NOT_FOCUSED": "idle",
        "FAILED": "error"
    },
    "thinking": {
        "REPLY_READY": "speaking",
        "RETURN_TO_PAGE": "idle",
        "FAILED": "error",
        "CONFIRM_INPUT": "thinking"
    },
    "speaking": {
        "OUTPUT_DONE": "idle",
        "CONFIRM_INPUT": "thinking"
    },
    "error": {
        "ERROR_SHOWN": "idle",
        "CONFIRM_INPUT": "thinking"
    },
}
