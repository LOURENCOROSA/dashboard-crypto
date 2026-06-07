import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SettingsService, AppTheme, AppCurrency, AppNewsLanguage } from '../../core/services/settings';

@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './settings.component.html',
  styleUrl: './settings.component.scss'
})
export class SettingsComponent {
  public settings = inject(SettingsService);

  changeTheme(theme: AppTheme) {
    this.settings.setTheme(theme);
  }

  changeCurrency(currency: AppCurrency) {
    this.settings.setCurrency(currency);
  }

  changeRefreshInterval(seconds: number) {
    this.settings.setRefreshInterval(seconds);
  }

  changeNewsLanguage(lang: AppNewsLanguage) {
    this.settings.setNewsLanguage(lang);
  }

  updateApiKey(event: Event) {
    const value = (event.target as HTMLInputElement).value;
    this.settings.setApiKey(value);
  }

  toggleProviderSetting(provider: string) {
    const list = this.settings.activeProviders();
    let updated: string[];
    if (list.includes(provider)) {
      updated = list.filter(p => p !== provider);
    } else {
      updated = [...list, provider];
    }
    this.settings.setActiveProviders(updated);
  }
}
