import React from 'react'
import { createRoot } from 'react-dom/client'
import '../styles/application.css'
import App from '../App'

const el = document.getElementById('root')
if (el) {
  createRoot(el).render(
    <React.StrictMode>
      <App />
    </React.StrictMode>,
  )
}
