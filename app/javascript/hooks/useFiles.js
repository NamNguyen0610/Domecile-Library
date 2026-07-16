import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import * as filesApi from '../api/files'

export function useFiles(page) {
  return useQuery({
    queryKey: ['files', page],
    queryFn: () => filesApi.listFiles(page),
    placeholderData: (prev) => prev,
  })
}

export function useUploadFiles() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: filesApi.uploadFiles,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['files'] }),
  })
}

export function useUpdateFile() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, attrs }) => filesApi.updateFile(id, attrs),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['files'] })
      qc.invalidateQueries({ queryKey: ['library'] })
    },
  })
}

export function useDeleteFile() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: filesApi.deleteFile,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['files'] }),
  })
}
