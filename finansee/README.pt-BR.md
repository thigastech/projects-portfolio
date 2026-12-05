# Finansee

> Controle financeiro pessoal. Aplicação web para um grupo selecionado de usuários, feita com Next.js e Supabase.
> English: [README.md](README.md)

| | |
| --- | --- |
| **Categoria** | Aplicação web full-stack |
| **Status** | Em produção (v1.2) |
| **Período** | nov. – dez. 2026 |
| **Papel** | Desenvolvimento individual |
| **Código-fonte** | Repositório privado |

## Em destaque

**290** testes automatizados em 15 suítes · **13** migrações versionadas do banco · **100%** das tabelas com RLS forçado · **~3** semanas do MVP à produção

- **Segurança como prioridade.** Toda alteração é revisada e testada quanto à segurança, tendo o OWASP Top 10 como referência.
- **Arquitetura em camadas.** Cada camada tem uma única responsabilidade e só conhece a camada abaixo.
- **Disciplina de entrega.** Lint, tipos, testes, auditoria de dependências e build a cada push; versionamento semântico, Conventional Commits e changelog.

## Visão geral

O Finansee permite que um grupo selecionado de usuários organize as finanças pessoais num só lugar: lançamentos, contas recorrentes, cartões, metas e relatórios. Cada pessoa tem uma única conta consolidada, com **saldo efetivo** e **saldo projetado** em cada mês. Não há cadastro público; as contas só são criadas por convite do administrador.

## Problema

As finanças pessoais ficam espalhadas: o que foi pago, o que vai vencer, contas recorrentes, cartões e metas. O objetivo era reunir tudo num só lugar.

## Solução

- **Uma conta, um saldo.** O cartão é uma identificação no lançamento, não um saldo à parte.
- **Status e competência.** Todo lançamento é `pending` (pendente), `settled` (efetivado) ou `canceled` (cancelado) e pertence a um mês. Cancelados não entram em nenhum indicador.
- **API REST própria.** As telas chamam um cliente tipado; a API valida a entrada, confere a sessão e grava no PostgreSQL.
- **Defesa no banco.** Row Level Security ligado e forçado em todas as tabelas, e as consultas financeiras rodam com o token do próprio usuário.

## Funcionalidades principais

| Área | O que faz |
| --- | --- |
| Visão geral | Saldo efetivo e projetado, receitas × despesas, vencimentos, alertas |
| Lançamentos | Filtros, busca, duplicar, lixeira com restauração, exportação CSV |
| Recorrências | Regras diárias, semanais, mensais ou anuais com intervalo, pausa e histórico |
| Cartões | Crédito (limite, fechamento, vencimento) e débito; cor e ícone personalizáveis |
| Metas | Depósitos e retiradas, prazo opcional, depósito mínimo mensal, previsão de conclusão |
| Relatórios | Alertas da Saúde do mês, categorias, evolução mensal, exportação |
| Administração | Convites, acesso de usuários, configurações da instância, auditoria, observabilidade |
| Privacidade | Termo aceito no primeiro acesso, página de privacidade, opção de apagar os próprios dados |

### Regras de negócio

- **Saldo efetivo** = saldo inicial + receitas efetivadas − despesas efetivadas.
- **Saldo projetado** = saldo efetivo + receitas pendentes − despesas pendentes (sempre rotulado como projeção).
- **Resultado do período** = receitas efetivadas − despesas efetivadas na competência.
- **Mínimo mensal da meta** = (alvo − guardado) ÷ depósitos restantes, arredondado **para cima** ao centavo: depositar o mínimo sempre alcança o alvo.
- **Saúde do mês** compara o mês com os três anteriores e com as recorrências ativas, com limiares centralizados num único objeto de configuração (por exemplo: categoria acima de 30% da renda, compromissos fixos acima de 50%).

## Tecnologias utilizadas

| Camada | Tecnologias |
| --- | --- |
| Interface | Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4, shadcn/ui, Recharts |
| Formulários e validação | React Hook Form, Zod (os mesmos schemas no formulário e na API) |
| Dados | Supabase: PostgreSQL com RLS, Supabase Auth |
| Qualidade | Vitest, ESLint, GitHub Actions, Dependabot |
| Hospedagem | Vercel |

## Arquitetura

Front-end e API ficam no mesmo projeto Next.js. Cada camada só conhece a de baixo:

