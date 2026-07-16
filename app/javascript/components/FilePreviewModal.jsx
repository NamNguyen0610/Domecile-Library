import React from 'react'
import { useQuery } from '@tanstack/react-query'
import { X, Download, Lock, Globe, FileText } from 'lucide-react'
import { getFile, getTextPreview, previewUrl, downloadUrl } from '../api/files'
import { formatBytes, formatDate } from '../lib/format'

function TextPreview({ id }) {
  const { data, isLoading, isError } = useQuery({
    queryKey: ['preview', id],
    queryFn: () => getTextPreview(id),
  })

  if (isLoading) return <p className="p-4 text-sm text-slate-400">Loading preview…</p>
  if (isError) return <p className="p-4 text-sm text-red-600">Could not load preview.</p>

  return (
    <div>
      {/* Rendered as plain text on purpose: never inject file content as HTML. */}
      <pre className="max-h-[45vh] overflow-auto whitespace-pre-wrap break-words rounded-lg bg-slate-50 p-4 text-xs text-slate-700">
        {data.content}
      </pre>
      {data.truncated && (
        <p className="mt-2 text-xs text-amber-600">
          Preview truncated — download the file to see everything.
        </p>
      )}
    </div>
  )
}

function Meta({ label, children }) {
  return (
    <div>
      <dt className="text-xs uppercase tracking-wide text-slate-400">{label}</dt>
      <dd className="mt-0.5 text-sm text-slate-700">{children}</dd>
    </div>
  )
}

export default function FilePreviewModal({ fileId, onClose }) {
  const { data: file, isLoading } = useQuery({
    queryKey: ['file', fileId],
    queryFn: () => getFile(fileId),
    enabled: Boolean(fileId),
  })

  if (!fileId) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4"
      onClick={onClose}
    >
      <div
        className="max-h-[85vh] w-full max-w-2xl overflow-auto rounded-2xl bg-white p-6 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-start justify-between gap-4">
          <div className="flex min-w-0 items-center gap-2">
            <FileText className="h-5 w-5 shrink-0 text-slate-400" />
            <h2 className="truncate text-lg font-semibold text-slate-800">
              {isLoading ? 'Loading…' : file?.name}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="rounded-md p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
            title="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {file && (
          <>
            <dl className="mb-5 grid grid-cols-2 gap-4 sm:grid-cols-4">
              <Meta label="Size">{formatBytes(file.size)}</Meta>
              <Meta label="Type">{file.content_type}</Meta>
              <Meta label="Uploaded">{formatDate(file.created_at)}</Meta>
              <Meta label="Owner">{file.owner}</Meta>
              <Meta label="Visibility">
                <span className="inline-flex items-center gap-1">
                  {file.private ? <Lock className="h-3.5 w-3.5 text-amber-600" /> : <Globe className="h-3.5 w-3.5 text-emerald-600" />}
                  {file.private ? 'Private' : 'Public'}
                </span>
              </Meta>
            </dl>

            {file.preview_kind === 'text' && <TextPreview id={file.id} />}

            {file.preview_kind === 'pdf' && (
              <iframe
                title={file.name}
                src={previewUrl(file.id)}
                className="h-[45vh] w-full rounded-lg border border-slate-200"
              />
            )}

            {file.preview_kind === 'none' && (
              <p className="rounded-lg bg-slate-50 p-4 text-sm text-slate-500">
                Preview is not available for this file type. Download it to view.
              </p>
            )}

            <div className="mt-5 flex justify-end">
              <a
                href={downloadUrl(file.id)}
                className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700"
              >
                <Download className="h-4 w-4" />
                Download
              </a>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
