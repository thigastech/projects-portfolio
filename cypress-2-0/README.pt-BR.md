# Cypress 2.0

> Suíte de testes end-to-end das aplicações do CRECI-SP, construída com Cypress e executada no Azure DevOps.
> English: [README.md](README.md)

| | |
| --- | --- |
| **Categoria** | Automação de testes / CI |
| **Status** | Em evolução (etapas 1 a 3 concluídas, etapa 4 em andamento) |
| **Período** | set. 2026 – atual |
| **Papel** | Membro da equipe: reestruturação da suíte, pipeline e relatórios |
| **Código-fonte** | Repositório privado |

## Em destaque

**79** casos de teste · **31** arquivos de spec · **4** aplicações cobertas · **3/5** etapas do roadmap concluídas

- **Arquitetura de testes.** Specs por aplicação e funcionalidade, Custom Commands para login e navegação, fixtures para a massa de dados.
- **Execuções confiáveis.** Espera pelo estado da página no lugar de `wait()` fixo, seletores estáveis e cenários independentes da ordem.
- **CI e visibilidade.** Pipeline no Azure DevOps com variáveis secretas; cada execução publica no Discord um relatório com métricas e evidências.

## Visão geral

O Cypress 2.0 reestrutura, amplia e aprimora os testes automatizados das aplicações do CRECI-SP (Conselho Regional de Corretores de Imóveis do Estado de São Paulo). A suíte passou de validações básicas de acesso para fluxos completos e gera dados para a análise automatizada de cada execução.

```text
Testes automatizados → maior cobertura → relatórios → análise por IA → monitoramento contínuo
```

## Problema

| Área | Situação anterior | Objetivo |
| --- | --- | --- |
| Organização | Cada aplicação com uma estrutura própria | Um padrão de arquivos, cenários e pastas por aplicação |
| Cobertura | Na maior parte, conferir se as páginas abriam | Validar fluxos completos e regras de negócio |
| Reutilização | Etapas comuns repetidas entre specs | Custom Commands e funções compartilhadas |
| Confiabilidade | Esperas fixas e seletores frágeis | Seletores estáveis e espera pelo estado da página |
| Relatórios | Nenhuma visão consolidada da execução | Relatório automático entregue à equipe |

## Solução

### Princípios de teste

- **Separação por aplicação e funcionalidade.** Cada aplicação tem sua própria pasta de specs.
- **Cenários independentes.** Nenhuma spec depende da ordem de execução de outra.
- **Seletores estáveis.** Sem depender de classes ou posições voláteis.
- **Custom Commands** para etapas comuns, como autenticação e navegação.
- **Fixtures** para a massa de dados organizada.
- **Validações funcionais.** Conferir o resultado esperado, não só a existência de um elemento.
- **Mínimo de `wait()` fixos.** Elementos dinâmicos são tratados esperando por uma condição.
- **Evidências.** Screenshots e vídeos de cada falha.

### Credenciais

Os tokens de acesso nunca ficam no código:

- localmente, o Cypress lê os valores de um arquivo de ambiente ignorado pelo git; só um arquivo de exemplo, com valores vazios, é versionado;
- no pipeline, cada valor é uma **variável secreta** repassada ao Cypress com o prefixo `CYPRESS_`.

## Funcionalidades principais

| Aplicação | Cobertura atual |
| --- | --- |
| Site institucional | Principais páginas, navegação entre seções, links e elementos importantes, formulários |
| Portal imobiliário | Cadastro e edição de imóveis, validação de campos, seleção de características |
| EAD (Moodle) | Login e logout padronizados, principais fluxos de estudo, certificados |
| PTAM | Cenários por funcionalidade, validação de formulários e campos, navegação |
| Sistema interno de tramitação | Em integração numa branch dedicada |

### Relatórios

Cada execução envia um relatório consolidado com:

- total de testes, aprovados, reprovados e ignorados;
- taxa de sucesso e tempo de execução;
- principais falhas com screenshots e evidências;
- comparação com execuções anteriores.

## Tecnologias utilizadas

| Camada | Tecnologias |
| --- | --- |
| Testes | Cypress, JavaScript (ES6+), Mocha, Chai, Custom Commands, fixtures |
| CI/CD | Azure DevOps Pipelines, variáveis secretas |
| Relatórios | Discord, análise de falhas por IA (em andamento) |

## Arquitetura

