import { Component, OnInit } from '@angular/core';
import { AlertController, ToastController } from '@ionic/angular/lazy';
import { HttpErrorResponse } from '@angular/common/http';
import { ApiService, Project, ProjectInput, ProjectStatus, Task } from '../data/api.service';
import { AuthService } from '../auth/auth.service';

type StatutAffiche = 'En attente' | 'En cours' | 'Terminé' | 'Suspendu' | 'Annulé';
interface Projet {
  id: string;
  nom: string;
  description: string;
  equipe: string;
  progression: number;
  budget: number;
  devise: 'USD' | 'CDF';
  echeance: string;
  statut: StatutAffiche;
  priorite: 'low' | 'medium' | 'high' | 'urgent';
  icone: string;
}

@Component({ selector: 'app-tab2', templateUrl: './tab2.page.html', styleUrls: ['./tab2.page.scss'], standalone: false })
export class Tab2Page implements OnInit {
  recherche = '';
  filtreActif = 'Tous';
  formulaireOuvert = false;
  projetEnEdition = false;
  projetSelectionneId: string | null = null;
  chargement = false;
  erreurChargement = '';
  projets: Projet[] = [];
  tachesParProjet: Record<string, Task[]> = {};
  private readonly projetsAvecTaches = new Set<string>();
  private readonly chargementTaches = new Set<string>();
  nouveauProjet: Projet = this.creerProjetVide();

  constructor(readonly auth: AuthService, private api: ApiService, private alertController: AlertController, private toastController: ToastController) {}

  ngOnInit(): void { this.chargerProjets(); }

  get totalProjets(): number { return this.projets.length; }
  get projetsEnCours(): number { return this.projets.filter(p => p.statut === 'En cours').length; }
  get projetsEnAttente(): number { return this.projets.filter(p => p.statut === 'En attente').length; }
  get projetsTermines(): number { return this.projets.filter(p => p.statut === 'Terminé').length; }

  get projetsFiltres(): Projet[] {
    return this.projets.filter(projet => {
      const statusMatch = this.filtreActif === 'Tous' || projet.statut === this.filtreActif;
      const queryMatch = `${projet.nom} ${projet.description} ${projet.equipe}`.toLocaleLowerCase().includes(this.recherche.trim().toLocaleLowerCase());
      return statusMatch && queryMatch;
    });
  }

  creerProjetVide(): Projet {
    return { id: '', nom: '', description: '', equipe: '', progression: 0, budget: 0, devise: 'USD', echeance: '', statut: 'En attente', priorite: 'medium', icone: 'folder-outline' };
  }

  changerFiltre(statut: string): void { this.filtreActif = statut; }
  recharger(): void { this.erreurChargement = ''; this.chargerProjets(); }
  tachesOuvertes(projectId: string): boolean { return this.projetsAvecTaches.has(projectId); }
  tachesEnChargement(projectId: string): boolean { return this.chargementTaches.has(projectId); }
  async basculerTaches(projet: Projet): Promise<void> {
    if (this.tachesOuvertes(projet.id)) { this.projetsAvecTaches.delete(projet.id); return; }
    this.projetsAvecTaches.add(projet.id);
    if (this.chargementTaches.has(projet.id)) return;
    this.chargementTaches.add(projet.id);
    this.api.listTasks(projet.id).subscribe({
      next: tasks => { this.tachesParProjet = { ...this.tachesParProjet, [projet.id]: tasks }; this.chargementTaches.delete(projet.id); },
      error: error => { this.chargementTaches.delete(projet.id); this.projetsAvecTaches.delete(projet.id); void this.afficherErreur(error); }
    });
  }

  async creerTache(projet: Projet): Promise<void> {
    const dialog = await this.alertController.create({
      header: 'Nouvelle tâche',
      inputs: [
        { name: 'title', type: 'text', placeholder: 'Titre de la tâche', attributes: { maxlength: 160 } },
        { name: 'description', type: 'textarea', placeholder: 'Description (facultative)', attributes: { maxlength: 3000 } }
      ],
      buttons: [{ text: 'Annuler', role: 'cancel' }, { text: 'Créer', role: 'confirm' }]
    });
    await dialog.present();
    const result = await dialog.onDidDismiss<{ title?: string; description?: string }>();
    const title = result.data?.title?.trim();
    if (result.role !== 'confirm' || !title) return;
    this.api.createTask(projet.id, { title, description: result.data?.description?.trim() ?? '', status: 'todo' }).subscribe({
      next: task => { this.tachesParProjet = { ...this.tachesParProjet, [projet.id]: [task, ...(this.tachesParProjet[projet.id] ?? [])] }; },
      error: error => { void this.afficherErreur(error); }
    });
  }

  changerEtatTache(tache: Task): void {
    const status = tache.status === 'done' ? 'todo' : 'done';
    this.api.updateTask(tache._id, { status }).subscribe({
      next: saved => { this.tachesParProjet = { ...this.tachesParProjet, [saved.projectId]: (this.tachesParProjet[saved.projectId] ?? []).map(item => item._id === saved._id ? saved : item) }; },
      error: error => { void this.afficherErreur(error); }
    });
  }

  supprimerTache(tache: Task): void {
    this.api.deleteTask(tache._id).subscribe({
      next: () => { this.tachesParProjet = { ...this.tachesParProjet, [tache.projectId]: (this.tachesParProjet[tache.projectId] ?? []).filter(item => item._id !== tache._id) }; },
      error: error => { void this.afficherErreur(error); }
    });
  }
  ouvrirFormulaire(): void { this.projetEnEdition = false; this.projetSelectionneId = null; this.nouveauProjet = this.creerProjetVide(); this.formulaireOuvert = true; }
  fermerFormulaire(): void { this.formulaireOuvert = false; this.projetEnEdition = false; this.projetSelectionneId = null; this.nouveauProjet = this.creerProjetVide(); }

