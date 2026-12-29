-- Garante o pgvector mesmo em um banco criado sem o script de init.
CREATE EXTENSION IF NOT EXISTS vector;

-- movies guarda os dados de cada filme, uma linha por filme.
-- external_id é o id do Wikidata. Por ser único, o seed pode rodar
-- duas vezes sem duplicar filmes.
-- Nos números, 0 significa "sem informação".
CREATE TABLE movies (
    id          BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    external_id TEXT NOT NULL UNIQUE,
    title       TEXT NOT NULL,
    year        INT NOT NULL,
    genres      TEXT[] NOT NULL DEFAULT '{}',
    directors   TEXT[] NOT NULL DEFAULT '{}',
    actors      TEXT[] NOT NULL DEFAULT '{}',
    overview    TEXT NOT NULL,                -- enredo completo, da Wikipédia
    source_url  TEXT NOT NULL DEFAULT '',     -- artigo da Wikipédia

    -- Dados do TMDB, só para mostrar na tela.
    description TEXT NOT NULL DEFAULT '',
    poster_url  TEXT NOT NULL DEFAULT '',
    rating      FLOAT8 NOT NULL DEFAULT 0,    -- nota média, de 0 a 10
    vote_count  INT NOT NULL DEFAULT 0,
    popularity  FLOAT8 NOT NULL DEFAULT 0,    -- índice do TMDB, sem máximo
    runtime     INT NOT NULL DEFAULT 0        -- duração em minutos
);

-- chunks guarda os pedaços do texto de cada filme e o vetor de cada pedaço.
-- É nesta tabela que a busca semântica acontece.
-- position é a ordem do pedaço: 0 é a ficha do filme e o resto é o enredo.
-- vector(768) precisa ter o mesmo tamanho do vetor do embeddinggemma.
-- ON DELETE CASCADE: apagar o filme apaga também os pedaços dele.
CREATE TABLE chunks (
    id        BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    movie_id  BIGINT NOT NULL REFERENCES movies(id) ON DELETE CASCADE,
    position  INT NOT NULL,
    content   TEXT NOT NULL,
    embedding vector(768) NOT NULL,
    UNIQUE (movie_id, position)
);

---- create above / drop below ----

-- Desfaz na ordem inversa, porque chunks depende de movies.
DROP TABLE chunks;
DROP TABLE movies;
