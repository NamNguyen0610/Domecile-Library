import React, { useCallback, useState } from 'react'
import { useDropzone } from 'react-dropzone'
import toast from 'react-hot-toast'
import { UploadCloud, Loader2 } from 'lucide-react'
import { useUploadFiles } from '../hooks/useFiles'
import StagedFileRow from './StagedFileRow'
import { ACCEPT, MAX_FILE_SIZE, MAX_FILES_PER_BATCH, rejectionMessage } from '../lib/uploadConstraints'

let uid = 0

export default function UploadPanel() {
  const [staged, setStaged] = useState([])
  const upload = useUploadFiles()

  const onDrop = useCallback((accepted, rejections) => {
    rejections.forEach((rej) => {
      const reasons = [...new Set(rej.errors.map(rejectionMessage))].join(', ')
      toast.error(`"${rej.file.name}": ${reasons}`)
    })

    setStaged((prev) => {
      const room = MAX_FILES_PER_BATCH - prev.length
      if (room <= 0) {
        toast.error(`You can stage at most ${MAX_FILES_PER_BATCH} files`)
        return prev
      }
      if (accepted.length > room) {
        toast.error(`Only ${MAX_FILES_PER_BATCH} files per upload — extra files were skipped`)
      }
      const additions = accepted.slice(0, room).map((file) => ({
        id: (uid += 1),
        file,
        name: file.name,
        isPrivate: false,
      }))
      return [...prev, ...additions]
    })
  }, [])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: ACCEPT,
    maxSize: MAX_FILE_SIZE,
    disabled: upload.isPending || staged.length >= MAX_FILES_PER_BATCH,
  })

  const updateItem = (id, patch) =>
    setStaged((prev) => prev.map((it) => (it.id === id ? { ...it, ...patch } : it)))
  const removeItem = (id) => setStaged((prev) => prev.filter((it) => it.id !== id))
  const clearAll = () => setStaged([])

  const submit = () => {
    if (staged.some((it) => !it.name.trim())) {
      toast.error('Every file needs a name')
      return
    }
    upload.mutate(staged, {
      onSuccess: (files) => {
        toast.success(`Uploaded ${files.length} file(s)`)
        clearAll()
      },
      onError: (err) => {
        const data = err.response?.data
        if (data?.errors) {
          data.errors.forEach((e) => toast.error(`${e.file}: ${e.messages.join(', ')}`))
        } else {
          toast.error(data?.error || 'Upload failed')
        }
      },
    })
  }

  const full = staged.length >= MAX_FILES_PER_BATCH

  return (
    <div className="space-y-4">
      <div
        {...getRootProps()}
        className={`flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed px-6 py-8 text-center transition
          ${isDragActive ? 'border-indigo-500 bg-indigo-50' : 'border-slate-300 bg-white hover:border-indigo-400'}
          ${full || upload.isPending ? 'cursor-not-allowed opacity-60' : ''}`}
      >
        <input {...getInputProps()} />
        <UploadCloud className="h-7 w-7 text-indigo-500" />
        <p className="text-sm font-medium text-slate-700">
          {full ? `Reached ${MAX_FILES_PER_BATCH} files` : isDragActive ? 'Drop the files here…' : 'Drag & drop or click to select files'}
        </p>
        <p className="text-xs text-slate-400">
          Up to {MAX_FILES_PER_BATCH} files, 15MB each · csv, pdf, xlsx, docx, md, txt, html…
        </p>
      </div>

      {staged.length > 0 && (
        <div className="rounded-xl border border-slate-200 bg-white">
          <div className="border-b border-slate-100 px-4 py-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
            Ready to upload ({staged.length})
          </div>
          <div className="divide-y divide-slate-100">
            {staged.map((item) => (
              <StagedFileRow
                key={item.id}
                item={item}
                onChange={updateItem}
                onRemove={removeItem}
                disabled={upload.isPending}
              />
            ))}
          </div>
          <div className="flex items-center justify-end gap-2 border-t border-slate-100 p-3">
            <button
              type="button"
              onClick={clearAll}
              disabled={upload.isPending}
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm text-slate-700 transition hover:bg-slate-100 disabled:opacity-50"
            >
              Clear
            </button>
            <button
              type="button"
              onClick={submit}
              disabled={upload.isPending}
              className="flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-60"
            >
              {upload.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
              Upload {staged.length} file{staged.length > 1 ? 's' : ''}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
