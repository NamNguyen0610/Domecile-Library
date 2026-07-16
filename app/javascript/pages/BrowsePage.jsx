import React, { useState } from 'react'
import toast from 'react-hot-toast'
import {
  Copy, Download, FileText, ChevronLeft, ChevronRight, Loader2, Eye,
} from 'lucide-react'
import AppHeader from '../components/AppHeader'
import FilePreviewModal from '../components/FilePreviewModal'
import { useLibrary, useCopyFile } from '../hooks/useLibrary'
import { downloadUrl } from '../api/files'
import { formatBytes, formatDate } from '../lib/format'

function CopyButton({ file }) {
  const copy = useCopyFile()
  const handleCopy = () => {
    copy.mutate(file.id, {
      onSuccess: () => toast.success(`Copied "${file.name}" to your library`),
      onError: (err) => toast.error(err.response?.data?.error || 'Copy failed'),
    })
  }
  return (
    <button
      onClick={handleCopy}
      disabled={copy.isPending}
      className="flex items-center gap-1.5 rounded-md border border-indigo-300 px-2.5 py-1 text-xs font-medium text-indigo-700 transition hover:bg-indigo-50 disabled:opacity-50"
    >
      {copy.isPending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Copy className="h-3.5 w-3.5" />}
      Copy
    </button>
  )
}

export default function BrowsePage() {
  const [page, setPage] = useState(1)
  const [previewId, setPreviewId] = useState(null)
  const { data, isLoading } = useLibrary(page)

  const files = data?.files ?? []
  const pagination = data?.pagination

  return (
    <div className="min-h-screen bg-slate-50">
      <AppHeader />

      <main className="mx-auto max-w-5xl space-y-6 px-6 py-8">
        <section>
          <h1 className="text-2xl font-bold text-slate-800">Browse</h1>
          <p className="mt-1 text-sm text-slate-500">
            Public files shared by everyone. Copy any file into your own library.
          </p>
        </section>

        {isLoading ? (
          <p className="py-8 text-center text-sm text-slate-400">Loading…</p>
        ) : files.length === 0 ? (
          <p className="py-8 text-center text-sm text-slate-400">No shared files yet.</p>
        ) : (
          <>
            <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-left text-xs uppercase tracking-wide text-slate-500">
                    <th className="px-4 py-3 font-medium">Name</th>
                    <th className="px-4 py-3 font-medium">Owner</th>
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
                      <td className="px-4 py-3 text-slate-600">{file.owner}</td>
                      <td className="px-4 py-3 text-slate-600">{formatBytes(file.size)}</td>
                      <td className="px-4 py-3 text-slate-600">{formatDate(file.created_at)}</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-2">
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
                          <CopyButton file={file} />
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {pagination && pagination.pages > 1 && (
              <div className="flex items-center justify-center gap-3 text-sm text-slate-600">
                <button
                  disabled={page <= 1}
                  onClick={() => setPage((p) => p - 1)}
                  className="flex items-center gap-1 rounded-md border border-slate-300 px-2 py-1 disabled:opacity-40"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <span>Page {pagination.page} / {pagination.pages}</span>
                <button
                  disabled={page >= pagination.pages}
                  onClick={() => setPage((p) => p + 1)}
                  className="flex items-center gap-1 rounded-md border border-slate-300 px-2 py-1 disabled:opacity-40"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            )}
          </>
        )}

        <FilePreviewModal fileId={previewId} onClose={() => setPreviewId(null)} />
      </main>
    </div>
  )
}
