# MinhaEscala

> Escalas, repertórios e disponibilidade da equipe de louvor num só lugar. App mobile-first em React sobre o Supabase.
> English: [README.md](README.md)

| | |
| --- | --- |
| **Categoria** | Aplicação web mobile-first |
| **Status** | Em desenvolvimento |
| **Período** | out. 2026 – atual |
| **Papel** | Desenvolvimento individual |
| **Código-fonte** | Repositório privado |

## Em destaque

**3** perfis de acesso · **6** migrações versionadas · **100%** das tabelas com RLS · **2** ambientes: produção e staging

- **Autorização no banco.** Row Level Security com uma policy por ação e perfil, testada com usuários simulados de cada perfil, de fora da equipe e sem login.
- **Dados consistentes.** Evento, equipe e repertório gravados numa única transação, com interface otimista que volta atrás se o banco recusar.
- **Operação segura.** Chave privilegiada só dentro de uma Edge Function; CSP e sem sourcemaps em produção; varredura de segredos no CI; staging antes da produção.

## Visão geral

O MinhaEscala organiza o dia a dia de um ministério de louvor: quem serve em cada culto, quais músicas entram no repertório e em que tom, e quem está disponível no mês. Funciona no celular e no computador, e as mudanças aparecem em tempo real para toda a equipe.

O front-end é uma SPA em React. O back-end é o Supabase (PostgreSQL, Auth, Realtime e Edge Functions). As regras de acesso ficam **no banco**, com Row Level Security: o app só esconde o que a pessoa não pode fazer, e o banco recusa qualquer tentativa por fora.

## Problema

As escalas, os repertórios, os tons das músicas e a disponibilidade da equipe de louvor ficavam espalhados entre mensagens e anotações separadas. Havia a necessidade de organizar melhor essas informações e reunir tudo num só lugar, e foi daí que surgiu a ideia do projeto.

## Solução

- Uma única fonte de dados, com atualização em tempo real em todos os dispositivos conectados.
- Três perfis garantidos pelo banco, e não só pela interface.
- Contas criadas pelo administrador, sem cadastro aberto.
- Uma importação que leva os dados do protótipo para o banco com segurança.

## Funcionalidades principais

| Funcionalidade | Descrição |
| --- | --- |
| Escalas e eventos | Cultos, ensaios, conferências, vigílias e eventos especiais, com lead, equipe e função de cada pessoa |
| Repertório | Músicas por evento com tom e marcação de música nova; até quatro louvores nos cultos de fim de semana |
| Biblioteca de músicas | Título, artista, tom padrão, link de referência e observações |
| Participação | Cada integrante confirma ou recusa a própria escala; a coordenação acompanha |
| Disponibilidade mensal | Integrantes marcam os fins de semana em que podem servir; a coordenação vê o quadro da equipe |
| Notificações | Escala atualizada, pedido de disponibilidade, todos responderam |
| Tempo real | Alterações feitas por uma pessoa aparecem na hora para as outras |
| Contas gerenciadas | Senha temporária criada pelo admin; nova senha obrigatória no primeiro acesso |
| Importação do protótipo | Acrescenta ao banco os dados do navegador, sem duplicar nem sobrescrever |

### Matriz de permissões

| Ação | Integrante | Coordenador | Admin master |
| --- | :-: | :-: | :-: |
| Ver escalas, músicas e equipe | ✔ | ✔ | ✔ |
| Confirmar a própria participação e enviar disponibilidade | ✔ | ✔ | ✔ |
| Alterar a participação de outros, criar e editar escalas e repertórios | | ✔ | ✔ |
| Cadastrar e editar músicas e integrantes | | ✔ | ✔ |
| Excluir músicas e remover integrantes | | | ✔ |
| Criar acessos, redefinir senhas, definir coordenadores, importar dados | | | ✔ |

## Tecnologias utilizadas

| Camada | Tecnologias |
| --- | --- |
| Front-end | React 18, TypeScript 5.6, Vite 6, Tailwind CSS 4, ícones Lucide |
| Back-end e dados | Supabase: PostgreSQL, Auth, Realtime, Edge Functions |
| Qualidade | GitHub Actions (checagem de tipos, build, `npm audit`, gitleaks), Dependabot |

## Arquitetura

```text
Navegador
  Telas e componentes         → nunca falam com o banco
  Estado do app (lib)         → sessão, dados, permissões, notificações
  Camada de dados (data)      → a única camada que fala com o Supabase
        │  PostgREST + RLS        leituras e gravações
        │  Realtime               recarrega quando outra pessoa muda algo
        │  Auth                   login
        └─ Edge Function          gestão de contas (usa a chave privilegiada)
PostgreSQL
  Migrações versionadas, RLS, triggers, funções
```

### Camada de dados