  async ajouterProjet(): Promise<void> {
    const projet = this.nouveauProjet;
    if (!projet.nom.trim() || !projet.description.trim() || !projet.equipe.trim() || !projet.echeance || Number(projet.budget) <= 0) {
      await this.afficherToast('Renseignez tous les champs obligatoires et un budget supérieur à zéro.', 'warning');
      return;
    }
    const input = this.toInput(projet);
    const edition = this.projetEnEdition;
    this.chargement = true;
    const request = edition && this.projetSelectionneId
      ? this.api.updateProject(this.projetSelectionneId, input)
      : this.api.createProject(input);
    request.subscribe({
      next: saved => {
        const mapped = this.fromApi(saved);
        this.projets = edition
          ? this.projets.map(item => item.id === mapped.id ? mapped : item)
          : [mapped, ...this.projets];
        this.chargement = false;
        this.fermerFormulaire();
        void this.afficherToast(edition ? 'Les modifications ont été enregistrées.' : 'Le projet a été ajouté.', 'success');
      },
      error: error => { this.chargement = false; void this.afficherErreur(error); }
    });
  }

  modifierProjet(projet: Projet): void { this.nouveauProjet = { ...projet }; this.projetSelectionneId = projet.id; this.projetEnEdition = true; this.formulaireOuvert = true; }

  async supprimerProjet(id: string): Promise<void> {
    const projet = this.projets.find(item => item.id === id);
    const confirmation = await this.alertController.create({ header: 'Supprimer ce projet ?', message: `« ${projet?.nom ?? 'Ce projet'} » et ses tâches seront supprimés.`, buttons: [{ text: 'Annuler', role: 'cancel' }, { text: 'Supprimer', role: 'destructive' }] });
    await confirmation.present();
    if ((await confirmation.onDidDismiss()).role !== 'destructive') return;
    this.api.deleteProject(id).subscribe({
      next: () => { this.projets = this.projets.filter(item => item.id !== id); void this.afficherToast('Le projet a été supprimé.', 'success'); },
      error: error => { void this.afficherErreur(error); }
    });
  }

  mettreAJourProgression(projet: Projet, event: any): void {
    const progress = Number(event.detail.value);
    if (!Number.isFinite(progress) || progress < 0 || progress > 100) return;
    const status: StatutAffiche = progress === 100 ? 'Terminé' : projet.statut === 'Terminé' ? 'En cours' : projet.statut;
    this.enregistrerChangement(projet, { progress, status: this.toApiStatus(status) });
  }

  suspendreProjet(projet: Projet): void {
    const status: StatutAffiche = projet.statut === 'Suspendu' ? 'En cours' : 'Suspendu';
    this.enregistrerChangement(projet, { status: this.toApiStatus(status) });
  }

  obtenirCouleurStatut(statut: StatutAffiche): string {
    return ({ 'En cours': 'in-progress', 'En attente': 'waiting', 'Terminé': 'completed', Suspendu: 'suspended', Annulé: 'suspended' } as Record<StatutAffiche, string>)[statut];
  }

  private chargerProjets(): void {
    this.chargement = true;
    this.api.listProjects().subscribe({
      next: projects => { this.projets = projects.map(project => this.fromApi(project)); this.chargement = false; this.erreurChargement = ''; },
      error: error => { this.projets = []; this.chargement = false; this.erreurChargement = this.messageErreur(error); }
    });
  }

  private enregistrerChangement(projet: Projet, change: Partial<ProjectInput>): void {
    this.api.updateProject(projet.id, change).subscribe({
      next: saved => { const mapped = this.fromApi(saved); this.projets = this.projets.map(item => item.id === mapped.id ? mapped : item); },
      error: error => { void this.afficherErreur(error); }
    });
  }

  private fromApi(project: Project): Projet {
    const labels: Record<ProjectStatus, StatutAffiche> = { planned: 'En attente', active: 'En cours', on_hold: 'Suspendu', completed: 'Terminé', cancelled: 'Annulé' };
    return { id: project._id, nom: project.title, description: project.description ?? '', equipe: project.team ?? '', progression: project.progress ?? 0, budget: project.budget ?? 0, devise: project.currency ?? 'USD', echeance: project.dueDate ? project.dueDate.slice(0, 10) : '', statut: labels[project.status], priorite: project.priority, icone: 'folder-outline' };
  }

  private toInput(project: Projet): ProjectInput {
    return { title: project.nom.trim(), description: project.description.trim(), status: this.toApiStatus(project.statut), priority: project.priorite, team: project.equipe.trim(), budget: Number(project.budget), currency: project.devise, progress: Number(project.progression), ...(project.echeance ? { dueDate: new Date(`${project.echeance}T12:00:00`).toISOString() } : {}) };
  }

  private toApiStatus(status: StatutAffiche): ProjectStatus {
    return ({ 'En attente': 'planned', 'En cours': 'active', Suspendu: 'on_hold', 'Terminé': 'completed', Annulé: 'cancelled' } as Record<StatutAffiche, ProjectStatus>)[status];
  }

  private async afficherErreur(error: unknown): Promise<void> { await this.afficherToast(this.messageErreur(error), 'warning'); }
  private messageErreur(error: unknown): string {
    if (error instanceof HttpErrorResponse) return error.error?.error ?? 'Connexion au serveur impossible. Vérifiez que l’API est démarrée.';
    return 'Une erreur inattendue est survenue.';
  }
  private async afficherToast(message: string, couleur: 'success' | 'warning'): Promise<void> { const toast = await this.toastController.create({ message, duration: 2600, position: 'bottom', color: couleur }); await toast.present(); }
}
