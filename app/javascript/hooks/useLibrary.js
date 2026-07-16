import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import * as filesApi from '../api/files'

export function useLibrary(page) {
  return useQuery({
    queryKey: ['library', page],
    queryFn: () => filesApi.listLibrary(page),
    placeholderData: (prev) => prev,
  })
}

export function useCopyFile() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: filesApi.copyFile,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['files'] }),
  })
}
