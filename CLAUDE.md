# Contexto: busca semântica e RAG com filmes

Atualizado em 28/12/2026, a partir da conversa "Busca semântica com Go".

## Objetivo

Aprender busca semântica e, principalmente, RAG, construindo uma busca de filmes. Projeto pessoal, sem fins comerciais.

## Como o Claude deve ajudar

- Rafael conhece Node.js e já usou pgvector pelo Drizzle ORM. Comparações com isso ajudam.

## Situação atual

- Máquina: Windows com RTX 4060 Ti de 8 GB. O Ollama pode usar a GPU em container, via WSL 2.
- Etapas 0 a 2 concluídas em 28/12/2026: Postgres e Ollama no `docker-compose` (um serviço `ollama-pull` baixa o modelo) e comparação de frases por cosseno em `backend/cmd/lab`.
- Etapas 3 e 4 concluídas: tabelas com `tern` e dados no banco.
- Seed funcionando (29/12/2026): pedaços de até 800 letras, sem cortar frases, repetindo a última frase.
- Escolhas do Rafael: Taskfile na raiz para os comandos e `sqlc` no lugar de SQL em string (`backend/sqlc.yaml`, `backend/queries`, código gerado em `backend/internal/db`, vetores com `pgvector-go`).
- Etapa 5 concluída em 29/12/2026: `GET /api/search` com filtros limit, from, to e genre.
- Etapa 7 (RAG) funcionando em 29/12/2026: `POST /api/ask`.
- Telas: Rafael vai desenhar Buscar e Perguntar no pen.dev (prompts enviados na conversa).
- Pedido em 29/12/2026: resultados paginados por relevância, também no Ask, e detalhes do filme. Código enviado, aplicação ainda não confirmada:
  - `GET /api/search` com page, limit, person e min_rating (até 50 filmes no total), `GET /api/movies/:id`, e `movies` (página 1) na resposta do Ask.
  - Um só comando, `backend/cmd/fetch`, gera `data/movies.jsonl` com tudo: lista, direção e elenco do Wikidata (entram na busca, em um pedaço "ficha", criado por `buildCard`), enredo da Wikipédia e pôster, descrição, nota, popularidade e duração do TMDB (só para exibir, não vão para a IA). Precisa de `TMDB_TOKEN` no `.env`. A struct fica em `internal/movie`.
  - Uma só migration (001) com todas as colunas; Rafael vai recriar o volume do banco.
- Próximo passo: aplicar essas mudanças e depois ligar as telas à API. Cópias do código em `scripts/`.
- Rafael gosta de código completo com comentários explicativos acima das funções: é a forma dele de anotar.
- **Todo o código em inglês** (nomes, flags, logs e erros); só os comentários em português. O prompt do LLM e os textos de dados seguem em português.

**Em aberto**

- Nada no momento.

## Decisões

**Pedidas pelo Rafael**

- Monorepo com backend em Go (Gin) e frontend em React + Vite.
- `docker-compose` com Postgres e Ollama.
- Dados em português, baixados de API gratuita, porque os CSVs encontrados são em inglês. Substitui o CSV; continua a prioridade para filmes atuais.
- Seed que popula o banco a partir do arquivo baixado.
- Modelo de embedding leve, similar ao `Xenova/all-MiniLM-L6-v2` em `q8` usado no curso.

**Sugeridas pelo Claude, ainda sem confirmação explícita**

| Item                | Sugestão                                                                  | Motivo                                                                                                                                                     |
| ------------------- | ------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Banco vetorial      | Postgres com pgvector                                                     | Volume pequeno e combina vetores com SQL                                                                                                                   |
| Embeddings (em uso) | `embeddinggemma:300m-qat-q8_0` (338 MB, 768 dimensões)                    | Leve, q8 e multilíngue. Alternativa: `all-minilm` (46 MB, 384 dimensões), o mesmo modelo do curso, só para inglês. Substitui a sugestão anterior, `bge-m3` |
| LLM                 | `gemma3:4b`                                                               | 3,4 GB; cabe nos 8 GB junto com o modelo de embedding. O `gemma3:12b` (8,2 GB) não cabe                                                                    |
| Go                  | `pgx`, `tern` (migrations, escolha do Rafael), `encoding/csv`, `net/http` | Sem frameworks de RAG, que escondem o que se quer aprender                                                                                                 |
| Frontend            | TypeScript e TanStack Query                                               |                                                                                                                                                            |
| Desenvolvimento     | Backend e frontend fora do Docker no início                               | Ciclo mais rápido                                                                                                                                          |

