import React, { useState } from 'react'
import AppHeader from '../components/AppHeader'
import UploadPanel from '../components/UploadPanel'
import FileList from '../components/FileList'
import { useFiles } from '../hooks/useFiles'

export default function DashboardPage() {
  const [page, setPage] = useState(1)
  const { data, isLoading } = useFiles(page)

  const count = data?.pagination?.count

  return (
    <div className="min-h-screen bg-slate-50">
      <AppHeader />

      <main className="mx-auto max-w-5xl space-y-8 px-6 py-8">
        <section>
          <h1 className="text-2xl font-bold text-slate-800">My Library</h1>
          <p className="mt-1 text-sm text-slate-500">
            Upload, manage and download your files.
          </p>
        </section>

        <UploadPanel />

        <section>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
              Your files{typeof count === 'number' ? ` (${count})` : ''}
            </h2>
          </div>
          <FileList data={data} isLoading={isLoading} page={page} setPage={setPage} />
        </section>
      </main>
    </div>
  )
}
