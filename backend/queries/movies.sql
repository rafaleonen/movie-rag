-- name: UpsertMovie :one
-- Cria o filme ou atualiza se o external_id já existir. Devolve o id.
INSERT INTO movies (
    external_id, title, year, genres, overview, directors, actors, description,
    poster_url, rating, vote_count, popularity, runtime, source_url
) VALUES (
    @external_id, @title, @year, @genres, @overview, @directors, @actors, @description,
    @poster_url, @rating, @vote_count, @popularity, @runtime, @source_url
)
ON CONFLICT (external_id) DO UPDATE
SET title = EXCLUDED.title, year = EXCLUDED.year, genres = EXCLUDED.genres,
    overview = EXCLUDED.overview, directors = EXCLUDED.directors,
    actors = EXCLUDED.actors, description = EXCLUDED.description,
    poster_url = EXCLUDED.poster_url, rating = EXCLUDED.rating,
    vote_count = EXCLUDED.vote_count, popularity = EXCLUDED.popularity,
    runtime = EXCLUDED.runtime, source_url = EXCLUDED.source_url
RETURNING id;

-- name: DeleteChunks :exec
-- Apaga os pedaços antigos de um filme antes de gravar os novos.
DELETE FROM chunks WHERE movie_id = @movie_id;

-- name: InsertChunk :exec
-- Grava um pedaço do texto com o vetor dele.
INSERT INTO chunks (movie_id, position, content, embedding)
VALUES (@movie_id, @position, @content, @embedding);

-- name: GetMovie :one
-- Traz todos os dados de um filme, para a página de detalhes.
SELECT id, title, year, genres, directors, actors,
       description, overview, poster_url, rating, vote_count, popularity,
       runtime, source_url
FROM movies
WHERE id = @id;

-- name: SearchMovies :many
-- Acha os filmes mais próximos da pergunta, do mais relevante ao menos.
-- "best" fica só com o pedaço mais próximo de cada filme.
-- Nos filtros, 0 ou texto vazio significa "sem filtro".
WITH best AS (
    SELECT DISTINCT ON (c.movie_id)
           c.movie_id, c.content,
           (c.embedding <=> @embedding::vector)::float8 AS distance
    FROM chunks c
    JOIN movies m ON m.id = c.movie_id
    WHERE (@year_from::int = 0 OR m.year >= @year_from::int)
      AND (@year_to::int = 0 OR m.year <= @year_to::int)
      AND m.rating >= @min_rating::float8
      AND (@genre::text = '' OR EXISTS (
            SELECT 1 FROM unnest(m.genres) AS g(name)
            WHERE g.name ILIKE '%' || @genre::text || '%'))
      AND (@person::text = '' OR EXISTS (
            SELECT 1 FROM unnest(m.directors || m.actors) AS p(name)
            WHERE p.name ILIKE '%' || @person::text || '%'))
    ORDER BY c.movie_id, distance
)
SELECT m.id, m.title, m.year, m.genres, m.directors,
       m.actors, m.description, m.poster_url, m.rating, m.vote_count,
       m.popularity, m.runtime, b.content AS snippet,
       (1 - b.distance)::float8 AS similarity
FROM best b
JOIN movies m ON m.id = b.movie_id
ORDER BY b.distance, m.id
LIMIT @max_results;
