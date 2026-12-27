# Dashboard Crypto Web3

Painel financeiro e de acompanhamento de ativos digitais construído com **Angular 22**, **Server-Side Rendering (SSR)** em Express 5 e autenticação **Web3** multi-carteira.

## Principais recursos

- **Conexão Web3 multi-carteira:** suporte a MetaMask, WalletConnect e Reown AppKit sobre Wagmi e Viem (`ethereum`, Polygon, Arbitrum).
- **Visualização de mercado:** gráficos financeiros com **ApexCharts** (`ng-apexcharts`) e **Chart.js**.
- **Notícias e configurações:** feed de notícias de cripto com fallback local e suporte opcional a chave da API CryptoCompare salva localmente no navegador.
- **SSR nativo:** renderização no servidor servida por Express 5.

## Estrutura do projeto

```text
src/
├── app/
│   ├── core/services/      # market-data, news, settings, web3-auth (+ specs)
│   └── features/
│       ├── dashboard/      # painel principal e gráficos
│       ├── news/           # feed de notícias
│       └── settings/       # preferências e API key opcional
├── app.routes.ts
└── server.ts               # servidor SSR Express 5
```

## Tecnologias

- Angular 22 & Angular SSR
- TypeScript & RxJS
- Wagmi, Viem, Reown AppKit, WalletConnect, MetaMask SDK
- ApexCharts & Chart.js
- Express 5

## Como executar localmente

```bash
# Instalar dependências
npm install

# Rodar em modo de desenvolvimento
npm start

# Build de produção (browser + server)
npm run build

# Servir versão SSR compilada
npm run serve:ssr:dashboard-crypto

# Rodar testes unitários
npm test
```

## Licença / Status

Projeto de estudo e portfólio desenvolvido por Lourenço Scopel Rosa (`@LOURENCOROSA`).
