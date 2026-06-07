import { Component, OnInit, OnDestroy, inject, signal, effect, Injector } from '@angular/core';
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

  ngOnInit(): void {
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

  formatDate(timestamp: number): string {
    const date = new Date(timestamp * 1000);
    // Formatar de forma simples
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
