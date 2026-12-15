export type BotStatus =
     "idle" | "thinking" | "listening" | "speaking" | "error"

export type  TransitionEvents =
     "START_LISTENING" | "CONFIRM_INPUT" | "REPLY_READY" | "OUTPUT_DONE" | "FAILED" | "ERROR_SHOWN"
     | "NOT_FOCUSED" | "RETURN_TO_PAGE"