import { Injectable, Renderer2, RendererFactory2 } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ThemeService {
  private renderer: Renderer2;
  private darkModeSubject = new BehaviorSubject<boolean>(false);
  public darkMode$: Observable<boolean> = this.darkModeSubject.asObservable();

  private readonly THEME_KEY = 'blog-theme';
  private readonly DARK_THEME_LINK = 'https://unpkg.com/primeng@17/resources/themes/lara-dark-blue/theme.css';
  private readonly LIGHT_THEME_LINK = 'https://unpkg.com/primeng@17/resources/themes/lara-light-blue/theme.css';

  constructor(rendererFactory: RendererFactory2) {
    this.renderer = rendererFactory.createRenderer(null, null);
  }

  initTheme(): void {
    const savedTheme = localStorage.getItem(this.THEME_KEY);
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const isDark = savedTheme === 'dark' || (!savedTheme && prefersDark);

    this.setDarkMode(isDark);
  }

  toggleTheme(): void {
    const newValue = !this.darkModeSubject.value;
    this.setDarkMode(newValue);
  }

  setDarkMode(isDark: boolean): void {
    this.darkModeSubject.next(isDark);
    localStorage.setItem(this.THEME_KEY, isDark ? 'dark' : 'light');

    // Update PrimeNG theme
    this.updatePrimeNGTheme(isDark);

    // Update body class
    if (isDark) {
      this.renderer.addClass(document.body, 'dark-mode');
    } else {
      this.renderer.removeClass(document.body, 'dark-mode');
    }
  }

  private updatePrimeNGTheme(isDark: boolean): void {
    const themeId = 'primeng-theme';
    let themeLink = document.getElementById(themeId) as HTMLLinkElement;

    const newHref = isDark ? this.DARK_THEME_LINK : this.LIGHT_THEME_LINK;

    if (themeLink) {
      themeLink.href = newHref;
    } else {
      themeLink = this.renderer.createElement('link');
      themeLink.id = themeId;
      themeLink.rel = 'stylesheet';
      themeLink.href = newHref;
      this.renderer.appendChild(document.head, themeLink);
    }
  }
}
