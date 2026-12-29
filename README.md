# Movie RAG

## Ask Page
<img width="1744" height="810" alt="image" src="https://github.com/user-attachments/assets/58088462-669c-4061-8c54-0da0292f2407" />

## Search Page
<img width="1756" height="813" alt="image" src="https://github.com/user-attachments/assets/0e167abd-d6a4-44d1-aa39-13c6240bb155" />


Busca de filmes em português pelo significado do texto, com perguntas respondidas por um modelo de IA que roda na própria máquina.

> **Projeto de estudo.** O objetivo é aprender, na prática, **busca semântica** e **RAG** (_Retrieval-Augmented Generation_). Por isso, ele não usa frameworks de RAG: a divisão dos textos, a busca, o prompt e a chamada ao LLM estão escritos no próprio código. Não tem fins comerciais.

Com ele, dá para:

- **buscar** um filme descrevendo a história, sem saber o título;
- **perguntar** algo sobre os filmes e receber uma resposta com as fontes;
- **ver os detalhes** de um filme, como enredo, elenco, nota e duração.

## Tecnologias

| Parte    | Tecnologias                                                            |
| -------- | ---------------------------------------------------------------------- |
| Frontend | React e TypeScript, com **Vite**, Tailwind CSS e React Router          |
| Backend  | Go, com **Gin** nas rotas HTTP                                         |
| Banco    | Postgres com pgvector, `pgx`, `sqlc` (consultas) e `tern` (migrations) |
| IA       | Ollama, com `embeddinggemma` (embeddings) e `gemma3:4b` (LLM)          |
| Ambiente | Docker Compose e Task                                                  |

O backend e o frontend rodam fora do Docker. O Compose sobe só o Postgres e o Ollama.

## Como usar

### 1. Instale o necessário

