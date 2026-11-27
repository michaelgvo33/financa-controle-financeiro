# Finança — Controle financeiro pessoal

Aplicação demonstrativa de controle financeiro pessoal, desenvolvida exclusivamente com **HTML5, CSS3, Bootstrap 5.3.3 e JavaScript puro**. Não utiliza React, TypeScript, frameworks adicionais ou servidor próprio.

## Funcionalidades

- Cadastro, edição e exclusão de receitas e despesas.
- Categorias específicas para entradas e saídas.
- Resumo de saldo, receitas, despesas e taxa de economia.
- Filtro por mês ou visualização de todos os períodos.
- Busca por descrição, categoria e observações.
- Filtros por tipo e categoria.
- Histórico ordenado por data, com visualização progressiva.
- Gráfico comparativo dos últimos seis meses, feito com CSS e JavaScript.
- Distribuição de despesas por categoria.
- Exportação de transações em CSV.
- Backup e restauração por arquivo JSON.
- Tema claro/escuro com preferência salva no navegador.
- Dados de exemplo para conhecer a interface.
- Migração automática dos dados da versão anterior (`financa-transactions-v1`).
- Layout adaptável a desktop, tablet e celular.

## Como executar

1. Extraia a pasta do projeto.
2. Abra `index.html` diretamente no navegador ou use a extensão Live Server no VS Code.
3. Para usar os recursos externos do Bootstrap, mantenha conexão com a internet (CSS, JavaScript e Bootstrap Icons são carregados por CDN).

Não é necessário instalar dependências ou executar um servidor Node.

## Estrutura

```text
financa/
├── index.html
├── css/
│   └── style.css
├── js/
│   └── script.js
└── README.md
```

## Privacidade e limitações

Este é um projeto de portfólio e demonstração. As transações são armazenadas no `localStorage` do navegador e não são enviadas para servidor, não sincronizam entre dispositivos e não possuem autenticação ou backup em nuvem. O armazenamento pode ser apagado pelo navegador. Use dados fictícios ou não sensíveis.

A aplicação não se conecta a bancos, não realiza pagamentos e não constitui serviço de aconselhamento financeiro.

## Tecnologias

- HTML5 semântico
- CSS3 (Grid, Flexbox, custom properties e media queries)
- Bootstrap 5.3.3
- Bootstrap Icons 1.11.3
- JavaScript ES6+
- Web Storage API (`localStorage`)

## Publicar no GitHub Pages

1. Crie um repositório público no GitHub.
2. Envie os arquivos desta pasta para a raiz do repositório.
3. Abra **Settings → Pages**.
4. Em **Build and deployment**, escolha **Deploy from a branch**.
5. Selecione a branch `main` e a pasta `/ (root)`.
6. Salve e aguarde a publicação.

Como o projeto é estático, não há etapa de build: `index.html` fica na raiz do repositório.