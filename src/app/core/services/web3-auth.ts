import { Injectable, computed, signal } from '@angular/core';
import { createAppKit } from '@reown/appkit';
import { WagmiAdapter } from '@reown/appkit-adapter-wagmi';
import { mainnet, polygon, arbitrum } from '@reown/appkit/networks';
import { reconnect, watchAccount, disconnect, getBalance, getEnsName, getEnsAvatar, readContract } from '@wagmi/core';
import { formatUnits } from 'viem';

// 1. Configura a Project ID da Reown Cloud
const projectId = '4d351a4a17ffb01df8f494d8c3142f20';
const networks = [mainnet, polygon, arbitrum];

// Provedores de Tokens ERC-20
const erc20Abi = [
  {
    name: 'balanceOf',
    type: 'function',
    stateMutability: 'view',
    inputs: [{ name: 'owner', type: 'address' }],
    outputs: [{ name: 'balance', type: 'uint256' }],
  }
] as const;

const TOKEN_ADDRESSES = {
  USDC: {
    1: '0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48', // Mainnet
    137: '0x3c499c542cef5e3811e1192ce70d8cc03d5c3359', // Polygon
    42161: '0xaf88d065e77c8cC2239327C5EDb3A432268e5831' // Arbitrum
  },
  USDT: {
    1: '0xdAC17F958D2ee523a2206206994597C13D831ec7', // Mainnet
    137: '0xc2132d05d31c914a87c6611c10748aeb04b58e8f', // Polygon
    42161: '0xFd086bC7CD5C481DCC9C85ebE478A1C0b69FCbb9' // Arbitrum
  },
  WBTC: {
    1: '0x2260FAC5E5542a773Aa44fBCfeDf7C193bc2C599', // Mainnet
    137: '0x1bfd67037b42cf73acf2047a65bd0009d57b1711', // Polygon
    42161: '0x2f2a2543B76A4166549F7aaB2e75Bef0aefC5B0f' // Arbitrum
  }
};

export interface AssetBalance {
  symbol: string;
  name: string;
  amount: string;
  rawAmount: number;
  networks: string[];
}

// 2. Cria o adaptador Wagmi
export const wagmiAdapter = new WagmiAdapter({
  projectId,
  networks
});

export const wagmiConfig = wagmiAdapter.wagmiConfig;

// 3. Cria a instância do AppKit modal
export const appKit = createAppKit({
  adapters: [wagmiAdapter],
  networks: networks as any,
  projectId,
  metadata: {
    name: 'Dashboard de Performance Crypto',
    description: 'Dashboard de Performance Crypto com Auth Web3',
    url: typeof window !== 'undefined' ? window.location.origin : 'http://localhost:4200',
    icons: ['https://avatars.githubusercontent.com/u/37784886']
  },
  themeMode: 'light',
  themeVariables: {
    '--w3m-accent': '#0066cc',
    '--w3m-border-radius-master': '18px'
  }
});

@Injectable({
  providedIn: 'root'
})
export class Web3Auth {
    walletAddress = signal<string | null>(null);
    isAuthenticated = computed(() => !!this.walletAddress());
    balance = signal<string | null>(null);
    networkName = signal<string | null>(null);
    ensName = signal<string | null>(null);
    ensAvatar = signal<string | null>(null);
    
    // Lista detalhada de saldos multi-chain
    balancesList = signal<AssetBalance[]>([]);
    ownedAssets = signal<string[]>([]); // Símbolos com saldo > 0

    resumeWallet = computed(() => {
        const address = this.walletAddress();
        if (!address) return null;

        return `${address.slice(0, 6)}...${address.slice(-4)}`;
    });

    constructor() {
        if (typeof window !== 'undefined') {
            this.setupListeners();
            // Restaura conexão anterior ao recarregar a página
            reconnect(wagmiConfig);
        }
    }

    private setupListeners() {
        // Escuta mudanças de conta na carteira
        watchAccount(wagmiConfig, {
            onChange: async (account) => {
                if (account.isConnected && account.address) {
                    this.walletAddress.set(account.address);
                    
                    // 1. Identificar rede ativa
                    const chainId = account.chainId;
                    const chain = networks.find(n => n.id === chainId);
                    this.networkName.set(chain ? chain.name : `Network (ID: ${chainId})`);

                    // 2. Buscar Saldo da Rede Ativa (Exibido no Cabeçalho)
                    try {
                        const balResult = await getBalance(wagmiConfig, {
                            address: account.address,
                            chainId
                        });
                        const formattedBal = Number(formatUnits(balResult.value, balResult.decimals)).toFixed(4);
                        this.balance.set(`${formattedBal} ${balResult.symbol}`);
                    } catch (err) {
                        console.error('Erro ao buscar saldo ativo:', err);
                        this.balance.set('0.0000');
                    }

                    // 3. Buscar ENS (Apenas se estiver conectado no Ethereum Mainnet [ID: 1])
                    if (chainId === 1) {
                        try {
                            const name = await getEnsName(wagmiConfig, {
                                address: account.address
                            });
                            if (name) {
                                this.ensName.set(name);
                                const avatar = await getEnsAvatar(wagmiConfig, {
                                    name
                                });
                                this.ensAvatar.set(avatar || null);
                            } else {
                                this.ensName.set(null);
                                this.ensAvatar.set(null);
                            }
                        } catch (err) {
                            console.error('Erro ao buscar ENS:', err);
                            this.ensName.set(null);
                            this.ensAvatar.set(null);
                        }
                    } else {
                        this.ensName.set(null);
                        this.ensAvatar.set(null);
                    }

                    // 4. Buscar Saldos Multichain em Paralelo
                    await this.fetchMultiChainBalances(account.address);
                } else {
                    this.walletAddress.set(null);
                    this.balance.set(null);
                    this.networkName.set(null);
                    this.ensName.set(null);
                    this.ensAvatar.set(null);
                    this.balancesList.set([]);
                    this.ownedAssets.set([]);
                }
            }
        });
    }

