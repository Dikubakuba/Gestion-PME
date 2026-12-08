import { Component } from '@angular/core';
import { FinanceDataService } from '../data/finance-data.service';
import { ThemeService } from '../theme/theme.service';

@Component({
  selector: 'app-tab1',
  templateUrl: 'tab1.page.html',
  styleUrls: ['tab1.page.scss'],
  standalone: false,
})
export class Tab1Page {
  constructor(
    private finances: FinanceDataService,
    readonly themeService: ThemeService,
  ) {}

  basculerTheme(): void {
    this.themeService.setTheme(this.themeService.isDark ? 'light' : 'dark');
  }
  get recettes(): number {
    return this.finances.totalRecettes;
  }
  get projetsActifs(): number {
    try {
      const projets = JSON.parse(
        localStorage.getItem('outsourced.projets.v1') ?? '[]',
      ) as { statut?: string }[];
      return projets.length
        ? projets.filter((projet) => projet.statut === 'En cours').length
        : 8;
    } catch {
      return 8;
    }
  }

  Users: string[] = ['Manasse K.', 'John', 'Sarah', 'Michael', 'Emily'];
}
