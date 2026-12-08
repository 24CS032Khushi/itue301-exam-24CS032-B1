import axios from 'axios'

export const api = axios.create({ baseURL: import.meta.env.VITE_API_URL, timeout: 12000 })

export function bearer(token) {
  return { headers: { Authorization: 'Bearer ' + token } }
}

export function apiMessage(error, fallback) {
  return error.response?.data?.errors?.[0] || error.response?.data?.message || fallback
}
