import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import { MeatApp } from './MeatApp.tsx'
import { SourcesProvider } from './components/SourcesProvider.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <SourcesProvider>
      <MeatApp />
    </SourcesProvider>
  </StrictMode>,
)
