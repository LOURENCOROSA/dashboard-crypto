import { Component, OnInit, OnDestroy, inject, signal, computed, effect, Injector } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NewsService, NewsArticle } from '../../core/services/news';
import { SettingsService, AppNewsLanguage } from '../../core/services/settings';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-news',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './news.component.html',
  styleUrl: './news.component.scss'
})
export class NewsComponent implements OnInit, OnDestroy {
  public newsService = inject(NewsService);
  public settings = inject(SettingsService);
  private injector = inject(Injector);

  articles = signal<NewsArticle[]>([]);
  loading = signal<boolean>(true);
  private subscription?: Subscription;

  // Filtros Reativos
  searchQuery = signal<string>('');
  selectedProviders = signal<string[]>([]);
  selectedCategories = signal<string[]>([]);
  sortBy = signal<'newest' | 'oldest'>('newest');

  // Categorias disponíveis para filtro
  availableCategories = [
    { id: 'BTC', name: 'Bitcoin (BTC)' },
    { id: 'ETH', name: 'Ethereum (ETH)' },
    { id: 'ALTCOIN', name: 'Altcoins' },
    { id: 'DEFI', name: 'DeFi' },
    { id: 'NFT', name: 'NFT' },
    { id: 'REGULATION', name: 'Regulamentação' },
    { id: 'TRADING', name: 'Mercado/Trading' },
    { id: 'MINING', name: 'Mineração' },
    { id: 'SECURITY', name: 'Segurança' }
  ];

  // Provedores suportados para filtro (chaves compatíveis com o campo "source" retornado pela API)
  availableProviders = [
    { id: 'coindesk', name: 'CoinDesk' },
    { id: 'cointelegraph', name: 'CoinTelegraph' },
    { id: 'decrypt', name: 'Decrypt' },
    { id: 'bitcoinist', name: 'Bitcoinist' },
    { id: 'newsbtc', name: 'NewsBTC' },
    { id: 'cryptopotato', name: 'CryptoPotato' }
  ];

  // Notícias filtradas reativamente no cliente
  filteredArticles = computed(() => {
    const rawArticles = this.articles();
    const query = this.searchQuery().toLowerCase().trim();
    const activeProviders = this.selectedProviders();
    const activeCategories = this.selectedCategories();
    const sortOrder = this.sortBy();

    let result = [...rawArticles];

    // 1. Filtragem por busca textual (Título, Corpo ou Tags)
    if (query) {
      result = result.filter(
        art =>
          art.title?.toLowerCase().includes(query) ||
          art.body?.toLowerCase().includes(query) ||
          art.tags?.toLowerCase().includes(query)
      );
    }

    // 2. Filtragem por Provedor (campo source da API, case-insensitive)
    result = result.filter(art => {
      const srcLower = art.source?.toLowerCase() || '';
      // Se a lista de provedores ativos estiver vazia, não exibe nada (ou exibe tudo se desejar)
      // Aqui consideramos que filtra apenas se o source coincidir com algum selecionado
      return activeProviders.some(p => srcLower.includes(p));
    });

    // 3. Filtragem por Categoria
    if (activeCategories.length > 0) {
      result = result.filter(art => {
        const tagsLower = art.tags?.toLowerCase() || '';
        const titleLower = art.title?.toLowerCase() || '';
        const bodyLower = art.body?.toLowerCase() || '';
        
        // Verifica se o artigo possui alguma das tags correspondentes à categoria selecionada
        return activeCategories.some(cat => {
          const catLower = cat.toLowerCase();
          
          // Mapeamento específico de palavras-chave para categorias
          if (catLower === 'altcoin') {
            return tagsLower.includes('altcoin') || tagsLower.includes('solana') || tagsLower.includes('cardano') || tagsLower.includes('ripple');
          }
          if (catLower === 'trading') {
            return tagsLower.includes('trading') || tagsLower.includes('market') || tagsLower.includes('price') || titleLower.includes('preço') || titleLower.includes('cotação');
          }
          if (catLower === 'regulation') {
            return tagsLower.includes('regulation') || tagsLower.includes('sec') || titleLower.includes('lei') || titleLower.includes('regulamentação');
          }
          
          return (
            tagsLower.includes(catLower) ||
            titleLower.includes(catLower) ||
            bodyLower.includes(catLower)
          );
        });
      });
    }

    // 4. Ordenação por data de publicação
    result.sort((a, b) => {
      if (sortOrder === 'newest') {
        return b.published_on - a.published_on;
      } else {
        return a.published_on - b.published_on;
      }
    });

    return result;
  });

  ngOnInit(): void {
    // Sincronizar provedores selecionados com as configurações padrão do usuário
    effect(() => {
      const defaultProviders = this.settings.activeProviders();
      this.selectedProviders.set([...defaultProviders]);
    }, { injector: this.injector });

    // Monitorar alterações no idioma das notícias nas configurações e buscar novos dados
    effect(() => {
      const activeLang = this.settings.newsLanguage();
      this.loadNews(activeLang);
    }, { injector: this.injector });
  }

  loadNews(lang: AppNewsLanguage): void {
    this.loading.set(true);
    this.subscription?.unsubscribe();

    this.subscription = this.newsService.getLatestNews(lang).subscribe({
      next: (data) => {
        this.articles.set(data);
        this.loading.set(false);
      },
      error: (err) => {
        console.error('Error fetching news:', err);
        this.loading.set(false);
      }
    });
  }

  changeLanguage(lang: AppNewsLanguage): void {
    this.settings.setNewsLanguage(lang);
  }

  toggleProvider(providerId: string): void {
    const active = this.selectedProviders();
    if (active.includes(providerId)) {
      this.selectedProviders.set(active.filter(p => p !== providerId));
    } else {
      this.selectedProviders.set([...active, providerId]);
    }
  }

  toggleCategory(catId: string): void {
    const active = this.selectedCategories();
    if (active.includes(catId)) {
      this.selectedCategories.set(active.filter(c => c !== catId));
    } else {
      this.selectedCategories.set([...active, catId]);
    }
  }

  clearFilters(): void {
    this.searchQuery.set('');
    this.selectedCategories.set([]);
    this.selectedProviders.set([...this.settings.activeProviders()]);
    this.sortBy.set('newest');
    
    // Limpar o campo de input textual no DOM manualmente se necessário, ou usar databinding
    const inputEl = document.querySelector('.search-input') as HTMLInputElement;
    if (inputEl) inputEl.value = '';

    const selectEl = document.querySelector('.sort-select') as HTMLSelectElement;
    if (selectEl) selectEl.value = 'newest';
  }

  updateSearch(event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    this.searchQuery.set(value);
  }

  changeSort(event: Event): void {
    const value = (event.target as HTMLSelectElement).value as 'newest' | 'oldest';
    this.sortBy.set(value);
  }

  formatDate(timestamp: number): string {
    const date = new Date(timestamp * 1000);
    return date.toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  ngOnDestroy(): void {
    this.subscription?.unsubscribe();
  }
}
