import { Injectable, signal, effect } from '@angular/core';

export type AppTheme = 'light' | 'dark';
export type AppCurrency = 'usd' | 'eur' | 'brl';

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
}
