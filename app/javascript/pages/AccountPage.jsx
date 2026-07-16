import React, { useState } from 'react'
import { useForm } from 'react-hook-form'
import { useMutation } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import { Loader2, KeyRound, TriangleAlert } from 'lucide-react'
import AppHeader from '../components/AppHeader'
import { useAuth } from '../auth/AuthContext'
import * as accountApi from '../api/account'

function ChangePasswordCard() {
  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors },
  } = useForm()

  const mutation = useMutation({
    mutationFn: accountApi.changePassword,
    onSuccess: () => {
      toast.success('Password changed')
      reset()
    },
    onError: (err) => {
      const messages = err.response?.data?.errors
      if (messages?.length) messages.forEach((m) => toast.error(m))
      else toast.error('Could not change password')
    },
  })

  const onSubmit = (values) => mutation.mutate(values)

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-6">
      <div className="mb-4 flex items-center gap-2">
        <KeyRound className="h-5 w-5 text-indigo-600" />
        <h2 className="font-semibold text-slate-800">Change password</h2>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="max-w-sm space-y-4" noValidate>
        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">Current password</label>
          <input
            type="password"
            autoComplete="current-password"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
            {...register('currentPassword', { required: 'Current password is required' })}
          />
          {errors.currentPassword && (
            <p className="mt-1 text-xs text-red-600">{errors.currentPassword.message}</p>
          )}
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">New password</label>
          <input
            type="password"
            autoComplete="new-password"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
            {...register('password', {
              required: 'New password is required',
              minLength: { value: 6, message: 'Must be at least 6 characters' },
            })}
          />
          {errors.password && <p className="mt-1 text-xs text-red-600">{errors.password.message}</p>}
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">Confirm new password</label>
          <input
            type="password"
            autoComplete="new-password"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
            {...register('passwordConfirmation', {
              required: 'Please confirm the new password',
              validate: (v) => v === watch('password') || 'Passwords do not match',
            })}
          />
          {errors.passwordConfirmation && (
            <p className="mt-1 text-xs text-red-600">{errors.passwordConfirmation.message}</p>
          )}
        </div>

        <button
          type="submit"
          disabled={mutation.isPending}
          className="flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-60"
        >
          {mutation.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
          Update password
        </button>
      </form>
    </section>
  )
}

function LeaveCard() {
  const { user } = useAuth()
  const [confirmText, setConfirmText] = useState('')

  const mutation = useMutation({
    mutationFn: accountApi.deleteAccount,
    onSuccess: () => {
      toast.success('Your account has been deleted')
      window.dispatchEvent(new Event('auth:unauthorized'))
    },
    onError: () => toast.error('Could not delete account'),
  })

  const canDelete = confirmText === user?.email

  return (
    <section className="rounded-xl border border-red-200 bg-white p-6">
      <div className="mb-2 flex items-center gap-2">
        <TriangleAlert className="h-5 w-5 text-red-600" />
        <h2 className="font-semibold text-slate-800">Leave the library</h2>
      </div>
      <p className="mb-4 text-sm text-slate-500">
        This permanently deletes your account and all of your files. Files other people
        already copied stay with them. This cannot be undone.
      </p>

      <div className="max-w-sm space-y-3">
        <label className="block text-sm text-slate-600">
          Type <span className="font-mono font-semibold text-slate-800">{user?.email}</span> to confirm
        </label>
        <input
          type="text"
          value={confirmText}
          onChange={(e) => setConfirmText(e.target.value)}
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500"
        />
        <button
          onClick={() => mutation.mutate()}
          disabled={!canDelete || mutation.isPending}
          className="flex items-center justify-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-red-700 disabled:opacity-50"
        >
          {mutation.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
          Delete my account
        </button>
      </div>
    </section>
  )
}

export default function AccountPage() {
  const { user } = useAuth()

  return (
    <div className="min-h-screen bg-slate-50">
      <AppHeader />

      <main className="mx-auto max-w-3xl space-y-6 px-6 py-8">
        <section>
          <h1 className="text-2xl font-bold text-slate-800">Account</h1>
          <p className="mt-1 text-sm text-slate-500">{user?.email}</p>
        </section>

        <ChangePasswordCard />
        <LeaveCard />
      </main>
    </div>
  )
}
