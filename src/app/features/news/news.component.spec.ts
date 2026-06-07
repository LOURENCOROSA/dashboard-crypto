import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NewsComponent } from './news.component';
import { NewsService } from '../../core/services/news';
import { SettingsService } from '../../core/services/settings';
import { provideHttpClient } from '@angular/common/http';

// Mock global localStorage for testing environment
if (typeof global !== 'undefined') {
  const store: Record<string, string> = {};
  const mockStorage = {
    getItem: (key: string) => store[key] || null,
    setItem: (key: string, value: string) => { store[key] = value; },
    removeItem: (key: string) => { delete store[key]; },
    clear: () => { for (const k in store) { delete store[k]; } },
    length: 0,
    key: (index: number) => null
  };
  Object.defineProperty(global, 'localStorage', { value: mockStorage, writable: true, configurable: true });
  if (typeof window !== 'undefined') {
    Object.defineProperty(window, 'localStorage', { value: mockStorage, writable: true, configurable: true });
  }
}

describe('NewsComponent', () => {
  let component: NewsComponent;
  let fixture: ComponentFixture<NewsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NewsComponent],
      providers: [
        provideHttpClient(),
        NewsService,
        SettingsService
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(NewsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create news component', () => {
    expect(component).toBeTruthy();
  });

  it('should render page title', () => {
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('h1')?.textContent).toContain('Notícias');
  });

  it('should filter articles by search query', () => {
    // Definir artigos de mock
    const mockArticles = [
      { id: '1', published_on: 100, imageurl: '', title: 'Bitcoin reaches new heights', url: '', source: 'coindesk', body: 'BTC body', tags: 'BTC' },
      { id: '2', published_on: 200, imageurl: '', title: 'Ethereum upgrades', url: '', source: 'cointelegraph', body: 'ETH body', tags: 'ETH' }
    ];
    component.articles.set(mockArticles);
    component.selectedProviders.set(['coindesk', 'cointelegraph']);
    
    // Testar busca por "Bitcoin"
    component.searchQuery.set('Bitcoin');
    expect(component.filteredArticles().length).toBe(1);
    expect(component.filteredArticles()[0].title).toBe('Bitcoin reaches new heights');
  });

  it('should sort articles correctly', () => {
    const mockArticles = [
      { id: '1', published_on: 100, imageurl: '', title: 'Article 1', url: '', source: 'coindesk', body: 'b1', tags: 'BTC' },
      { id: '2', published_on: 200, imageurl: '', title: 'Article 2', url: '', source: 'coindesk', body: 'b2', tags: 'BTC' }
    ];
    component.articles.set(mockArticles);
    component.selectedProviders.set(['coindesk']);

    // Ordenar por mais recentes (padrão) -> id 2 primeiro
    component.sortBy.set('newest');
    expect(component.filteredArticles()[0].id).toBe('2');

    // Ordenar por mais antigas -> id 1 primeiro
    component.sortBy.set('oldest');
    expect(component.filteredArticles()[0].id).toBe('1');
  });
});
