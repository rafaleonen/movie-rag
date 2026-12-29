import { Navigate, createBrowserRouter } from 'react-router'

import { AskRoute } from '@/pages/ask-route'

// Rotas do app. Por enquanto só existe /perguntar; a raiz redireciona para ela.
export const router = createBrowserRouter([
  { path: '/', element: <Navigate to="/perguntar" replace /> },
  { path: '/perguntar', element: <AskRoute /> },
])
