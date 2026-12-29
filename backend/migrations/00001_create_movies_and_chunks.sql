-- Garante o pgvector mesmo em um banco criado sem o script de init.
CREATE EXTENSION IF NOT EXISTS vector;

-- movies guarda os dados de cada filme, uma linha por filme.
-- external_id é o id que vem do CSV. Por ser único, o seed pode rodar
-- duas vezes sem duplicar filmes.
CREATE TABLE movies (
    id          BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    external_id TEXT NOT NULL UNIQUE,
    title       TEXT NOT NULL,
    year        INT,
    genres      TEXT[] NOT NULL DEFAULT '{}',
    overview    TEXT NOT NULL
);

-- chunks guarda os pedaços do texto de cada filme e o vetor de cada pedaço.
-- É nesta tabela que a busca semântica acontece.
-- position é a ordem do pedaço dentro do filme (0, 1, 2...).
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
