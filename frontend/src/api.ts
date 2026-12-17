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

