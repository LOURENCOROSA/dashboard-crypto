import { Injectable, signal, effect } from '@angular/core';

export type AppTheme = 'light' | 'dark';
export type AppCurrency = 'usd' | 'eur' | 'brl';
export type AppNewsLanguage = 'PT' | 'EN' | 'ES';

function getStorageItem(key: string): string | null {
  try {
    if (typeof window !== 'undefined' && typeof localStorage !== 'undefined' && typeof localStorage.getItem === 'function') {
      return localStorage.getItem(key);
    }
  } catch (e) {
    console.warn('Error reading from localStorage', e);
  }
  return null;
}

function setStorageItem(key: string, value: string): void {
  try {
    if (typeof window !== 'undefined' && typeof localStorage !== 'undefined' && typeof localStorage.setItem === 'function') {
      localStorage.setItem(key, value);
    }
  } catch (e) {
    console.warn('Error writing to localStorage', e);
  }
}

@Injectable({
  providedIn: 'root'
})
export class SettingsService {
  theme = signal<AppTheme>('light');
  currency = signal<AppCurrency>('usd');
  refreshInterval = signal<number>(60); // em segundos
  newsLanguage = signal<AppNewsLanguage>('PT');
  cryptoCompareApiKey = signal<string>('');
  activeProviders = signal<string[]>(['coindesk', 'cointelegraph', 'decrypt', 'bitcoinist', 'newsbtc', 'cryptopotato']);

  constructor() {
    // Carrega do localStorage de forma segura
    const savedTheme = getStorageItem('app_theme') as AppTheme;
    if (savedTheme === 'light' || savedTheme === 'dark') {
      this.theme.set(savedTheme);
    } else if (typeof window !== 'undefined' && window.matchMedia) {
      try {
        const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        this.theme.set(prefersDark ? 'dark' : 'light');
      } catch (e) {
        // ignore
      }
    }

    const savedCurrency = getStorageItem('app_currency') as AppCurrency;
    if (savedCurrency === 'usd' || savedCurrency === 'eur' || savedCurrency === 'brl') {
      this.currency.set(savedCurrency);
    }

    const savedInterval = getStorageItem('app_refresh_interval');
    if (savedInterval) {
      const intervalNum = parseInt(savedInterval, 10);
      if (!isNaN(intervalNum) && intervalNum > 0) {
        this.refreshInterval.set(intervalNum);
      }
    }

    const savedNewsLanguage = getStorageItem('app_news_language') as AppNewsLanguage;
    if (savedNewsLanguage === 'PT' || savedNewsLanguage === 'EN' || savedNewsLanguage === 'ES') {
      this.newsLanguage.set(savedNewsLanguage);
    }

    const savedApiKey = getStorageItem('app_cryptocompare_api_key');
    if (savedApiKey !== null) {
      this.cryptoCompareApiKey.set(savedApiKey);
    }

    const savedProviders = getStorageItem('app_active_providers');
    if (savedProviders) {
      try {
        const parsed = JSON.parse(savedProviders);
        if (Array.isArray(parsed)) {
          this.activeProviders.set(parsed);
        }
      } catch (e) {
        // ignore
      }
    }

    // Efeito para salvar e aplicar a classe do tema no document.documentElement
    effect(() => {
      const activeTheme = this.theme();
      setStorageItem('app_theme', activeTheme);
      
      if (typeof window !== 'undefined' && typeof document !== 'undefined') {
        const root = document.documentElement;
        if (activeTheme === 'dark') {
          root.classList.add('dark');
        } else {
          root.classList.remove('dark');
        }
      }
    });

    // Efeito para salvar a moeda
    effect(() => {
      const activeCurrency = this.currency();
      setStorageItem('app_currency', activeCurrency);
    });

    // Efeito para salvar o intervalo de atualização
    effect(() => {
      const activeInterval = this.refreshInterval();
      setStorageItem('app_refresh_interval', activeInterval.toString());
    });

    // Efeito para salvar o idioma das notícias
    effect(() => {
      const activeLang = this.newsLanguage();
      setStorageItem('app_news_language', activeLang);
    });

    // Efeito para salvar a chave de API
    effect(() => {
      const activeKey = this.cryptoCompareApiKey();
      setStorageItem('app_cryptocompare_api_key', activeKey);
    });

    // Efeito para salvar os provedores de notícias ativos
    effect(() => {
      const activeList = this.activeProviders();
      setStorageItem('app_active_providers', JSON.stringify(activeList));
    });
  }

  setTheme(newTheme: AppTheme) {
    this.theme.set(newTheme);
  }

  setCurrency(newCurrency: AppCurrency) {
    this.currency.set(newCurrency);
  }

  setRefreshInterval(seconds: number) {
    this.refreshInterval.set(seconds);
  }

  setNewsLanguage(lang: AppNewsLanguage) {
    this.newsLanguage.set(lang);
  }

  setApiKey(key: string) {
    this.cryptoCompareApiKey.set(key);
  }

  setActiveProviders(providers: string[]) {
    this.activeProviders.set(providers);
  }
}
