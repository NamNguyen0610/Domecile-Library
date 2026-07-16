import React, { useEffect, useState } from 'react'
import { X, Lock, Globe, Eye, ChevronUp } from 'lucide-react'
import { clientPreviewKind } from '../lib/uploadConstraints'
import { formatBytes } from '../lib/format'

function StagedPreview({ file }) {
  const kind = clientPreviewKind(file.name)
  const [text, setText] = useState(null)
  const [url, setUrl] = useState(null)

  useEffect(() => {
    if (kind === 'text') {
      const reader = new FileReader()
      reader.onload = () => setText(String(reader.result))
      reader.readAsText(file.slice(0, 200 * 1024))
    } else if (kind === 'pdf') {
      const objectUrl = URL.createObjectURL(file)
      setUrl(objectUrl)
      return () => URL.revokeObjectURL(objectUrl)
    }
    return undefined
  }, [file, kind])

  if (kind === 'text') {
    return (
      <pre className="max-h-56 overflow-auto whitespace-pre-wrap break-words rounded-lg bg-slate-50 p-3 text-xs text-slate-700">
        {text ?? 'Loading preview…'}
      </pre>
    )
  }
  if (kind === 'pdf') {
    return url ? (
      <iframe title={file.name} src={url} className="h-56 w-full rounded-lg border border-slate-200" />
    ) : null
  }
  return (
    <p className="rounded-lg bg-slate-50 p-3 text-xs text-slate-500">
      No preview for this file type.
    </p>
  )
}

export default function StagedFileRow({ item, onChange, onRemove, disabled }) {
  const [open, setOpen] = useState(false)

  return (
    <div className="p-3">
      <div className="flex flex-wrap items-center gap-2">
        <input
          type="text"
          value={item.name}
          onChange={(e) => onChange(item.id, { name: e.target.value })}
          disabled={disabled}
          placeholder="File name"
          className="min-w-0 flex-1 rounded-lg border border-slate-300 px-3 py-1.5 text-sm outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
        />

        <span className="hidden text-xs text-slate-400 sm:inline">{formatBytes(item.file.size)}</span>

        <button
          type="button"
          onClick={() => onChange(item.id, { isPrivate: !item.isPrivate })}
          disabled={disabled}
          className={`flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium transition disabled:opacity-50
            ${item.isPrivate
              ? 'border-amber-300 bg-amber-50 text-amber-700 hover:bg-amber-100'
              : 'border-emerald-300 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'}`}
        >
          {item.isPrivate ? <Lock className="h-3.5 w-3.5" /> : <Globe className="h-3.5 w-3.5" />}
          {item.isPrivate ? 'Private' : 'Public'}
        </button>

        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          className="rounded-md p-1.5 text-slate-500 transition hover:bg-slate-200 hover:text-slate-700"
          title={open ? 'Hide preview' : 'Preview'}
        >
          {open ? <ChevronUp className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
        </button>

        <button
          type="button"
          onClick={() => onRemove(item.id)}
          disabled={disabled}
          className="rounded-md p-1.5 text-slate-500 transition hover:bg-red-100 hover:text-red-600 disabled:opacity-50"
          title="Remove"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {open && (
        <div className="mt-3">
          <StagedPreview file={item.file} />
        </div>
      )}
    </div>
  )
}
