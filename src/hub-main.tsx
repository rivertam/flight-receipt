import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import { HubApp } from './HubApp.tsx'
import { SourcesProvider } from './components/SourcesProvider.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <SourcesProvider>
      <HubApp />
    </SourcesProvider>
  </StrictMode>,
)
