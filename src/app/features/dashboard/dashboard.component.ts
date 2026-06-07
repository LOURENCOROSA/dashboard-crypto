import { Component, OnInit, OnDestroy, inject, signal, computed, CUSTOM_ELEMENTS_SCHEMA, effect, Injector } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MarketDataService, CryptoData } from '../../core/services/market-data';
import { MarketChartComponent } from './components/market-chart/market-chart';
import { Web3Auth } from '../../core/services/web3-auth';
import { SettingsService } from '../../core/services/settings';
import { Subscription, interval, startWith, switchMap } from 'rxjs';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [MarketChartComponent, CommonModule],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss',
  schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class DashboardComponent implements OnInit, OnDestroy {
  private marketService = inject(MarketDataService);
  public web3Auth = inject(Web3Auth);
  public settings = inject(SettingsService);
  private injector = inject(Injector);

  cryptos = signal<CryptoData[]>([]);
  loading = signal<boolean>(true);
  searchFilter = signal<string>('');
  private refreshSubscription?: Subscription;

  filteredCryptos = computed(() => {
    const list = this.cryptos();
    const query = this.searchFilter().toLowerCase().trim();

    let result = list;

    // Se a carteira estiver conectada e possuir moedas com saldo, filtra a lista
    if (this.web3Auth.isAuthenticated() && this.web3Auth.ownedAssets().length > 0) {
      const owned = this.web3Auth.ownedAssets();
      result = list.filter(c => {
        const symbol = c.symbol.toUpperCase();
        return (
          owned.includes(symbol) ||
          (symbol === 'MATIC' && owned.includes('POL')) ||
          (symbol === 'POL' && owned.includes('MATIC'))
        );
      });
    }

    if (!query) return result;

    return result.filter(
      c =>
        c.name.toLowerCase().includes(query) ||
        c.symbol.toLowerCase().includes(query)
    );
  });

  ngOnInit(): void {
    // Registra o efeito reativo para monitorar as alterações de configurações e iniciar o polling
    effect(() => {
      const cur = this.settings.currency();
      const delay = this.settings.refreshInterval();
      
      this.setupPolling(delay);
    }, { injector: this.injector });
  }

  setupPolling(delaySeconds: number): void {
    this.refreshSubscription?.unsubscribe();

    // Mostra o spinner apenas se ainda não temos dados carregados
    if (this.cryptos().length === 0) {
      this.loading.set(true);
    }

    this.refreshSubscription = interval(delaySeconds * 1000)
      .pipe(
        startWith(0),
        switchMap(() => this.marketService.getTopCryptos())
      )
      .subscribe({
        next: (data) => {
          this.cryptos.set(data);
          this.loading.set(false);
        },
        error: (err) => {
          console.error('Error fetching market data:', err);
          this.loading.set(false);
        }
      });
  }

  getCurrencySymbol(): string {
    const cur = this.settings.currency();
    if (cur === 'brl') return 'R$';
    if (cur === 'eur') return '€';
    return 'U$';
  }

  updateSearch(event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    this.searchFilter.set(value);
  }

  ngOnDestroy(): void {
    this.refreshSubscription?.unsubscribe();
  }
}
