# Finança | Controle financeiro pessoal

Aplicação de controle financeiro pessoal feita com **HTML, CSS, Bootstrap 5 e JavaScript puro**, sem frameworks nem servidor. Registra receitas e despesas, mostra o saldo do mês e organiza os gastos por categoria.

**[Acessar o site](https://michaelgvo33.github.io/financa-controle-financeiro/)**

![Prévia do Finança no computador e no celular](img/preview.webp)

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

```bash
git clone https://github.com/michaelgvo33/financa-controle-financeiro.git
```

Depois, abra o `index.html` no navegador ou use a extensão Live Server do VS Code. Não é preciso instalar nada. O Bootstrap e os ícones são carregados por CDN, então é necessário estar conectado à internet.

## Estrutura

```text
financa-controle-financeiro/
├── index.html
├── css/
│   └── style.css
├── js/
│   └── script.js
├── img/
│   └── preview.webp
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

---

Desenvolvido por **Michael Gouveia** · [LinkedIn](https://www.linkedin.com/in/michael-gouveiia/) · [Portfólio](https://michaelgvo33.github.io)
