import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import { MeatApp } from './MeatApp.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <MeatApp />
  </StrictMode>,
)
