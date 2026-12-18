const API_URL = "http://127.0.0.1:8000/api"

// 健康状態を取得するAPI
export async function getHealth(): Promise<{ status: string, message: string }> {
    try {
        const response = await fetch(`${API_URL}/health`, {
            method: "GET",
            headers: {
                "Content-Type": "application/json",
                "Accept": "application/json",
            }
        })
        if (!response.ok){
            throw new Error(`HTTPエラー: ${response.status} ${response.statusText}`)
        }
        const data = await response.json()
        if (
            typeof data !== "object" ||
            data === null ||
            !("status" in data) ||
            !("message" in data) ||
            typeof data.status !== "string" ||
            typeof data.message !== "string"
        ){
            throw new Error("無効なJSONレスポンス")
        }
        return data as { status: string, message: string }
    } catch (error) {
        console.error("Health check failed:", error)
        throw error
    }
}

// 記憶を検索するAPI
export async function searchMemory(
    userName: string,
    query: string
): Promise<{ keywords: string[], results: string[] }> {
    try{
        const params = new URLSearchParams({
            user_name: userName,
            query
        })
        const response = await fetch(`${API_URL}/memory/search?${params.toString()}`, {
            method: "GET",
            headers: {
                "Content-Type": "application/json",
                "Accept": "application/json",
            }
        })
        if(!response.ok){
            throw new Error(`HTTPエラー: ${response.status} ${response.statusText}`)
        }
        const data = await response.json()
        if (
            typeof data !== "object" ||
            data === null ||
            !("keywords" in data) ||
            !("results" in data) ||
            !Array.isArray(data.keywords) ||
            !Array.isArray(data.results) ||
            data.keywords.some((keyword: unknown) => typeof keyword !== "string") ||
            data.results.some((result: unknown) => typeof result !== "string")
        ) {
            throw new Error("無効なJSONレスポンス")
        }
        return data as { keywords: string[], results: string[] }
    }catch(error) {
        console.error("Memory search failed:", error)
        throw error
    }
}

// 記憶を取得するAPI
export async function readMemory(
    userName: string,
    text: string
): Promise<{ results: string[] }>{
    try {
        const params = new URLSearchParams({
            user_name: userName,
            text
        })
        const response = await fetch(`${API_URL}/memory/read?${params.toString()}`, {
            method: "GET",
            headers: {
                "Content-Type": "application/json",
                "Accept": "application/json",
            }
        })
        if(!response.ok) {
            throw new Error(`HTTPエラー: ${response.status} ${response.statusText}`)
        }
        const data = await response.json()
        if (
            typeof data !== "object" ||
            data === null ||
            !("results" in data) ||
            !Array.isArray(data.results) ||
            data.results.some((item: unknown) => typeof item !== "string")
        ){
            throw new Error("無効なJSONレスポンス")
        }
        return data as { results: string[] }
    } catch (error) {
        console.error("Memory read failed:", error)
        throw error
    }
}

// 記憶を追加するAPI
export async function writeMemory(
    userName: string,
    text: string
): Promise<{ saved: boolean, message: string, memory?: string }>{
    try {
        const params = new URLSearchParams({
            user_name: userName,
            text
        })
        const response = await fetch(`${API_URL}/memory/write?${params.toString()}`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Accept": "application/json",
            }
        })
        if (!response.ok) {
            throw new Error(`HTTPエラー: ${response.status} ${response.statusText}`)
        }

        const data = await response.json()
        if (
            typeof data !== "object" ||
            data === null ||
            !("saved" in data) ||
            typeof data.saved !== "boolean" ||
            !("message" in data) ||
            typeof data.message !== "string" ||
            (
                "memory" in data &&
                typeof data.memory !== "string"
            )
        ){
            throw new Error("無効なJSONレスポンス")
        }

        return data as {
            saved: boolean,
            message: string,
            memory?: string
        }
    } catch (error) {
        console.error("Memory write failed:", error)
        throw error
    }
}

// 記憶を削除するAPI
export async function deleteMemory(
    userName: string,
    text: string
): Promise<{ deleted: boolean, message: string, results: string[] }>{
    try {
        const params = new URLSearchParams({
            user_name: userName,
            text
        })
        const response = await fetch(`${API_URL}/memory/delete?${params.toString()}`, {
            method: "DELETE",
            headers: {
                "Content-Type": "application/json",
                "Accept": "application/json",
            }
        })
        if (!response.ok) {
            throw new Error(`HTTPエラー: ${response.status} ${response.statusText}`)
        }
        const data = await response.json()
        if (
            typeof data !== "object" ||
            data === null ||
            !("deleted" in data) ||
            typeof data.deleted !== "boolean" ||
            !("message" in data) ||
            typeof data.message !== "string" ||
            !("results" in data) ||
            !Array.isArray(data.results) ||
            data.results.some((item: unknown) => typeof item !== "string")
        ){
            throw new Error("無効なJSONレスポンス")
        }
        return data as {
            deleted: boolean,
            message: string,
            results: string[]
        }
    } catch (error) {
        console.error("Memory delete failed:", error)
        throw error
    }
}

// Replyを取得するAPI

export async function postReply(
    userName: string,
    text: string
): Promise<{ reply: string }>{
    try {
        const response = await fetch(`${API_URL}/reply`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                user_name:userName,
                text
            })
        })
        if (!response.ok) {
            throw new Error(`HTTPエラー: ${response.status}, ${response.statusText}`)
        }
        const data = await response.json()
        if (
            typeof data !== "object" ||
            data === null ||
            !("reply" in data) ||
            typeof data.reply !== "string"
        ){
            throw new Error("無効なJSONレスポンス")
        }
        return data as { reply: string }
    } catch (error) {
        console.error("Reply failed:", error)
        throw error
    }
}