```text
cypress/
├── e2e/                 specs organizadas por aplicação
│   ├── <aplicacao-a>/
│   ├── <aplicacao-b>/
│   └── ...
├── fixtures/            massa de dados por cenário
├── support/
│   ├── commands.js      Custom Commands reutilizáveis (login, navegação)
│   └── e2e.js           configuração global
└── reports/             saída das execuções usada no relatório consolidado
```

### Fluxo de execução

1. O pipeline do Azure DevOps inicia uma execução e repassa as variáveis secretas como variáveis de ambiente do Cypress.
2. O Cypress executa as specs de cada aplicação em modo headless, guardando screenshots e vídeos das falhas.
3. Os resultados de todas as specs são reunidos num único relatório.
4. O relatório é publicado no canal da equipe no Discord.
5. As falhas são classificadas automaticamente para apontar regressões e testes instáveis (etapa 4).

Localmente, a mesma suíte roda com `npx cypress open` (interativo) ou `npx cypress run` (headless).

## Minha contribuição

Este é um projeto em equipe dentro da área de TI do CRECI-SP. Minhas responsabilidades foram:

- reorganizar as specs por aplicação e funcionalidade, com um padrão único de nomes;
- escrever Custom Commands compartilhados para autenticação e navegação e levar a massa de dados para fixtures;
- tirar as credenciais do código (arquivo de exemplo, arquivo local ignorado, variáveis secretas no pipeline);
- integrar a suíte ao pipeline do Azure DevOps;
- montar o relatório consolidado entregue no Discord.

## Desafios e aprendizados

**Estabilidade antes de velocidade.** As esperas fixas eram a principal fonte de execuções instáveis. Esperar pelo estado da página e usar seletores que sobrevivem a mudanças de layout tornou os resultados confiáveis.

**Autenticação diferente em cada aplicação.** Tokens, o login próprio da plataforma de ensino e áreas administrativas funcionam de formas diferentes. Um Custom Command por aplicação tira essa complexidade das specs e separa a autenticação do cenário testado.

**Tornar os resultados visíveis.** Um relatório publicado onde a equipe já conversa é lido; um log de pipeline raramente é. O custo é uma integração a mais para manter.

**Crescer sem quebrar.** Novas aplicações são desenvolvidas numa branch dedicada, com estrutura compatível, e entram aos poucos depois de validadas.

## Resultados e próximos passos

- 79 casos de teste em 31 arquivos de spec, cobrindo 4 aplicações.
- Etapas 1 (reestruturação), 2 (expansão) e 3 (relatórios) do roadmap concluídas.

| Etapa | Escopo | Status |
| --- | --- | --- |
| 1 · Reestruturação | Organização, padronização, separação por aplicação, novos cenários | Concluída |
| 2 · Expansão | Cobertura funcional, estabilidade, Custom Commands, regras de negócio | Concluída |
| 3 · Relatórios | Coleta automática, relatório consolidado, evidências, envio pelo Discord | Concluída |
| 4 · Inteligência artificial | Classificação e análise das execuções | Em andamento |
| 5 · Nova aplicação | Integrar o sistema interno de tramitação | Em andamento |

Próximos passos planejados:

- resumos das execuções gerados por IA e sugestões de novos cenários, com base no histórico;
- detecção de links quebrados e testes de responsividade no site institucional;
- fluxos completos de criação, edição e exclusão para todos os tipos de imóvel no portal;
- conteúdos de cursos e estados de conclusão na plataforma de ensino.

## Uso de inteligência artificial

Usei inteligência artificial como ferramenta de apoio no desenvolvimento: para comparar estratégias de teste, pesar trade-offs na organização da suíte e revisar as minhas próprias ideias antes de me comprometer com elas. Ela funcionou como um parceiro de discussão, não como autora do projeto.

Nas partes sob minha responsabilidade, as decisões foram minhas: a estrutura da suíte, a estratégia de testes, o pipeline e os relatórios partiram da minha análise e foram validados por mim junto à equipe. Cada sugestão foi avaliada, adaptada ou descartada conforme o que fazia sentido para o projeto, e entendo e sei explicar cada parte do que foi construído.

## Privacidade

Este projeto faz parte do trabalho de testes do CRECI-SP e está publicado aqui apenas em nível descritivo. URLs das aplicações, tokens de acesso, nomes de usuários, contas e massas de teste, logotipos e a configuração do pipeline não são publicados. Sistemas internos são descritos pela função, e não pelo nome.
