import React, { useState } from 'react'
import toast from 'react-hot-toast'
import {
  Download, Trash2, FileText, ChevronLeft, ChevronRight, Lock, Globe, Eye,
} from 'lucide-react'
import { useDeleteFile, useUpdateFile } from '../hooks/useFiles'
import { downloadUrl } from '../api/files'
import { formatBytes, formatDate } from '../lib/format'
import FilePreviewModal from './FilePreviewModal'

function VisibilityToggle({ file }) {
  const update = useUpdateFile()

  const toggle = () => {
    const next = !file.private
    update.mutate(
      { id: file.id, attrs: { private: next } },
      {
        onSuccess: () =>
          toast.success(next ? 'File is now private' : 'File is now public'),
        onError: () => toast.error('Could not change visibility'),
      },
    )
  }

  return (
    <button
      onClick={toggle}
      disabled={update.isPending}
      title={file.private ? 'Private — only you can see it. Click to make public.' : 'Public — everyone can see it. Click to make private.'}
      className={`flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium transition disabled:opacity-50
        ${file.private
          ? 'border-amber-300 bg-amber-50 text-amber-700 hover:bg-amber-100'
          : 'border-emerald-300 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'}`}
    >
      {file.private ? <Lock className="h-3.5 w-3.5" /> : <Globe className="h-3.5 w-3.5" />}
      {file.private ? 'Private' : 'Public'}
    </button>
  )
}

export default function FileList({ data, isLoading, page, setPage }) {
  const del = useDeleteFile()
  const [previewId, setPreviewId] = useState(null)

  const handleDelete = (file) => {
    if (!window.confirm(`Delete "${file.name}"?`)) return
    del.mutate(file.id, {
      onSuccess: () => toast.success('Deleted'),
      onError: () => toast.error('Delete failed'),
    })
  }

  if (isLoading) {
    return <p className="py-8 text-center text-sm text-slate-400">Loading…</p>
  }

  const files = data?.files ?? []
  const pagination = data?.pagination

  if (files.length === 0) {
    return <p className="py-8 text-center text-sm text-slate-400">No files yet.</p>
  }

  return (
    <div>
      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-slate-200 text-left text-xs uppercase tracking-wide text-slate-500">
              <th className="px-4 py-3 font-medium">Name</th>
              <th className="px-4 py-3 font-medium">Visibility</th>
              <th className="px-4 py-3 font-medium">Size</th>
              <th className="px-4 py-3 font-medium">Uploaded</th>
              <th className="px-4 py-3 text-right font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {files.map((file) => (
              <tr key={file.id} className="border-b border-slate-100 last:border-0 hover:bg-slate-50">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2 text-slate-800">
                    <FileText className="h-4 w-4 shrink-0 text-slate-400" />
                    <span className="truncate">{file.name}</span>
                  </div>
                </td>
                <td className="px-4 py-3">
                  <VisibilityToggle file={file} />
                </td>
                <td className="px-4 py-3 text-slate-600">{formatBytes(file.size)}</td>
                <td className="px-4 py-3 text-slate-600">{formatDate(file.created_at)}</td>
                <td className="px-4 py-3">
                  <div className="flex items-center justify-end gap-1">
                    <button
                      onClick={() => setPreviewId(file.id)}
                      className="rounded-md p-1.5 text-slate-500 transition hover:bg-slate-200 hover:text-slate-700"
                      title="View details"
                    >
                      <Eye className="h-4 w-4" />
                    </button>
                    <a
                      href={downloadUrl(file.id)}
                      className="rounded-md p-1.5 text-slate-500 transition hover:bg-slate-200 hover:text-slate-700"
                      title="Download"
                    >
                      <Download className="h-4 w-4" />
                    </a>
                    <button
                      onClick={() => handleDelete(file)}
                      className="rounded-md p-1.5 text-slate-500 transition hover:bg-red-100 hover:text-red-600"
                      title="Delete"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {pagination && pagination.pages > 1 && (
        <div className="mt-4 flex items-center justify-center gap-3 text-sm text-slate-600">
          <button
            disabled={page <= 1}
            onClick={() => setPage((p) => p - 1)}
            className="flex items-center gap-1 rounded-md border border-slate-300 px-2 py-1 disabled:opacity-40"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <span>
            Page {pagination.page} / {pagination.pages}
          </span>
          <button
            disabled={page >= pagination.pages}
            onClick={() => setPage((p) => p + 1)}
            className="flex items-center gap-1 rounded-md border border-slate-300 px-2 py-1 disabled:opacity-40"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      )}

      <FilePreviewModal fileId={previewId} onClose={() => setPreviewId(null)} />
    </div>
  )
}
