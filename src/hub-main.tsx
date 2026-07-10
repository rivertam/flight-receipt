import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import { HubApp } from './HubApp.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <HubApp />
  </StrictMode>,
)
