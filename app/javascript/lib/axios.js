import axios from 'axios'

const api = axios.create({
  baseURL: '/',
  headers: { Accept: 'application/json' },
  withCredentials: true,
})

function csrfFromMeta() {
  return document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || null
}

let csrfToken = csrfFromMeta()
const UNSAFE = ['post', 'put', 'patch', 'delete']

api.interceptors.request.use((config) => {
  if (csrfToken && UNSAFE.includes((config.method || '').toLowerCase())) {
    config.headers['X-CSRF-Token'] = csrfToken
  }
  return config
})

function captureToken(headers) {
  const t = headers?.['x-csrf-token']
  if (t) csrfToken = t
}

const AUTH_ENDPOINTS = ['/auth/login', '/api/me']

api.interceptors.response.use(
  (res) => {
    captureToken(res.headers)
    return res
  },
  (err) => {
    captureToken(err.response?.headers)
    const status = err.response?.status
    const url = err.config?.url || ''
    if (status === 401 && !AUTH_ENDPOINTS.some((e) => url.startsWith(e))) {
      window.dispatchEvent(new Event('auth:unauthorized'))
    }
    return Promise.reject(err)
  },
)

export default api
