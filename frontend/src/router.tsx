import { createBrowserRouter } from 'react-router'

import { AskRoute } from '@/pages/ask-route'
import { SearchRoute } from '@/pages/search-route'

// Rotas do app: "/" é a busca e "/perguntar" é o RAG.
export const router = createBrowserRouter([
  { path: '/', element: <SearchRoute /> },
  { path: '/perguntar', element: <AskRoute /> },
])
