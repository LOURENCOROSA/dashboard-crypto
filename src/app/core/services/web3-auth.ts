import { Injectable, computed, signal } from '@angular/core';
import { createAppKit } from '@reown/appkit';
import { WagmiAdapter } from '@reown/appkit-adapter-wagmi';
import { mainnet, polygon, arbitrum } from '@reown/appkit/networks';
import { reconnect, watchAccount, disconnect } from '@wagmi/core';

// 1. Configura a Project ID da Reown Cloud
const projectId = '4d351a4a17ffb01df8f494d8c3142f20';
const networks = [mainnet, polygon, arbitrum];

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
            onChange: (account) => {
                if (account.isConnected && account.address) {
                    this.walletAddress.set(account.address);
                } else {
                    this.walletAddress.set(null);
                }
            }
        });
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
        } catch (error) {
            console.error('Erro ao desconectar carteira:', error);
        }
    }
}

