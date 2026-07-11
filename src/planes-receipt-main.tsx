import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import PlanesReceiptApp from './PlanesReceiptApp.tsx'
import { SourcesProvider } from './components/SourcesProvider.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <SourcesProvider>
      <PlanesReceiptApp />
    </SourcesProvider>
  </StrictMode>,
)