```text
Telas          componentes React       → chamam só o cliente tipado da API
API            route handler /api/v1   → roteador, sessão, CSRF, regras de acesso, erros
Serviços       auth, admin, finanças   → orquestram cada caso de uso
Domínio        funções puras           → regras de negócio, compartilhadas com as telas
Dados          contrato de dados       → driver Supabase ou driver em memória
Banco          PostgreSQL              → tabelas, CHECKs, RLS, funções
```

### Fluxo de uma requisição

1. A tela chama um método do cliente tipado da API.
2. A API confere a origem da requisição (CSRF), o tamanho e o tipo do corpo e carrega a sessão do cookie `HttpOnly`.
3. A entrada é validada com o mesmo schema Zod do formulário; campos desconhecidos são recusados.
4. Um serviço aplica as regras de domínio e pede as mudanças à camada de dados.
5. As mudanças financeiras viram um diff por linha gravado numa única transação no banco.
6. Erros do banco são traduzidos em mensagens genéricas; detalhes internos nunca chegam ao cliente.

### Drivers de dados

Os dois drivers implementam o mesmo contrato tipado:

- **Supabase** (produção): consultas parametrizadas via PostgREST e funções do banco com parâmetros tipados. Nenhum SQL é montado com texto.
- **Memória** (desenvolvimento, testes e prévias): contas de demonstração com dados de exemplo, para o app rodar sem nenhuma chave.

## Minha contribuição

Projeto individual, cobrindo:

- escopo do produto e regras de negócio;
- direção visual, interface, animações e a mascote Vee (SVG com várias expressões);
- arquitetura em camadas, API REST e cliente tipado;
- esquema do banco, migrações e políticas de RLS;
- revisão de segurança baseada no OWASP Top 10;
- testes automatizados, pipeline de CI, versionamento e changelog.

## Desafios e aprendizados

**Dinheiro exato.** O app trabalha com centavos inteiros e o banco guarda `NUMERIC(14,2)`. A conversão acontece só na camada de dados, o que mantém o ponto flutuante fora de todos os cálculos.

**Recorrências idempotentes.** Cada ocorrência tem a chave `regra:data` e cada regra tem um cursor `generatedUntil`. Rodar o gerador de novo não duplica lançamentos, ocorrências apagadas não voltam e editar a regra não reescreve o histórico.

**Limites que sobrevivem ao serverless.** Os limites de tentativas (por conta + IP, por IP e um teto por conta) ficam no banco, porque contadores em memória não são compartilhados entre instâncias serverless. O custo é fazer algumas consultas a mais por requisição.

**Sessão sem segredos no navegador.** O cookie de sessão é `HttpOnly`, `Secure` e usa o prefixo `__Host-` em produção. O servidor guarda só o SHA-256 do token; links de convite e de redefinição também ficam só em hash. Trocar ou redefinir a senha, ou desativar a conta, encerra todas as sessões abertas.

**Páginas privadas protegidas no servidor.** Antes de entregar qualquer página da área logada, a sessão é conferida no servidor; sem ela, o visitante vai para o login, e a área administrativa só abre para o owner.

## Resultados e próximos passos

- 290 testes automatizados em 15 suítes, incluindo isolamento entre usuários em todas as rotas e testes de RLS no banco.
- 13 migrações versionadas; RLS forçado em 100% das tabelas.
- MVP iniciado em 13/11/2026; em produção em 02/12/2026.
- CI a cada push e pull request: instalação, lint, checagem de tipos, testes, auditoria e build.

Próximos passos planejados:

- enviar convites e links de redefinição de senha por e-mail;
- orçamentos por categoria com alertas;
- faturas do cartão de crédito e parcelamentos;
- importação de extrato (OFX/CSV) com sugestão de categoria;
- testes de interface com Playwright e auditoria de acessibilidade WCAG AA.

## Uso de inteligência artificial

Usei inteligência artificial como ferramenta de apoio na fase de planejamento: para comparar opções de stack, pesar trade-offs e questionar as minhas próprias ideias antes de me comprometer com elas. Ela funcionou como um parceiro de discussão, não como autora do projeto.

As decisões foram minhas: o problema, o escopo, a arquitetura e as regras partiram da minha análise e foram validados por mim. Cada sugestão foi avaliada, adaptada ou descartada conforme o que fazia sentido para o projeto, e entendo e sei explicar cada parte do que foi construído.

## Privacidade

Esta página descreve o projeto em nível de arquitetura. O código-fonte, a configuração de ambiente, os identificadores do banco, as URLs internas e quaisquer dados reais de usuários ficam no repositório privado e não são publicados aqui. O próprio app recomenda apenas o controle manual: ele nunca pede número de cartão, conta bancária ou senha de banco.
