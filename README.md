# projects-portfolio

Presentation pages and technical documentation for the projects of **thigastech** (Thiago Santos).
The source code of each project lives in its own private repository; this repository only holds what was reviewed for publication.

*Páginas de apresentação e documentação técnica dos projetos de **thigastech** (Thiago Santos). O código-fonte de cada projeto fica em um repositório privado próprio; aqui fica apenas o que foi revisado para publicação. A versão em português deste README está [mais abaixo](#português).*

| Project | Category | Page | Technical docs |
| --- | --- | --- | --- |
| Finansee | Full-stack | [finansee/](finansee/) | [README](finansee/README.md) |
| Cypress 2.0 | QA automation | [cypress-2-0/](cypress-2-0/) | [README](cypress-2-0/README.md) |

### Discontinued projects

Two projects that were previously listed here, **MinhaEscala** and **SOLID**, were discontinued because the clients did not follow up, and their pages and documentation were removed from this repository.

## How it fits together

```text
Visitor
   │
   ▼
portfolio (main site)
   │  "View project"
   ▼
projects-portfolio (GitHub Pages)
   │
   ├─▶ project page       <project>/index.html   visual presentation
   └─▶ technical README   <project>/README.md    rendered inside the page
```

## Structure

```text
projects-portfolio/
├── index.html                 home page and project catalog
├── assets/
│   ├── css/style.css          shared styles (dark theme, responsive)
│   ├── js/main.js             language switch, scroll effects, README renderer
│   └── images/favicon.svg     images used by the home page
├── finansee/
│   ├── index.html             visual page
│   ├── README.md              technical documentation (English)
│   ├── README.pt-BR.md        technical documentation (Portuguese)
│   └── assets/                project images and diagrams cleared for publication
├── cypress-2-0/               same structure
└── .nojekyll                  serves README files as-is on GitHub Pages
```

No framework, no build step and no dependencies: plain HTML, CSS and JavaScript.

## Languages

Every page is fully bilingual (EN/PT). Each piece of text exists in both languages in the HTML, marked with `data-l="en"` or `data-l="pt"`, and the active language is set on `<html data-lang>`.

- The first visit follows the browser language (Portuguese for `pt-*`, English otherwise).
- The EN | PT switch in the header changes it at any time and saves the choice in `localStorage` under `portfolio-lang`, the same key used by the main portfolio, so the choice carries over between the two sites.
- The technical README is opened by the single "Read the README" button and loaded in the active language (`README.md` or `README.pt-BR.md`).

## Page sections

Every project page follows the same order: at a glance, context and problem, solution, features, architecture, my contribution, use of AI, challenges and learnings, results and next steps, and technical documentation.

The **use of AI** section states that AI was a support tool during development (comparing options, weighing trade-offs, reviewing ideas), while the problem, scope, architecture and rules were decided and validated by the author.

## Running locally

The README viewer uses `fetch`, so serve the folder instead of opening the file directly:

```powershell
npx --yes http-server . -p 8080 -c-1
```

Then open <http://localhost:8080>. Any static server works (for example `python -m http.server 8080`, if Python is installed).

## Adding a project

1. Copy one project folder (for example `cypress-2-0/`) and rename it with the new project's slug.
2. Update `index.html`: texts in both languages, facts, figures, the use of AI section and the previous/next links.
3. Write `README.md` and `README.pt-BR.md` following the same sections, including "Use of AI".
4. Replace `assets/icon.svg` and add only images cleared for publication.
5. Add a card to the root `index.html` and update the previous/next links of the neighboring projects.
6. Go through the privacy checklist below before committing.

## Publishing (when ready)

The repository stays private until the content is final. To publish:

1. Make the repository public.
2. **Settings → Pages → Build and deployment → Deploy from a branch**, branch `main`, folder `/ (root)`.
3. Point each card of the main portfolio to `https://thigastech.github.io/projects-portfolio/<project>/`.
4. Check `PORTFOLIO_URL` at the top of `assets/js/main.js` so the "Portfolio" links point to the main site.

## Privacy checklist

Before every commit, confirm that nothing here contains:

- passwords, tokens, API keys or any credential;
- personal data or real information about users, members or clients;
- proprietary source code or excerpts without authorization;
- URLs, project identifiers, configuration or internal information of systems;
- diagrams that reveal sensitive infrastructure;
- links to the private repositories.

For projects tied to a company, internship, client or institution, confirm beforehand which information, images and technical details can be disclosed.

---

## Português

### Projetos

| Projeto | Categoria | Página | Documentação técnica |
| --- | --- | --- | --- |
| Finansee | Full-stack | [finansee/](finansee/) | [README](finansee/README.md) |
| Cypress 2.0 | Automação de testes | [cypress-2-0/](cypress-2-0/) | [README](cypress-2-0/README.md) |

### Projetos encerrados

Dois projetos que estavam listados aqui, **MinhaEscala** e **SOLID**, foram encerrados por falta de seguimento dos clientes, e suas páginas e documentação foram removidas deste repositório.

### Como as partes se conectam

O portfólio principal leva o visitante, pelo botão "View Project", à página do projeto neste repositório (GitHub Pages). Cada página traz a apresentação visual (`index.html`) e, dentro dela, a documentação técnica (`README.md` ou `README.pt-BR.md`).

### Idiomas

Todas as páginas são bilíngues (EN/PT). Cada texto existe nos dois idiomas no próprio HTML, marcado com `data-l="en"` ou `data-l="pt"`, e o idioma ativo fica em `<html data-lang>`.

- Na primeira visita, o idioma segue o navegador (português para `pt-*`, inglês nos demais).
- A chave EN | PT no cabeçalho troca o idioma a qualquer momento e salva a escolha no `localStorage` com a chave `portfolio-lang`, a mesma do portfólio principal, então a escolha vale nos dois sites.
- O README técnico é aberto pelo único botão "Ler o README" e carregado no idioma ativo (`README.md` ou `README.pt-BR.md`).

### Seções das páginas

Toda página de projeto segue a mesma ordem: em destaque, contexto e problema, solução, funcionalidades, arquitetura, minha contribuição, uso de inteligência artificial, desafios e aprendizados, resultados e próximos passos, e documentação técnica.

A seção de **uso de inteligência artificial** deixa claro que a IA foi uma ferramenta de apoio no desenvolvimento (comparar opções, pesar trade-offs, revisar ideias), enquanto o problema, o escopo, a arquitetura e as regras foram decididos e validados pelo autor.

### Rodar localmente

O leitor de README usa `fetch`, então sirva a pasta em vez de abrir o arquivo direto:

```powershell
npx --yes http-server . -p 8080 -c-1
```

Depois, abra <http://localhost:8080>. Qualquer servidor estático funciona (por exemplo `python -m http.server 8080`, se o Python estiver instalado).

### Adicionar um projeto

1. Copie a pasta de um projeto (por exemplo `cypress-2-0/`) e renomeie com o slug do novo projeto.
2. Atualize o `index.html`: textos nos dois idiomas, ficha, números, a seção de uso de IA e os links de anterior/próximo.
3. Escreva o `README.md` e o `README.pt-BR.md` com as mesmas seções, incluindo "Uso de inteligência artificial".
4. Troque o `assets/icon.svg` e inclua só imagens liberadas para divulgação.
5. Adicione um card no `index.html` da raiz e atualize os links de anterior/próximo dos projetos vizinhos.
6. Passe pelo checklist de privacidade antes do commit.

### Publicação (quando estiver pronto)

O repositório continua privado até o conteúdo estar final. Para publicar:

1. Torne o repositório público.
2. **Settings → Pages → Build and deployment → Deploy from a branch**, branch `main`, pasta `/ (root)`.
3. Aponte cada card do portfólio principal para `https://thigastech.github.io/projects-portfolio/<projeto>/`.
4. Confira o `PORTFOLIO_URL` no topo do `assets/js/main.js` para os links "Portfólio" apontarem para o site principal.

### Checklist de privacidade

Antes de cada commit, confirme que nada aqui contém:

- senhas, tokens, chaves de API ou qualquer credencial;
- dados pessoais ou informações reais de usuários, integrantes ou clientes;
- código-fonte proprietário ou trechos não autorizados;
- URLs, identificadores de projeto, configurações ou informações internas de sistemas;
- diagramas que revelem infraestrutura sensível;
- links para os repositórios privados.

Para projetos ligados a empresa, estágio, cliente ou instituição, confirme antes quais informações, imagens e detalhes técnicos podem ser divulgados.

---

© thigastech. All rights reserved. · Todos os direitos reservados.
