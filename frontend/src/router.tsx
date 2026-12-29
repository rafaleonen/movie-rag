import { createBrowserRouter } from 'react-router'

import { AskRoute } from '@/pages/ask-route'
import { MovieRoute } from '@/pages/movie-route'
import { SearchRoute } from '@/pages/search-route'

// Rotas do app: "/" é a busca e "/perguntar" é o RAG e "/movies/:id" mostra um filme.
export const router = createBrowserRouter([
  { path: '/', element: <SearchRoute /> },
  { path: '/perguntar', element: <AskRoute /> },
  { path: '/movies/:id', element: <MovieRoute /> },
])
