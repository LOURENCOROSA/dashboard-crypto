import { TestBed } from '@angular/core/testing';
import { NewsService, NewsArticle } from './news';
import { provideHttpClient } from '@angular/common/http';
import { SettingsService } from './settings';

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

describe('NewsService', () => {
  let service: NewsService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        SettingsService
      ]
    });
    service = TestBed.inject(NewsService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should fetch news articles (with PT language fallback)', async () => {
    const articles = await new Promise<NewsArticle[]>((resolve, reject) => {
      service.getLatestNews('PT').subscribe({
        next: (data) => resolve(data),
        error: (err) => reject(err)
      });
    });
    expect(articles).toBeDefined();
    expect(articles.length).toBeGreaterThan(0);
    expect(articles[0].title).toBeDefined();
  });
});
