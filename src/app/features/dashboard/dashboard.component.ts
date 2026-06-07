import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MarketDataService, CryptoData } from '../../core/services/market-data';
import { MarketChartComponent } from './components/market-chart/market-chart';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [MarketChartComponent, CommonModule],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss',
})
export class DashboardComponent implements OnInit {
  private marketService = inject(MarketDataService);

  cryptos = signal<CryptoData[]>([]);
  loading = signal<boolean>(true);
  searchFilter = signal<string>('');

  filteredCryptos = computed(() => {
    const list = this.cryptos();
    const query = this.searchFilter().toLowerCase().trim();

    if (!query) return list;

    return list.filter(
      c =>
        c.name.toLowerCase().includes(query) ||
        c.symbol.toLowerCase().includes(query)
    );
  });

  ngOnInit(): void {
    this.marketService.getTopCryptos().subscribe({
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

  updateSearch(event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    this.searchFilter.set(value);
  }
}
