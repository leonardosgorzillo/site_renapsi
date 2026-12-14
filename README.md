# Onde está o verde? — Guarulhos (Eixo 4)

Site estático (HTML + CSS + JavaScript). Não precisa instalar nada.

## Estrutura
- `index.html` — página principal
- `css/style.css` — visual
- `js/config.js` — configuração dos comentários compartilhados (Firebase)
- `js/dados.js` — locais, textos e fotos (edite aqui)
- `js/app.js` — funcionamento do mapa, fotos e comentários
- `fotos/` — fotos do grupo

## Publicar no GitHub Pages
1. Crie um repositório no GitHub e envie TODOS os arquivos e pastas (mantendo a estrutura).
2. Settings → Pages → Source: "Deploy from a branch" → branch `main`, pasta `/ (root)`.
3. Aguarde alguns minutos: `https://SEU-USUARIO.github.io/NOME-DO-REPOSITORIO/`

## Adicionar fotos (sem mexer no código)
Salve as imagens na pasta `fotos/` com o nome **local-número.extensão**:

| Local | Nome do arquivo (exemplos) |
|---|---|
| Serra da Cantareira | `cantareira-1.jpg` |
| Bosque Maia | `bosque-1.jpg`, `bosque-2.jpg` |
| Lago dos Patos | `patos-1.jpg` |
| Praça Getúlio Vargas | `getulio-1.jpg` |
| Pimentas | `pimentas-1.jpg` |
| Bonsucesso | `bonsucesso-1.jpg` |
| Cumbica | `cumbica-1.jpg` |
| Cecap | `cecap-1.jpg` |
| Taboão | `taboao-1.jpg` |
| Vila Galvão | `galvao-1.jpg` |

- Até 4 fotos por local (`-1` a `-4`). Extensões: `.jpg`, `.jpeg`, `.png`, `.webp`, em minúsculas.
- Sem espaços nem acentos. No Windows, cuidado com `.jpg.jpg` (extensão escondida).
- Depois de colocar as fotos, envie a pasta `fotos/` atualizada para o GitHub.
- Locais sem foto na pasta usam a busca automática do Wikimedia Commons.

## Comentários compartilhados (opcional)
Sem configuração, os comentários ficam salvos só no navegador de cada visitante.
Para compartilhar entre todos:
1. Crie um projeto no Firebase e um **Realtime Database** (modo de teste).
2. Copie a URL do banco (termina em `firebaseio.com`).
3. Cole em `js/config.js`: `var DB_URL = "https://SEU-PROJETO-default-rtdb.firebaseio.com";`
4. Regras de teste (abertas): `{ "rules": { ".read": true, ".write": true } }`
   Deixe abertas só durante a apresentação e feche depois: qualquer pessoa com o link poderá escrever.
