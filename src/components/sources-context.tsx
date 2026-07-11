import { createContext, useContext } from 'react'

export interface SourcesContextValue {
  openSources: (anchor?: string) => void
  closeSources: () => void
}

export const SourcesContext = createContext<SourcesContextValue | null>(null)

export function useSourcesOptional(): SourcesContextValue | null {
  return useContext(SourcesContext)
}