    private async fetchMultiChainBalances(address: `0x${string}`) {
        // Query de saldo nativo com fallback de erro
        const fetchNative = async (chainId: number) => {
            try {
                const res = await getBalance(wagmiConfig, { address, chainId });
                return res.value;
            } catch {
                return 0n;
            }
        };

        // Query de saldo de token com fallback de erro
        const fetchERC20 = async (token: keyof typeof TOKEN_ADDRESSES, chainId: number) => {
            const tokenAddr = TOKEN_ADDRESSES[token][chainId as 1 | 137 | 42161];
            if (!tokenAddr) return 0n;
            try {
                const res = await readContract(wagmiConfig, {
                    address: tokenAddr as `0x${string}`,
                    abi: erc20Abi,
                    functionName: 'balanceOf',
                    args: [address],
                    chainId
                });
                return res as bigint;
            } catch {
                return 0n;
            }
        };

        // Dispara todas as chamadas em paralelo
        const [
            ethMainnet, ethArbitrum,
            polPolygon,
            usdcMain, usdcPoly, usdcArb,
            usdtMain, usdtPoly, usdtArb,
            wbtcMain, wbtcPoly, wbtcArb
        ] = await Promise.all([
            fetchNative(1),     // Ethereum Mainnet
            fetchNative(42161), // Arbitrum ETH
            fetchNative(137),   // Polygon POL
            fetchERC20('USDC', 1),
            fetchERC20('USDC', 137),
            fetchERC20('USDC', 42161),
            fetchERC20('USDT', 1),
            fetchERC20('USDT', 137),
            fetchERC20('USDT', 42161),
            fetchERC20('WBTC', 1),
            fetchERC20('WBTC', 137),
            fetchERC20('WBTC', 42161)
        ]);

        const ethTotal = ethMainnet + ethArbitrum;
        const usdcTotal = usdcMain + usdcPoly + usdcArb;
        const usdtTotal = usdtMain + usdtPoly + usdtArb;
        const wbtcTotal = wbtcMain + wbtcPoly + wbtcArb;

        const ethVal = Number(formatUnits(ethTotal, 18));
        const polVal = Number(formatUnits(polPolygon, 18));
        const usdcVal = Number(formatUnits(usdcTotal, 6));
        const usdtVal = Number(formatUnits(usdtTotal, 6));
        const wbtcVal = Number(formatUnits(wbtcTotal, 8));

        const list: AssetBalance[] = [
            {
                symbol: 'ETH',
                name: 'Ethereum',
                amount: `${ethVal.toFixed(4)} ETH`,
                rawAmount: ethVal,
                networks: ['Ethereum', 'Arbitrum']
            },
            {
                symbol: 'POL',
                name: 'Polygon',
                amount: `${polVal.toFixed(2)} POL`,
                rawAmount: polVal,
                networks: ['Polygon']
            },
            {
                symbol: 'USDC',
                name: 'USD Coin',
                amount: `${usdcVal.toFixed(2)} USDC`,
                rawAmount: usdcVal,
                networks: ['Ethereum', 'Polygon', 'Arbitrum']
            },
            {
                symbol: 'USDT',
                name: 'Tether',
                amount: `${usdtVal.toFixed(2)} USDT`,
                rawAmount: usdtVal,
                networks: ['Ethereum', 'Polygon', 'Arbitrum']
            },
            {
                symbol: 'BTC',
                name: 'Bitcoin (Wrapped)',
                amount: `${wbtcVal.toFixed(6)} BTC`,
                rawAmount: wbtcVal,
                networks: ['Ethereum', 'Polygon', 'Arbitrum']
            }
        ];

        this.balancesList.set(list);

        // Agrega os símbolos que possuem saldo > 0
        const owned = list
            .filter(item => item.rawAmount > 0)
            .map(item => item.symbol);
            
        this.ownedAssets.set(owned);
    }

    async connect() {
        if (typeof window === 'undefined') return;
        try {
            await appKit.open();
        } catch (error) {
            console.error('Erro ao abrir a modal de conexão:', error);
        }
    }

    async disconnect() {
        try {
            await disconnect(wagmiConfig);
            this.walletAddress.set(null);
            this.balance.set(null);
            this.networkName.set(null);
            this.ensName.set(null);
            this.ensAvatar.set(null);
            this.balancesList.set([]);
            this.ownedAssets.set([]);
        } catch (error) {
            console.error('Erro ao desconectar carteira:', error);
        }
    }
}


