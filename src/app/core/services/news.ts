import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, catchError, map, of } from 'rxjs';
import { SettingsService, AppNewsLanguage } from './settings';

export interface NewsArticle {
  id: string;
  published_on: number;
  imageurl: string;
  title: string;
  url: string;
  source: string;
  body: string;
  tags: string;
}

interface ApiResponse {
  Data: NewsArticle[];
  Message?: string;
  Type?: number;
}

@Injectable({
  providedIn: 'root'
})
export class NewsService {
  private http = inject(HttpClient);
  private settings = inject(SettingsService);

  private fallbackArticles: Record<AppNewsLanguage, NewsArticle[]> = {
    PT: [
      {
        id: 'fallback-1',
        published_on: Math.floor(Date.now() / 1000) - 3600,
        imageurl: 'https://images.unsplash.com/photo-1518546305927-5a555bb7020d?q=80&w=300&auto=format&fit=crop',
        title: 'Mercado de Criptomoedas se consolida após volatilidade recente',
        url: 'https://www.cryptocompare.com',
        source: 'Finanças News',
        body: 'O mercado de criptomoedas apresentou estabilidade nas últimas 24 horas, com investidores institucionais demonstrando interesse em acumular posições de longo prazo.',
        tags: 'Mercado, Consolidação'
      },
      {
        id: 'fallback-2',
        published_on: Math.floor(Date.now() / 1000) - 7200,
        imageurl: 'https://images.unsplash.com/photo-1621761191319-c6fb62004040?q=80&w=300&auto=format&fit=crop',
        title: 'Adoção de Camada 2 (L2) registra recorde de atividade',
        url: 'https://www.cryptocompare.com',
        source: 'Chain Data',
        body: 'As redes de camada 2 do Ethereum, como Arbitrum e Polygon, registraram recordes de atividade de transações diárias esta semana devido a taxas de gas reduzidas.',
        tags: 'L2, Ethereum, Polygon'
      }
    ],
    EN: [
      {
        id: 'fallback-1',
        published_on: Math.floor(Date.now() / 1000) - 3600,
        imageurl: 'https://images.unsplash.com/photo-1518546305927-5a555bb7020d?q=80&w=300&auto=format&fit=crop',
        title: 'Crypto Market Consolidates Following Recent Volatility',
        url: 'https://www.cryptocompare.com',
        source: 'Finance News',
        body: 'The cryptocurrency market showed stability in the last 24 hours, with institutional investors showing strong interest in accumulating long-term positions.',
        tags: 'Market, Consolidation'
      },
      {
        id: 'fallback-2',
        published_on: Math.floor(Date.now() / 1000) - 7200,
        imageurl: 'https://images.unsplash.com/photo-1621761191319-c6fb62004040?q=80&w=300&auto=format&fit=crop',
        title: 'Layer 2 Activity Reaches Record Highs',
        url: 'https://www.cryptocompare.com',
        source: 'Chain Data',
        body: 'Ethereum layer-2 scaling solutions, including Arbitrum and Polygon, recorded high levels of daily transaction activity this week amid low gas fees.',
        tags: 'L2, Ethereum, Polygon'
      }
    ],
    ES: [
      {
        id: 'fallback-1',
        published_on: Math.floor(Date.now() / 1000) - 3600,
        imageurl: 'https://images.unsplash.com/photo-1518546305927-5a555bb7020d?q=80&w=300&auto=format&fit=crop',
        title: 'El Mercado Cripto se consolida tras volatilidad reciente',
        url: 'https://www.cryptocompare.com',
        source: 'Finanzas News',
        body: 'El mercado de criptomonedas mostró estabilidad en las últimas 24 horas, con inversionistas institucionales listos para acumular posiciones a largo plazo.',
        tags: 'Mercado, Consolidación'
      },
      {
        id: 'fallback-2',
        published_on: Math.floor(Date.now() / 1000) - 7200,
        imageurl: 'https://images.unsplash.com/photo-1621761191319-c6fb62004040?q=80&w=300&auto=format&fit=crop',
        title: 'Actividad en Capa 2 (L2) registra niveles récord',
        url: 'https://www.cryptocompare.com',
        source: 'Chain Data',
        body: 'Las soluciones de escalado de capa 2 de Ethereum, como Arbitrum y Polygon, registraron picos de transacciones esta semana debido a bajas tarifas.',
        tags: 'L2, Ethereum, Polygon'
      }
    ]
  };

  getLatestNews(langOverride?: AppNewsLanguage): Observable<NewsArticle[]> {
    const lang = langOverride || this.settings.newsLanguage();
    const apiKey = this.settings.cryptoCompareApiKey();
    
    let url = `https://min-api.cryptocompare.com/data/v2/news/?lang=${lang}`;
    if (apiKey) {
      url += `&api_key=${apiKey}`;
    }

    return this.http.get<ApiResponse>(url).pipe(
      map(res => {
        if (res && res.Data && Array.isArray(res.Data)) {
          return res.Data;
        }
        throw new Error(res?.Message || 'Formato de resposta inválido');
      }),
      catchError(err => {
        console.warn('Erro ao carregar notícias da API, usando dados locais de fallback:', err);
        return of(this.fallbackArticles[lang]);
      })
    );
  }
}