- [Docker](https://docs.docker.com/get-docker/) com Compose
- [Go](https://go.dev/dl/), na versão indicada em `backend/go.mod`
- [Node.js](https://nodejs.org/) e [pnpm](https://pnpm.io/installation)
- [Task](https://taskfile.dev/), que executa os comandos do `Taskfile.yml`
- [tern](https://github.com/jackc/tern), para as migrations
- [sqlc](https://sqlc.dev/), só se for alterar as consultas SQL

O `docker-compose.yml` reserva uma GPU NVIDIA para o Ollama. Sem uma, remova o bloco `deploy` do serviço `ollama`. Os modelos rodam na CPU, mas as respostas demoram mais.

### 2. Prepare o projeto

Na raiz do repositório:

```sh
# Instala as dependências do frontend
pnpm --dir frontend install

# Sobe o Postgres e o Ollama
task up

# Acompanha o download dos modelos; espere terminar antes do seed
docker compose logs -f ollama-pull

# Cria as tabelas
task db:migrate

# Gera os embeddings e grava os filmes no banco
task db:seed
```

O seed lê os filmes de `data/movies.jsonl`. Para um teste rápido, grave só alguns com `task db:seed -- -limit 10`.

### 3. Rode

```sh
task dev
```

Abra <http://localhost:5173>, a porta padrão do Vite. A API fica em <http://localhost:8080>.

Nas próximas vezes, bastam `task up` e `task dev`.

### 4. Pare

Encerre o `task dev` com `Ctrl+C` e rode:

```sh
task down
```

O comando também fecha o Docker Desktop (versão 4.37 ou mais nova), para liberar a memória usada pelo WSL. Abra-o de novo antes do próximo `task up`. Para parar só os containers deste projeto, use `docker compose down`.

Se o processo `VmmemWSL` continuar ativo no Windows, rode `wsl --shutdown`, que desliga todas as distribuições do WSL.

### Baixar mais filmes (opcional)

Crie um arquivo `.env` na **raiz** do projeto com o token de leitura da API do [TMDB](https://www.themoviedb.org/settings/api) (_API Read Access Token_, e não a chave da API):

```env
TMDB_TOKEN=seu_token
```

Depois, baixe os filmes e rode o seed de novo:

```sh
task db:fetch -- -from 2015 -to 2026
task db:seed
```

## Comandos

Todos rodam na raiz do projeto. `task --list` mostra a lista no terminal. As opções vão depois de `--`.

| Comando            | O que faz                                                                                                     |
| ------------------ | ------------------------------------------------------------------------------------------------------------- |
| `task up`          | Sobe o Postgres e o Ollama em segundo plano e baixa os modelos que faltarem.                                  |
| `task down`        | Remove os containers, o que também para containers de outros projetos. Os dados continuam salvos.             |
| `task dev`         | Roda a API e o frontend juntos.                                                                               |
| `task dev:api`     | Roda só a API em Go, na porta 8080.                                                                           |
| `task dev:web`     | Roda só o frontend, com o servidor do Vite.                                                                   |
| `task db:migrate`  | Aplica as migrations de `backend/migrations`, que criam a extensão pgvector e as tabelas `movies` e `chunks`. |
| `task db:fetch`    | Baixa filmes e os acrescenta em `data/movies.jsonl`, pulando os que já estão lá. Precisa do `TMDB_TOKEN`.     |
| `task db:seed`     | Divide os textos em trechos, gera os embeddings e grava tudo no banco. Rodar de novo atualiza, sem duplicar.  |
| `task db:generate` | Gera o código Go em `backend/internal/db` a partir do SQL de `backend/queries`. Use ao mudar uma consulta.    |

Opções do `db:fetch`:

| Opção    | Padrão                 | Função                   |
| -------- | ---------------------- | ------------------------ |
| `-from`  | `2023`                 | Primeiro ano             |
| `-to`    | `2026`                 | Último ano               |
| `-limit` | `150`                  | Máximo de filmes por ano |
| `-out`   | `../data/movies.jsonl` | Arquivo de saída         |

Opções do `db:seed`:

| Opção     | Padrão                 | Função                            |
| --------- | ---------------------- | --------------------------------- |
| `-limit`  | `0`                    | Máximo de filmes; `0` grava todos |
| `-size`   | `800`                  | Máximo de caracteres por trecho   |
| `-movies` | `../data/movies.jsonl` | Arquivo de entrada                |

Os caminhos são relativos à pasta `backend`, onde esses comandos rodam.

## Rotas

### Frontend (Vite)

| Rota          | Tela                 | API usada             |
| ------------- | -------------------- | --------------------- |
| `/`           | Busca com filtros    | `GET /api/search`     |
| `/perguntar`  | Perguntas com RAG    | `POST /api/ask`       |
| `/movies/:id` | Detalhes de um filme | `GET /api/movies/:id` |

Em desenvolvimento, o Vite encaminha o que começa com `/api` para `http://localhost:8080`. O navegador fala com um só endereço, e o backend não precisa configurar CORS.

### Backend (Gin)

| Rota                  | O que faz                                   | Usa IA?         |
| --------------------- | ------------------------------------------- | --------------- |
| `GET /api/search`     | Busca filmes pelo significado do texto      | Só o embedding  |
| `POST /api/ask`       | Responde a uma pergunta com base nos filmes | Embedding e LLM |
| `GET /api/movies/:id` | Devolve todos os dados de um filme          | Não             |

Em caso de erro, a API responde com `{"error": "mensagem"}` e o status `400` (requisição inválida), `404` (filme não encontrado) ou `500` (falha interna).

A seção seguinte explica cada rota por dentro.

## Como funciona

O projeto encontra filmes pelo significado do texto, e não só por palavras iguais. Os textos dos filmes são divididos em trechos, e cada trecho vira um vetor (embedding). Os vetores ficam no Postgres, com a extensão pgvector.

### Ollama e os modelos de IA

O **Ollama** é o programa que roda os modelos de IA localmente. Ele não é um modelo: carrega os modelos e oferece uma API HTTP, que o backend em Go chama. Assim, os textos e as perguntas não são enviados a um serviço de IA externo.

No `docker-compose.yml`, dois serviços cuidam dessa parte:

- **`ollama`**: o servidor que roda os modelos.
- **`ollama-pull`**: baixa os modelos ao subir o ambiente e depois encerra.

Cada modelo tem uma função:

| Modelo                         | Função                                                          | Onde é usado                                                                         |
| ------------------------------ | --------------------------------------------------------------- | ------------------------------------------------------------------------------------ |
| `embeddinggemma:300m-qat-q8_0` | Transforma texto em um vetor de 768 números. Não escreve texto. | No seed, para os trechos dos filmes, e nas rotas Search e Ask, para o texto digitado |
| `gemma3:4b`                    | É o LLM: lê os trechos encontrados e escreve a resposta.        | Só na rota Ask                                                                       |

Os filmes e as perguntas precisam usar o mesmo modelo de embedding, porque vetores de modelos diferentes não são comparáveis. Ao trocar esse modelo, é preciso rodar o seed de novo. O LLM pode ser trocado sem refazer o banco.

Quem guarda e compara os vetores é o Postgres com pgvector, que não é um modelo de IA.

### `GET /api/search`: busca semântica

1. O `embeddinggemma` transforma o texto digitado em vetor.
2. O pgvector compara esse vetor com os trechos do banco.
3. A API devolve uma lista paginada de até 50 filmes, do mais ao menos relevante.

Esta rota usa IA só para gerar o vetor da busca. Nenhum texto é escrito por um LLM.

Parâmetros da URL (só `q` é obrigatório):

| Parâmetro    | Função                                    |
| ------------ | ----------------------------------------- |
| `q`          | Texto da busca                            |
| `page`       | Página, a partir de 1 (padrão: 1)         |
| `limit`      | Filmes por página, de 1 a 50 (padrão: 10) |
| `from`, `to` | Ano mínimo e ano máximo                   |
| `genre`      | Parte do nome do gênero                   |
| `person`     | Parte do nome de quem dirigiu ou atuou    |
| `min_rating` | Nota mínima no TMDB, de 0 a 10            |

```sh
curl "http://localhost:8080/api/search?q=astronauta+perdido+no+planeta&from=2015&limit=5"
```

A resposta traz `page`, `limit`, `total`, `total_pages` e `results`. Cada filme de `results` inclui o trecho mais parecido (`snippet`) e a similaridade (`similarity`).

### `POST /api/ask`: perguntas com RAG

Recebe uma pergunta e devolve uma resposta escrita pelo `gemma3:4b`, os trechos usados como fonte e uma lista de filmes relacionados.

RAG (_Retrieval-Augmented Generation_, ou geração aumentada por recuperação) é a técnica de buscar informações em uma base própria e entregá-las ao LLM antes de ele responder. O modelo não é treinado com os filmes: ele lê os trechos na hora da pergunta.

1. **Recuperação (R):** faz a mesma busca do Search e separa os 5 filmes mais relevantes, com o melhor trecho de cada um.
2. **Aumento (A):** monta um prompt com esses trechos e a pergunta. O LLM também recebe a instrução de usar só essas informações e de avisar quando não encontrar a resposta.
3. **Geração (G):** o LLM lê o prompt e escreve a resposta.

Isso reduz respostas inventadas e permite conferir as fontes. Mas a resposta depende da busca: se o trecho certo não for recuperado, o LLM não terá como usá-lo.

```sh
curl -X POST http://localhost:8080/api/ask \
  -H "Content-Type: application/json" \
  -d '{"question": "Qual filme fala de viagem no tempo?"}'
```

A resposta traz `answer` (o texto do LLM), `sources` (os trechos lidos) e `movies` (a primeira página de filmes relacionados). As próximas páginas vêm de `GET /api/search`, com a mesma pergunta, para não gerar a resposta de novo.

### `GET /api/movies/:id`: detalhes do filme

Lê um filme direto do banco pelo `id`, sem usar IA. Devolve o enredo completo, direção, elenco, gêneros, pôster, sinopse, nota, popularidade, duração e o link do artigo na Wikipédia.

### Medida de similaridade

As duas rotas usam a **similaridade de cosseno**, que compara o ângulo entre dois vetores, sem considerar o tamanho deles. Quanto mais perto de 1, mais parecidos são os significados.

No pgvector, o operador `<=>` calcula a distância de cosseno, e a API devolve `similaridade = 1 - distância`.

Outras medidas, como distância euclidiana e produto escalar, não são usadas neste projeto.

## De onde vêm os dados

| Fonte                  | Dados                                         | Entram na busca?                                   |
| ---------------------- | --------------------------------------------- | -------------------------------------------------- |
| Wikidata               | Lista de filmes, gêneros, direção e elenco    | Sim, em uma ficha                                  |
| Wikipédia em português | Enredo                                        | Sim, em trechos                                    |
| TMDB                   | Pôster, sinopse, nota, popularidade e duração | Não, só para exibir; a nota também serve de filtro |

A ficha é um trecho extra com título, ano, direção, elenco e gêneros. Com ela, a busca também encontra filmes por pessoas, e não só pela história.

Os textos da Wikipédia usam a licença CC BY-SA, e cada filme guarda o link do artigo de origem. Este projeto usa a API do TMDB, mas não é endossado nem certificado pelo TMDB.

## Estrutura do projeto

```
movie-rag/
├── docker-compose.yml     # Postgres e Ollama
├── Taskfile.yml           # comandos do projeto
├── data/movies.jsonl      # filmes baixados, um JSON por linha
├── backend/
│   ├── cmd/api/           # servidor Gin e rotas
│   ├── cmd/fetch/         # baixa os filmes
│   ├── cmd/seed/          # popula o banco
│   ├── cmd/lab/           # experimento de comparação de frases
│   ├── migrations/        # criação das tabelas
│   ├── queries/           # SQL lido pelo sqlc
│   └── internal/
│       ├── chunk/         # divide o texto em trechos
│       ├── db/            # código gerado pelo sqlc
│       ├── movie/         # formato do filme no arquivo de dados
│       ├── ollama/        # cliente do Ollama
│       ├── rag/           # prompt e geração da resposta
│       └── search/        # busca semântica
└── frontend/src/
    ├── router.tsx         # rotas das telas
    ├── pages/             # liga as telas à API
    ├── components/        # componentes visuais
    └── http/              # chamadas à API
```
