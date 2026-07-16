import api from '../lib/axios'

export const login = (email, password) =>
  api.post('/auth/login', { user: { email, password } }).then((r) => r.data)

export const logout = () => api.delete('/auth/logout').then((r) => r.data)

export const fetchMe = () => api.get('/api/me').then((r) => r.data)
