# SOLID

> Catálogo de peças impressas em 3D com pedidos de orçamento. Front-end em Angular, API REST em Flask e SQLite.
> English: [README.md](README.md)

| | |
| --- | --- |
| **Categoria** | Landing page + API REST |
| **Status** | MVP concluído, com dados de demonstração |
| **Período** | out. – nov. 2026 |
| **Papel** | Desenvolvimento individual |
| **Código-fonte** | Repositório privado |

## Em destaque

**94** testes automatizados (55 pytest + 39 Jasmine) · **~2** semanas para a primeira versão · **320px** menor largura sem rolagem horizontal

- **Full stack, dois ecossistemas.** Angular 17 com componentes standalone e signals; Flask 3 com Pydantic, SQLAlchemy e migrações Alembic.
- **Privacidade desde o desenho (LGPD).** Honeypot, limite de envios por IP, validação estrita, CORS restrito e logs sem dados pessoais.
- **Acessibilidade.** Carrossel no padrão WAI-ARIA, diálogo com controle de foco, erros ligados aos campos e suporte a movimento reduzido.

## Visão geral

O SOLID é uma landing page para uma marca nova de peças impressas em 3D. O objetivo é **apresentar o catálogo e gerar contatos**. Não há carrinho, checkout, pagamento, frete nem contas de cliente. Uma **área administrativa somente leitura** permite consultar os contatos recebidos, protegida por token.

## Problema

- Uma marca nova precisava de uma vitrine profissional e de um canal de contatos sem construir uma loja virtual completa.
- Pedir um orçamento precisava ser rápido a partir de qualquer produto.
- O formulário coleta dados pessoais, que exigem cuidado perante a LGPD.

## Solução

- Uma única página: hero, vitrine, diferenciais, catálogo, formulário de orçamento e rodapé.
- Uma API REST que só expõe produtos ativos e recebe pedidos de contato; os contatos nunca são listados publicamente.
- Uma área administrativa somente leitura para consultar os pedidos, desativada se não houver token configurado.
- Dados de demonstração carregados por um único comando, para mostrar o fluxo completo antes de existirem fotos reais.

## Funcionalidades principais

| Área | Descrição |
| --- | --- |
| Vitrine | Produtos da API, troca a cada 6 segundos, barra de progresso, miniaturas, pausa; padrão de carrossel do WAI-ARIA |
| Catálogo | Busca sem diferenciar acentos, filtro por categoria, contagem anunciada, skeleton, erro com nova tentativa, estado vazio |
| Diálogo de detalhes | `<dialog>` nativo, imagem ampliada, descrição completa, especificações, foco volta ao gatilho |
| Orçamento | Produto e assunto preenchidos a partir do catálogo; seleção compartilhada entre catálogo e formulário (signal) |
| Formulário | Validação por campo, `aria-invalid` / `aria-describedby`, foco no primeiro campo inválido, sucesso só após `HTTP 201` |
| Admin | 20 contatos por página, mais recentes primeiro, busca, filtro por produto, mensagem completa, resposta por `mailto:`, copiar e-mail |
| Tema | Claro e escuro, segue o sistema por padrão, escolha salva aplicada antes do primeiro desenho |
| Fundo | Peças isométricas impressas camada por camada num canvas, até 30 fps, pausado com a aba oculta |

## Tecnologias utilizadas

| Camada | Tecnologias |
| --- | --- |
| Front-end | Angular 17.3 (standalone components, signals, Reactive Forms, Router), TypeScript 5.4, Tailwind CSS 3.4, ícones Lucide, fonte Inter self-hosted |
| Back-end | Python 3.12, Flask 3.0, Flask-SQLAlchemy / SQLAlchemy 2.0, Pydantic 2.6, Flask-Cors, Flask-Migrate (Alembic) |
| Banco | SQLite 3, chaves estrangeiras ativadas em toda conexão |
| Testes | pytest (API), Jasmine + Karma (front-end) |

## Arquitetura

```text
frontend/ (Angular)
  core/         config do site, modelos, serviços HTTP, estado compartilhado, layout
  shared/       utilitários
  features/     home (hero, vitrine, diferenciais), catálogo, contato, privacidade, admin

backend/ (Flask)
  routes/       produtos, contatos, contatos do admin, health check
  services/     regras de negócio e limite de envios
  schemas/      modelos Pydantic de entrada e saída
  models/       Produto e Contato (SQLAlchemy)
  errors        contrato único de erro, erros do Pydantic traduzidos por campo
  cli           init-db · seed-demo · backup-db · admin-token
  migrations/   Alembic
```

