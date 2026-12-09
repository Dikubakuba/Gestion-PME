import { Component } from '@angular/core';
import { FinanceDataService } from '../data/finance-data.service';
import { ApiService } from '../data/api.service';
import { Project } from '../data/api.service';
import { AuthService } from '../auth/auth.service';
import { ThemeService } from '../theme/theme.service';

@Component({
  selector: 'app-tab1',
  templateUrl: 'tab1.page.html',
  styleUrls: ['tab1.page.scss'],
  standalone: false,
})
export class Tab1Page {
  projetsActifs = 0;
  projets: Project[] = [];

  constructor(
    private finances: FinanceDataService,
    private api: ApiService,
    readonly auth: AuthService,
    readonly themeService: ThemeService,
  ) {
    this.api.listProjects().subscribe({
      next: projets => {
        this.projets = projets;
        this.projetsActifs = projets.filter(projet => projet.status === 'active').length;
      },
      error: () => { this.projets = []; this.projetsActifs = 0; },
    });
  }

  basculerTheme(): void {
    this.themeService.setTheme(this.themeService.isDark ? 'light' : 'dark');
  }
  get recettes(): number {
    return this.finances.totalRecettes;
  }
  get initiales(): string {
    return (this.auth.user?.name ?? '').split(/\s+/).slice(0, 2).map(part => part[0] ?? '').join('');
  }
  get budgetTotalUSD(): number { return this.projets.filter(projet => projet.currency === 'USD').reduce((total, projet) => total + (projet.budget || 0), 0); }
  get budgetTotalCDF(): number { return this.projets.filter(projet => projet.currency === 'CDF').reduce((total, projet) => total + (projet.budget || 0), 0); }
  get progressionMoyenne(): number {
    return this.projets.length ? Math.round(this.projets.reduce((total, projet) => total + (projet.progress || 0), 0) / this.projets.length) : 0;
  }
  get projetsRecents(): Project[] {
    return [...this.projets].sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt)).slice(0, 3);
  }
  nomStatut(status: Project['status']): string {
    return ({ planned: 'En attente', active: 'En cours', on_hold: 'Suspendu', completed: 'Terminé', cancelled: 'Annulé' } as Record<Project['status'], string>)[status];
  }
  classeStatut(status: Project['status']): string {
    return ({ planned: 'waiting', active: 'ongoing', on_hold: 'suspended', completed: 'completed', cancelled: 'suspended' } as Record<Project['status'], string>)[status];
  }
}
