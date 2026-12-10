# Etapa 08 — Interface React

## Escolha da tecnologia

A interface foi migrada para **React 19 com Vite 8**. React atende aos requisitos de componentes reutilizáveis e estado compartilhado; Vite oferece servidor de desenvolvimento com atualização rápida e produz arquivos estáticos que o servidor Node já existente pode entregar. O backend HTTP, a API REST e o SQLite continuam sendo os responsáveis pela persistência.

## Organização

```text
frontend/
  index.html
  vite.config.mjs
  vitest.config.mjs
  src/
    App.jsx
    main.jsx
    components/
      ClientForm.jsx
      Feedback.jsx
      ClientsPage.jsx
      ConfirmModal.jsx
      ProjectCard.jsx
      ProjectDetails.jsx
      ProjectForm.jsx
      Stat.jsx
    services/api.js
    utils/telefone.js
    styles.css
    App.test.jsx
    App.api.integration.test.jsx
    components/ClientForm.test.jsx
    Resumo.test.jsx
```

`main.jsx` monta o React no elemento raiz. `App.jsx` compõe a navegação entre projetos e clientes, controla os dados carregados e abre formulários, detalhes e confirmações. `ProjectCard`, `StatusBadge`, `ProjectDetails`, `ClientsPage`, `ConfirmModal`, `Stat`, `Modal`, `Loading`, `Feedback`, `ProjectForm` e `ClientForm` isolam elementos que aparecem em mais de um fluxo ou têm uma responsabilidade visual clara.

Os dados compartilhados ficam no componente `App`: `useReducer` atualiza projetos, clientes, carregamento, erro e operações; `useState` controla filtros, tela e modal; `useEffect` carrega os dados iniciais e `useMemo` calcula os filtros e indicadores. O estado dos campos e a prevenção de envios duplicados ficam nos próprios formulários. O componente pai envia valores e ações por props; assim, formulários e cards não precisam conhecer diretamente a tela inteira.

## API e persistência

As chamadas HTTP estão centralizadas em `frontend/src/services/api.js`. A camada usa `fetch`, interpreta o formato real `{ dados: ... }`, trata exclusões `204` sem corpo e converte as respostas `{ erro: ... }` em mensagens apresentáveis. As rotas utilizadas são:

* `GET /api/projetos` e `GET /api/clientes` para preencher a interface e os campos de associação; `GET /api/projetos/:id` ao abrir os detalhes;
* `POST`, `PUT` e `DELETE /api/projetos/:id` para o ciclo de vida de projetos;
* `POST`, `PUT` e `DELETE /api/clientes/:id` para manter os cadastros de clientes.

O formulário de projeto envia `titulo`, `clienteId`, `ambiente`, `descricao` e o código de status usado pelo servidor (`orcamento`, `aprovado`, `producao`, `pronto`, `entregue`). O nome do cliente, a data de criação e o rótulo do status são apresentados a partir da resposta da API. Nenhum dado de projeto é salvo em `localStorage`; o SQLite continua sendo a fonte persistente.

Após criar, editar ou excluir, a aplicação consulta novamente projetos e clientes. Isso atualiza cards, contadores, listas e vínculos com a resposta mais recente do servidor. A exclusão abre confirmação. Se houver erro de rede ou validação, o formulário mantém os valores digitados e oferece mensagem para nova tentativa. Clientes vinculados a projetos continuam sujeitos à proteção de integridade da API/SQLite.

## Resumo no topo da tela de projetos

O topo mostra cinco indicadores clicáveis: **Em andamento** (aprovado + em produção + pronto), **Orçamento**, **Aprovado**, **Em produção** e **Pronto para entrega**, este último destacado por cor quando há projetos esperando entrega. Os números somam corretamente e cada indicador funciona como filtro da lista (clicar de novo limpa o filtro). Os projetos entregues aparecem em uma linha discreta com o botão "Ver entregues". O filtro "Em andamento" também existe na caixa de seleção.

## Telefone com máscara

O campo de telefone do cliente usa `formatarTelefone` e `proximoTelefone` (`frontend/src/utils/telefone.js`). O usuário digita só números e o campo já mostra `(00) 00000-0000` (celular) ou `(00) 0000-0000` (fixo), limitado a 11 dígitos. Colagens com `+55` ou símbolos são normalizadas e o Backspace apaga normalmente sobre `(`, `)`, espaço e `-`. O formato enviado continua o aceito pela API. A página legada em `src/` recebeu a mesma máscara.

## Componentes compartilhados

* `ProjectCard` e `StatusBadge`: resumo do projeto e situação atual;
* `ProjectDetails`, `ClientsPage`, `ConfirmModal` e `Stat`: detalhes (carregados por `GET /api/projetos/:id`), lista de clientes, confirmação de exclusão (projetos e clientes, com botão bloqueado durante a operação) e indicador numérico;
* `Modal`: janela acessível para detalhes, edição, cadastro e confirmação;
* `Loading` e `Feedback`: carregamento, sucesso/erro e opção de tentar novamente;
* `ProjectForm` e `ClientForm`: campos controlados, validação e bloqueio durante o envio;
* `App`: comunica os componentes pelas props e atualiza o estado a partir das operações da API.

## Instalação, execução e testes

Requisito: Node.js 22 ou superior e npm. Na raiz do projeto:

```bash
npm ci
```

Desenvolvimento: inicie a API em um terminal e o Vite em outro:

```bash
npm start
npm run dev
```

Abra `http://localhost:5173`. O proxy do Vite envia `/api` ao servidor Node em `http://localhost:3000`.

Produção:

```bash
npm run build
npm start
```

Abra `http://localhost:3000`. O Node serve `frontend/dist/` quando o build existe, e continua roteando `/api/*` ao controlador atual. As páginas legadas permanecem em `src/` como histórico das etapas anteriores, mas as quatro páginas estáticas de detalhes (`projeto-*.html`), que traziam clientes e projetos escritos direto no HTML, foram removidas: todo cliente e projeto vem agora da API e do SQLite, e pode ser editado ou excluído. Para validar:

```bash
npm test
npm run test:frontend
```

`npm test` executa a suíte já existente de API/SQLite usando bancos temporários. `npm run test:frontend` exercita fluxos de interface com API simulada e também inicia o servidor real numa porta temporária para percorrer o CRUD React e consultar diretamente o SQLite de teste. Nenhum dos comandos de instalação, build ou teste exige restaurar o banco incluído. Não execute `npm run resetar` se quiser manter cadastros locais.

## Verificações realizadas

Na implementação, foram executados o build de produção, nove testes React (jornada de projetos, recuperação após falha de rede, CRUD de clientes, jornada com API/SQLite reais e quatro testes da máscara de telefone e um do resumo de projetos), e a suíte anterior de API/SQLite. A integração real confirma a criação, edição, detalhe e exclusão pela interface, verificando cada alteração no banco temporário. A suíte de API também verifica validações, relacionamentos, rotas estáticas e persistência após reinício. O arquivo SQLite entregue foi preservado byte a byte em relação à cópia de Etapa 07.
