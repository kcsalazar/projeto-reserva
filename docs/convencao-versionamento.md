# Convenção de versionamento — UniReserva

- **Repositório:** [`https://github.com/kcsalazar/projeto-reserva`](https://github.com/kcsalazar/projeto-reserva)
- **Acesso:** a administração do repositório é da proprietária. Os integrantes usam suas contas para publicar suas mudanças. A equipe confirma o acesso do professor antes do envio.
- **Branches:**
  - `main`: Branch principal e estável do projeto. Só recebe código via Pull Request aprovado e com CI verde.
  - `entrega-parcial-01`: Branch oficial da Entrega Parcial 01 contendo todo o planejamento, especificação, ADRs, plano de testes, CI e configuração dos agentes.
  - `entrega-final`: versão preparada para a revisão final, com o sistema, testes e documentos reunidos.
  - Branches de tarefa saem da versão atualizada da branch-alvo.
  - `feat/US-XX-descricao-curta`: Branches de desenvolvimento de histórias de usuário do backlog (ex.: `feat/US-01-cadastro-recursos`, `feat/US-04-strategy-validacao`).
  - `fix/descricao-curta` ou `refactor/descricao-curta`: Branches para correção de defeitos ou refatoração de code smells identificados na revisão.
- **Fusão (Merge):**
  - Todo código é integrado na `main` exclusivamente por **Pull Request (PR)**.
  - É obrigatória a **revisão humana** por pelo menos **1 integrante do grupo diferente do autor do PR**, preenchendo o checklist de `.github/pull_request_template.md`.
  - Nenhum integrante pode aprovar e fazer merge do próprio Pull Request sem revisão de um colega.
  - Um integrante com permissão integra depois da aprovação do revisor e do CI verde. Ao usar um commit de merge, os commits individuais permanecem no histórico.
- **Teste e lint antes de integrar:**
  - Antes de abrir ou aprovar qualquer PR, o autor deve executar localmente `npm run lint` e `npm test`.
  - O merge só é permitido quando o workflow `.github/workflows/ci.yml` do GitHub Actions estiver com status **aprovado (verde)** no Pull Request.
- **Commits:**
  - Seguiremos o padrão **Conventional Commits** em português, com mensagens curtas e descritivas referenciando a história ou requisito quando aplicável:
    - `feat(US-01): implementa cadastro e listagem de recursos`
    - `test(US-04): adiciona testes unitarios para strategies de validacao`
    - `refactor(reserva): extrai verificacao de sobreposicao de horario`
    - `docs(adr): documenta escolha do padrao strategy no ADR-002`
    - `ci(node): configura pipeline de lint e testes no github actions`

## Responsabilidade pelo código integrado

O agente propõe. O grupo revisa, decide e responde pelo código integrado. A aprovação e o merge dependem de revisão humana.

## Contribuições e revisão

- **Karoline Carvalho Salazar:** planejamento e documentação inicial, incluindo o índice e o README. [Commit do README](https://github.com/kcsalazar/projeto-reserva/commit/4a0e6b4).
- **Felipe Vieira da Rosa:** ligação do ADR-001 com RNF-01 e RNF-04 e documentação das desvantagens do estilo. [PR #3](https://github.com/kcsalazar/projeto-reserva/pull/3).
- **[Eduardo Marcelo Plovas (`@EduardoMarceloPlovas`)](https://github.com/EduardoMarceloPlovas)**
  - **Planejamento e testes.** Adicionou a mini-spec de criação de reservas, atualizou o índice da Entrega Parcial 01 e documentou os critérios de aceitação de US-01, US-02 e US-04, incluindo o cenário de desempenho do RNF-01. [PR da mini-spec](https://github.com/kcsalazar/projeto-reserva/pull/1) · [PR dos critérios](https://github.com/kcsalazar/projeto-reserva/pull/2) · [Integração na `main`](https://github.com/kcsalazar/projeto-reserva/pull/7).
  - **Back-end e histórico de alterações.** Conduziu, com apoio do Codex, o desenvolvimento do núcleo de recursos e reservas, incluindo disponibilidade, conflitos de horário, cancelamento, consultas, políticas Strategy e testes. Publicou a feature de histórico, que registra autor, data e alterações na criação, edição e exclusão de recursos e reservas. [PR do histórico](https://github.com/kcsalazar/projeto-reserva/pull/5) · [Testes do histórico](../test/historico.test.js) · [Análise de impacto e estimativa](mudanca-surpresa-historico.md).
  - **Front-end e demonstração.** Conduziu, com apoio do Codex, a criação da interface web, os filtros da agenda e a modernização do painel inicial. Publicou a interface e confirmou sua execução no Windows. [PR da interface web](https://github.com/kcsalazar/projeto-reserva/pull/6) · [PR do painel inicial](https://github.com/kcsalazar/projeto-reserva/pull/9).
  - **Integração e entrega final.** Abriu os PRs de integração com sua conta e conduziu a consolidação das correções da rubrica, da documentação, das evidências de teste e do uso de agentes. Os commits gerados pelo Codex e a participação de Eduardo estão identificados no [registro de IA](registro-ia.md). [PR da consolidação](https://github.com/kcsalazar/projeto-reserva/pull/8) · [Merge da entrega final](https://github.com/kcsalazar/projeto-reserva/commit/bbac9de).
- **Fernando Miguel Lewitzki Stoppa e Nickolas Rodrigues Cabral:** contribuições individuais ainda precisam ser vinculadas a commits ou PRs assinados por suas contas. A descrição dos papéis no README registra responsabilidades, e a evidência de cada entrega fica no Git.

Cada integrante revisa e comita sua própria parte. O PR da versão final deve registrar o parecer de um colega e o resultado do CI. A tabela de uso de IA identifica as alterações geradas com auxílio de agente.

A versão final foi integrada à `main` pelo [PR #9](https://github.com/kcsalazar/projeto-reserva/pull/9). O [GitHub Actions](https://github.com/kcsalazar/projeto-reserva/actions/runs/47012050127) registra a execução do lint e dos testes no commit de integração.

## Resolução de problemas

- **Se duas pessoas alterarem o mesmo trecho (Conflito de Merge):**
  1. O autor do Pull Request atualiza sua branch local trazendo as alterações mais recentes da `main` (`git fetch origin` e `git merge origin/main`).
  2. Os dois integrantes que editaram o mesmo arquivo conversam para alinhar qual decisão de código deve prevalecer, mantendo a conformidade com os ADRs e com `specs/requisitos.md`.
  3. Após resolver os marcadores de conflito (`<<<<<<<`, `=======`, `>>>>>>>`), executam-se novamente `npm run lint` e `npm test` antes de enviar o commit de resolução para o PR.
- **Se o build quebrar na branch principal (`main`):**
  1. A correção da `main` passa a ser a prioridade máxima do grupo: nenhum novo PR é integrado enquanto a `main` estiver vermelha.
  2. O Scrum Master e o autor do último merge identificam imediatamente o commit causador na aba *Actions* do GitHub.
  3. Caso a correção seja simples (até 15 minutos), abre-se imediatamente uma branch `fix/corrige-build-main` com PR revisado. Caso contrário, reverte-se o PR problemático (`git revert`) para restaurar o estado verde da `main` enquanto o ajuste é feito em branch separada.
