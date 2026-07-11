import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import { MeatReceiptApp } from './MeatReceiptApp.tsx'
import { SourcesProvider } from './components/SourcesProvider.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <SourcesProvider>
      <MeatReceiptApp />
    </SourcesProvider>
  </StrictMode>,
)
