import api from '../lib/axios'

export const listFiles = (page = 1) =>
  api.get('/api/files', { params: { page } }).then((r) => r.data)

export const uploadFiles = (items) => {
  const form = new FormData()
  items.forEach((it, i) => {
    form.append(`items[${i}][file]`, it.file)
    form.append(`items[${i}][name]`, it.name)
    form.append(`items[${i}][private]`, it.isPrivate ? 'true' : 'false')
  })
  return api.post('/api/files', form).then((r) => r.data)
}

export const getFile = (id) => api.get(`/api/files/${id}`).then((r) => r.data)

export const getTextPreview = (id) =>
  api.get(`/api/files/${id}/preview`).then((r) => r.data)

export const previewUrl = (id) => `/api/files/${id}/preview`

export const updateFile = (id, attrs) =>
  api.patch(`/api/files/${id}`, { file_item: attrs }).then((r) => r.data)

export const deleteFile = (id) => api.delete(`/api/files/${id}`).then((r) => r.data)

export const copyFile = (id) => api.post(`/api/files/${id}/copy`).then((r) => r.data)

export const listLibrary = (page = 1) =>
  api.get('/api/library', { params: { page } }).then((r) => r.data)

export const downloadUrl = (id) => `/api/files/${id}/download`
