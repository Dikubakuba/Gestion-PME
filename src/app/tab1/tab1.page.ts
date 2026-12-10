import { Component } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { FinanceDataService } from '../data/finance-data.service';
import { ApiService } from '../data/api.service';
import { ActivityPost, Project } from '../data/api.service';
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
  chargement = false;
  erreurChargement = '';
  publications: ActivityPost[] = [];
  nouveauTexte = '';
  imagePublication: string | null = null;
  publicationErreur = '';
  publicationEnCours = false;

  constructor(
    readonly finances: FinanceDataService,
    private api: ApiService,
    readonly auth: AuthService,
    readonly themeService: ThemeService,
  ) {
  }

  ionViewWillEnter(): void { this.chargerDonnees(); this.chargerPublications(); this.finances.charger(); }

  recharger(): void { this.chargerDonnees(); this.chargerPublications(); this.finances.charger(); }

  private chargerPublications(): void {
    this.api.listActivity().subscribe({ next: posts => this.publications = posts, error: () => undefined });
  }

  async choisirImagePublication(event: Event): Promise<void> {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    input.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/') || file.size > 8 * 1024 * 1024) { this.publicationErreur = 'Choisissez une image de 8 Mo maximum.'; return; }
    try {
      const bitmap = await createImageBitmap(file);
      const scale = Math.min(1, 768 / Math.max(bitmap.width, bitmap.height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(bitmap.width * scale));
      canvas.height = Math.max(1, Math.round(bitmap.height * scale));
      const context = canvas.getContext('2d');
      if (!context) throw new Error('Image invalide');
      context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
      bitmap.close();
      const resized = canvas.toDataURL('image/jpeg', 0.65);
      if (resized.length > 680_000) throw new Error('Image trop volumineuse après compression.');
      this.imagePublication = resized;
      this.publicationErreur = '';
    } catch (error) { this.publicationErreur = error instanceof Error ? error.message : 'Impossible de lire cette image.'; }
  }

  publier(): void {
    const text = this.nouveauTexte.trim();
    if (!text || this.publicationEnCours) return;
    this.publicationEnCours = true;
    this.api.publishActivity(text, this.imagePublication).subscribe({
      next: post => { this.publications = [post, ...this.publications]; this.nouveauTexte = ''; this.imagePublication = null; this.publicationErreur = ''; this.publicationEnCours = false; },
      error: error => { this.publicationErreur = error.error?.error || 'La publication n’a pas pu être enregistrée.'; this.publicationEnCours = false; },
    });
  }

  supprimerPublication(post: ActivityPost): void {
    this.api.deleteActivity(post.id).subscribe({ next: () => this.publications = this.publications.filter(item => item.id !== post.id) });
  }

  private chargerDonnees(): void {
    this.chargement = true;
    this.api.listProjects().subscribe({
      next: projets => {
        this.projets = projets;
        this.projetsActifs = projets.filter(projet => projet.status === 'active').length;
        this.erreurChargement = '';
        this.chargement = false;
      },
      error: (error: HttpErrorResponse) => {
        this.erreurChargement = error.error?.error || (error.status === 0 ? 'Impossible de joindre le serveur. Vérifiez votre connexion.' : `Erreur serveur (${error.status}).`);
        this.chargement = false;
      },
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
  nomAuteur(post: ActivityPost): string { return post.author?.name || 'Utilisateur'; }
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