- **Repositório**: todas as leituras e gravações, com erros traduzidos para o usuário em português.
- **Mappers**: convertem as linhas do banco nos tipos do app (enums, fuso horário, payloads).
- **Realtime**: recarrega os dados quando outra pessoa muda algo.
- **Importação**: valida e acrescenta os dados do protótipo salvos no navegador.
- **Tipos gerados**: tipos TypeScript gerados a partir do schema do banco.

### Decisões principais

- **Regras no banco.** Políticas RLS, triggers e funções garantem as permissões; o front-end nunca é a única barreira.
- **Escrita atômica.** Um evento, sua equipe e seu repertório são gravados numa única transação por uma função do banco.
- **Atualização otimista.** A tela muda na hora; se o banco recusar, ela volta ao estado salvo e mostra o motivo.
- **Segredos fora do navegador.** Só a Edge Function de contas usa a chave privilegiada.

### Ambientes

| Ambiente | Branch | Finalidade |
| --- | --- | --- |
| Produção | `main` | Recebe mudanças só por pull request |
| Staging | `develop` | Trabalho do dia a dia, testado contra um banco separado |

Os dois ambientes recebem as mesmas migrações e funções. O staging também é o destino das cópias de backup.

### Histórico de migrações

| Migração | Conteúdo |
| --- | --- |
| Modelo de acesso | Equipes, perfis, owners e funções auxiliares de autorização |
| Schema do domínio | Integrantes, funções, músicas, escalas, repertório e RLS base |
| Índices e limpeza de policies | Índices das chaves estrangeiras e uma policy por ação |
| Alinhamento do MVP | Participação, disponibilidade, notificações, regras do admin, gravação atômica e Realtime |
| Endurecimento de permissões | Remove da API as funções que visitantes não devem chamar |
| Contas gerenciadas pelo admin | Marca de senha temporária, alterável só pelo servidor |

## Minha contribuição

Projeto individual, do protótipo no navegador à versão com banco real:

- interface mobile-first, adaptada a monitores wide sem rolagem horizontal;
- modelo de dados, migrações, políticas de RLS, triggers e funções;
- camada de dados, mappers e atualização em tempo real;
- Edge Function de gestão de contas e fluxo de primeiro acesso;
- CI, ambientes e fluxo de trabalho de desenvolvimento.

## Desafios e aprendizados

**Segurança no banco.** RLS em todas as tabelas, com uma policy por ação, testado com usuários simulados de cada perfil, de fora da equipe e sem login. Visitantes sem sessão não têm permissão em nenhuma tabela nem função. Só o admin master altera o perfil ou o vínculo de conta de um integrante, o que é garantido por um trigger. Funções privilegiadas usam `search_path` fixo e checagem de permissão explícita.

**Nada de escala salva pela metade.** Gravar evento, equipe e repertório numa única transação levou parte da lógica para o SQL, mas eliminou uma classe inteira de estados inconsistentes.

**Falhar diante de configuração errada.** O app se recusa a iniciar com uma chave secreta, o build de produção tem Content Security Policy e não tem sourcemaps, e o CI procura segredos vazados em todo push.

**Contas sem e-mail.** Não há cadastro aberto nem recuperação por e-mail. O administrador cria o acesso com uma senha temporária mostrada uma única vez; no primeiro acesso a pessoa precisa definir uma senha diferente. Remover o acesso apaga a conta, mas mantém o cadastro do integrante e suas escalas.

**Importação e carga inicial idempotentes.** As duas usam um identificador legado, então rodar de novo não muda nada e nunca sobrescreve edições feitas no app.

## Resultados e próximos passos

- 3 perfis de acesso, 6 migrações versionadas e RLS em todas as tabelas.
- Ambientes de produção e staging, com pull request como único caminho para a produção.
- CI em todo push e pull request; alertas e correções de segurança do Dependabot.

Próximos passos:

- levar o app para toda a equipe;
- ligar a proteção contra senhas vazadas quando o app for para uso amplo;
- automatizar a cópia de backup da produção para o staging, hoje feita manualmente.

## Uso de inteligência artificial

Usei inteligência artificial como ferramenta de apoio no desenvolvimento: para comparar opções, pesar trade-offs no modelo de dados e nas regras de acesso e questionar as minhas próprias ideias antes de me comprometer com elas. Ela funcionou como um parceiro de discussão, não como autora do projeto.

As decisões foram minhas: o problema, o escopo, a arquitetura e as regras partiram da minha análise e foram validados por mim. Cada sugestão foi avaliada, adaptada ou descartada conforme o que fazia sentido para o projeto, e entendo e sei explicar cada parte do que foi construído.

## Privacidade

Nomes de integrantes, listas de músicas, a identificação da igreja, identificadores do banco, chaves e configuração de ambiente ficam no repositório privado e não são publicados aqui. Dumps do banco nunca são versionados, porque contêm dados pessoais.