## Dados

- O comando `cmd/fetch` (cópia em `scripts/fetch/`) junta Wikidata, Wikipédia em português e TMDB.
- Saída: `data/movies.jsonl`, um JSON por linha, no formato de `internal/movie`.
- O texto da Wikipédia é CC BY-SA: guardar o link do artigo e dar crédito se publicar.

## Arquitetura proposta

```
movie-rag/
├── docker-compose.yml
├── .env.example
├── Makefile
├── data/                 # movies.jsonl, fora do git
├── backend/
│   ├── cmd/api/          # servidor Gin
│   ├── cmd/fetch/        # baixa os filmes
│   ├── cmd/seed/         # popula o banco
│   ├── migrations/
│   └── internal/
│       ├── config/
│       ├── ollama/       # cliente HTTP: Embed e Chat
│       ├── movie/        # structs e SQL
│       ├── search/       # busca semântica (R)
│       ├── rag/          # prompt + LLM (A e G)
│       └── http/         # rotas e handlers
└── frontend/
```

- Indexação: sinopse → chunks → embeddings → Postgres.
- Consulta: pergunta → embedding → chunks mais próximos → prompt → LLM → resposta com fontes.
- Tabelas: `movies` (id, external_id único, title, year, genres, overview) e `chunks` (id, movie_id, position, content, embedding `vector(768)`, ou `vector(384)` com `all-minilm`).

## Plano por etapas

| Etapa            | O que fazer                                                                                     | Pronto quando                                          |
| ---------------- | ----------------------------------------------------------------------------------------------- | ------------------------------------------------------ |
| 0. Inicialização | git, módulo Go, Vite                                                                            | O Vite abre e um "hello world" em Go roda              |
| 1. Docker        | Subir Postgres e Ollama, baixar os modelos                                                      | `/api/embed` devolve um vetor                          |
| 2. Embeddings    | Cliente `Embed` e cosseno na mão, sem banco                                                     | Frases parecidas ficam mais próximas que as diferentes |
| 3. Banco         | Migration com pgvector e as duas tabelas, sem índice vetorial                                   | A migration sobe e desce sem erro                      |
| 4. Dados e seed  | Ler, gerar embeddings em lotes de uns 32, flag `--limit`, começar com 500 filmes                | Rodar duas vezes não duplica nada                      |
| 5. Busca (R)     | `GET /api/search`, agrupada por filme                                                           | Acha um filme pela história, sem o título              |
| 6. Frontend      | Campo de busca, cards com similaridade, proxy do Vite                                           | Critério não definido                                  |
| 7. RAG (A e G)   | `POST /api/ask` com resposta e fontes, depois streaming                                         | Cita filmes e admite quando não sabe                   |
| 8. Avaliação     | 20 perguntas com filme esperado, acerto no top 5; testar chunk, HNSW, busca híbrida e reranking | Critério não definido; mudar uma coisa por vez         |

## Conceitos já explicados

- **RAG** (Retrieval-Augmented Generation): buscar trechos, colocá-los no prompt e gerar a resposta. A busca semântica é o "R". O LLM não é treinado com os filmes.
- **pgvector** guarda e compara vetores; não cria embeddings. Quem cria é o modelo.
- **pgvector-go** é conveniência: dá para enviar o vetor como texto com `$2::vector`.
- **Ollama** roda modelos e expõe uma API HTTP. **Hugging Face** publica modelos e mantém bibliotecas.

## Cuidados

- O `embeddinggemma` espera prefixos: `task: search result | query: ...` na pergunta e `title: ... | text: ...` no documento.
- Usar o mesmo modelo de embedding no seed e na pergunta. Se trocar, gerar tudo de novo.
- Alguns artigos em português têm enredo curto ou nenhum; o script pula os que têm menos de 200 bytes.
- Se publicar o repositório, deixar os dados de fora e indicar a fonte.
- No Mac, instalar o Ollama direto no sistema, porque o Docker não acessa a GPU.
