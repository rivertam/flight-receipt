import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { SourcesProvider } from './components/SourcesProvider.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <SourcesProvider>
      <App />
    </SourcesProvider>
  </StrictMode>,
)
