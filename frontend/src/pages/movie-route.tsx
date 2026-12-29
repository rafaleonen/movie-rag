import { useLocation, useNavigate, useParams } from 'react-router'

import type { ResultContext } from '@/components/movie-card-data'
import { MoviePage } from '@/components/movie'

import { useMovie } from './use-movie'

// Rota "/movies/:id": lê o id da URL, carrega o filme e mostra a tela de detalhes.
// A posição na lista vem no "state" do link, quando o usuário clicou num card.
export function MovieRoute() {
  const id = Number(useParams().id)
  // O key remonta a tela ao trocar de filme, voltando ao estado "carregando".
  return <MovieView key={id} id={id} />
}

function MovieView({ id }: { id: number }) {
  const navigate = useNavigate()
  const context = useLocation().state as ResultContext | null
  const { status, movie, errorCode, retry } = useMovie(id)

  // Volta para a lista de onde veio; se abriu o link direto, vai para a busca.
  const goBack = () => {
    if (window.history.state?.idx > 0) navigate(-1)
    else navigate('/')
  }

  return (
    <MoviePage
      status={status}
      movieId={id}
      movie={movie}
      context={context ?? undefined}
      errorCode={errorCode}
      onBack={goBack}
      onRetry={retry}
    />
  )
}
