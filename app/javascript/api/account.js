import api from '../lib/axios'

export const changePassword = ({ currentPassword, password, passwordConfirmation }) =>
  api
    .patch('/api/account/password', {
      user: {
        current_password: currentPassword,
        password,
        password_confirmation: passwordConfirmation,
      },
    })
    .then((r) => r.data)

export const deleteAccount = () => api.delete('/api/account').then((r) => r.data)