### Contrato da API (resumo)

| Método | Recurso | Finalidade |
| --- | --- | --- |
| `GET` | produtos | Produtos ativos, com filtros opcionais de busca e categoria |
| `GET` | produto por id | Um produto ativo; `404` para inexistente ou inativo |
| `POST` | contatos | Cria um pedido de orçamento; `201` em caso de sucesso |
| `GET` | contatos do admin | Contatos paginados com busca e filtro por produto; exige `Authorization: Bearer` |
| `GET` | health | Situação do serviço |

Todo erro segue o mesmo formato JSON, com mensagens por campo quando a validação falha.

### Modelo de dados

- **Produto**: nome, categoria, descrição, especificações técnicas, imagem e status (`ativo` / `inativo`).
- **Contato**: nome, e-mail, assunto, mensagem, produto opcional e data de envio.
- A chave estrangeira contato → produto usa `ON DELETE RESTRICT`: produtos com contatos são desativados, nunca excluídos.

## Minha contribuição

Projeto individual: identidade visual aplicada à página, front-end em Angular, API em Flask, modelo de dados, migrações, comandos de linha de comando, ilustrações geradas e testes.

## Desafios e aprendizados

**Proteger um formulário público.** Campo honeypot, limite de envios por IP, limite de tamanho do corpo, checagem do content-type, validação estrita com Pydantic (campos extras recusados), transação com rollback em caso de falha no banco, CORS restrito e logs sem dados pessoais.

**Área administrativa protegida por token.** O token é comparado em tempo constante, as tentativas inválidas são limitadas por IP (`429` após o limite) e ele fica só no `sessionStorage` da aba, nunca na URL. O log do admin registra apenas que houve uma consulta (página e total), nunca o conteúdo.

**Escopo pequeno de propósito.** Sem carrinho nem contas, o projeto ficou no que a marca precisava primeiro. O SQLite atende ao volume esperado, e a API já aceita filtros de busca e categoria para quando o catálogo crescer.

**Acessibilidade e movimento.** O carrossel segue o padrão do WAI-ARIA, o diálogo controla o foco, o formulário liga os erros aos campos e toda animação respeita `prefers-reduced-motion`.

### Limitações conhecidas

- A área administrativa só consulta contatos; os produtos são mantidos pelo banco.
- Um único token administrativo compartilhado, sem usuários individuais nem auditoria por pessoa.
- O limite de envios fica em memória: zera ao reiniciar e não é compartilhado entre processos.
- A busca do catálogo roda no cliente sobre a lista completa, adequada a dezenas ou centenas de itens.
- As imagens são ilustrações SVG geradas, não fotos.
- O aviso de privacidade é um texto-base e precisa ser revisado pelo responsável pelos dados.

## Resultados e próximos passos

- 94 testes automatizados: 55 na API (pytest) e 39 no front-end (Jasmine/Karma).
- Primeira versão construída em cerca de duas semanas.
- Verificação manual do fluxo completo catálogo → detalhes → orçamento, do comportamento com a API desligada do layout de 320 px a 1280 px sem rolagem horizontal e dos dois temas.

Próximos passos:

- trocar as ilustrações de demonstração por fotos reais;
- hospedar a API com armazenamento persistente, atrás de HTTPS;
- revisar o aviso de privacidade com o responsável pelos dados e definir um prazo de retenção para os contatos;
- usuários administrativos individuais com trilha de auditoria e um painel de gestão de produtos.

## Uso de inteligência artificial

Usei inteligência artificial como ferramenta de apoio no desenvolvimento: para comparar abordagens entre Angular e Flask, pesar trade-offs e revisar as minhas próprias ideias antes de me comprometer com elas. Ela funcionou como um parceiro de discussão, não como autora do projeto.

As decisões foram minhas: o problema, o escopo, a arquitetura e as regras partiram da minha análise e foram validados por mim. Cada sugestão foi avaliada, adaptada ou descartada conforme o que fazia sentido para o projeto, e entendo e sei explicar cada parte do que foi construído.

## Privacidade

Os dados e as imagens do catálogo são itens fictícios de demonstração. Registros de contato, tokens, arquivos de ambiente e bancos de dados nunca são versionados. Esta página descreve o projeto apenas em nível de arquitetura.
