import { isAxiosError } from "axios"

export function getApiErrorMessage(error: unknown, fallback = "Something went wrong") {
    if (isAxiosError(error)) {
        const message = error.response?.data?.message
        if (Array.isArray(message)) return message.join(", ")
        if (typeof message === "string" && message.length > 0) return message
        if (error.message) return error.message
    }
    if (error instanceof Error && error.message) return error.message
    return fallback
}
