import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { SettingsService } from './settings';

export interface CryptoData {
  id: string;
  name: string;
  symbol: string;
  current_price: number;
  price_change_percentage_24h: number;
  image: string;
}

@Injectable({
  providedIn: 'root'
})
export class MarketDataService {
  private http = inject(HttpClient);
  private settings = inject(SettingsService);

  getTopCryptos(): Observable<CryptoData[]> {
    const cur = this.settings.currency();
    const url = `/api/market?vs_currency=${cur}`;
    return this.http.get<CryptoData[]>(url);
  }
}
