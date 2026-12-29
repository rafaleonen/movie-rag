-- name: UpsertMovie :one
-- Cria o filme ou atualiza se o external_id já existir. Devolve o id.
INSERT INTO movies (external_id, title, year, genres, overview)
VALUES (@external_id, @title, @year::int, @genres, @overview)
ON CONFLICT (external_id) DO UPDATE
SET title = EXCLUDED.title, year = EXCLUDED.year,
    genres = EXCLUDED.genres, overview = EXCLUDED.overview
RETURNING id;

-- name: DeleteChunks :exec
-- Apaga os pedaços antigos de um filme antes de gravar os novos.
DELETE FROM chunks WHERE movie_id = @movie_id;

-- name: InsertChunk :exec
-- Grava um pedaço do enredo com o vetor dele.
INSERT INTO chunks (movie_id, position, content, embedding)
VALUES (@movie_id, @position, @content, @embedding);

-- name: SearchMovies :many
-- Acha os filmes mais próximos da pergunta, com o melhor pedaço de cada um.
-- Nos filtros, 0 ou texto vazio significa "sem filtro".
WITH melhores AS (
    SELECT DISTINCT ON (m.id)
           m.id, m.title, COALESCE(m.year, 0)::int AS year, m.genres, c.content,
           (c.embedding <=> @embedding::vector)::float8 AS distancia
    FROM chunks c
    JOIN movies m ON m.id = c.movie_id
    WHERE (@year_from::int = 0 OR m.year >= @year_from::int)
      AND (@year_to::int = 0 OR m.year <= @year_to::int)
      AND (@genre::text = '' OR EXISTS (
            SELECT 1 FROM unnest(m.genres) AS g(nome) WHERE g.nome ILIKE '%' || @genre::text || '%'))
    ORDER BY m.id, distancia
)
SELECT id, title, year, genres, content AS snippet, (1 - distancia)::float8 AS similarity
FROM melhores
ORDER BY distancia
LIMIT @max_results;
