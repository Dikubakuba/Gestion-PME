import { Component } from '@angular/core';
import { AlertController, ToastController } from '@ionic/angular/lazy';

interface Projet {
  id: number;
  nom: string;
  description: string;
  equipe: string;
  progression: number;
  budget: number;
  devise: string;
  echeance: string;
  statut: 'En attente' | 'En cours' | 'Terminé' | 'Suspendu';
  icone: string;
}

@Component({
  selector: 'app-tab2',
  templateUrl: './tab2.page.html',
  styleUrls: ['./tab2.page.scss'],
  standalone: false
})
export class Tab2Page {

  recherche = '';
  filtreActif = 'Tous';

  formulaireOuvert = false;
  projetEnEdition = false;
  projetSelectionneId: number | null = null;

  private readonly cleStockage = 'outsourced.projets.v1';
  private readonly projetsInitiaux: Projet[] = [
    {
      id: 1,
      nom: 'Développement OUTSOURCED',
      description: 'Création de la plateforme numérique de gestion de l’entreprise.',
      equipe: 'Équipe informatique',
      progression: 75,
      budget: 2500,
      devise: 'USD',
      echeance: '2026-12-30',
      statut: 'En cours',
      icone: 'laptop-outline'
    },
    {
      id: 2,
      nom: 'Développement TopUnivers',
      description: 'Plateforme d’information et d’orientation universitaire.',
      equipe: 'Équipe web',
      progression: 20,
      budget: 1800,
      devise: 'USD',
      echeance: '2027-01-15',
      statut: 'En attente',
      icone: 'globe-outline'
    },
    {
      id: 3,
      nom: 'Identité visuelle',
      description: 'Conception des éléments graphiques et de l’identité de marque.',
      equipe: 'Équipe design',
      progression: 100,
      budget: 600,
      devise: 'USD',
      echeance: '2026-11-10',
      statut: 'Terminé',
      icone: 'business-outline'
    },
    {
      id: 4,
      nom: 'Application mobile',
      description: 'Développement d’une application mobile pour les clients.',
      equipe: 'Équipe mobile',
      progression: 45,
      budget: 1200,
      devise: 'USD',
      echeance: '2027-02-20',
      statut: 'Suspendu',
      icone: 'phone-portrait-outline'
    }
  ];
  projets: Projet[] = this.chargerProjets();

  constructor(private alertController: AlertController, private toastController: ToastController) {}

  nouveauProjet: Projet = this.creerProjetVide();

  // Statistiques

  get totalProjets(): number {
    return this.projets.length;
  }

  get projetsEnCours(): number {
    return this.projets.filter(p => p.statut === 'En cours').length;
  }

  get projetsEnAttente(): number {
    return this.projets.filter(p => p.statut === 'En attente').length;
  }

  get projetsTermines(): number {
    return this.projets.filter(p => p.statut === 'Terminé').length;
  }

  get projetsFiltres(): Projet[] {
    return this.projets.filter(projet => {

      const correspondStatut =
        this.filtreActif === 'Tous' ||
        projet.statut === this.filtreActif;

      const correspondRecherche =
        `${projet.nom} ${projet.description} ${projet.equipe}`
          .toLocaleLowerCase()
          .includes(this.recherche.trim().toLocaleLowerCase());

      return correspondStatut && correspondRecherche;
    });
  }

  // Création d'un projet vide

  creerProjetVide(): Projet {
    return {
      id: 0,
      nom: '',
      description: '',
      equipe: '',
      progression: 0,
      budget: 0,
      devise: 'USD',
      echeance: '',
      statut: 'En attente',
      icone: 'folder-outline'
    };
  }

  // Filtres

  changerFiltre(statut: string): void {
    this.filtreActif = statut;
  }

  // Ouverture du formulaire

  ouvrirFormulaire(): void {
    this.projetEnEdition = false;
    this.projetSelectionneId = null;
    this.nouveauProjet = this.creerProjetVide();
    this.formulaireOuvert = true;
  }

  // Fermeture du formulaire

  fermerFormulaire(): void {
    this.formulaireOuvert = false;
    this.projetEnEdition = false;
    this.projetSelectionneId = null;
    this.nouveauProjet = this.creerProjetVide();
  }

  // Enregistrement du formulaire

  async ajouterProjet(): Promise<void> {

    if (
      !this.nouveauProjet.nom.trim() ||
      !this.nouveauProjet.description.trim() ||
      !this.nouveauProjet.equipe.trim() ||
      !this.nouveauProjet.echeance ||
      Number(this.nouveauProjet.budget) <= 0
    ) {
      await this.afficherToast('Renseignez les champs obligatoires et un budget supérieur à zéro.', 'warning');
      return;
    }

    if (this.projetEnEdition) {
      this.enregistrerModification();
      return;
    }

    const projet: Projet = {
      ...this.nouveauProjet,
      id: Date.now(),
      budget: Number(this.nouveauProjet.budget),
      progression: Number(this.nouveauProjet.progression)
    };

    this.projets.unshift(projet);
    this.sauvegarderProjets();

    this.fermerFormulaire();

    await this.afficherToast('Le projet a été ajouté.', 'success');
  }

  // Modification d'un projet

  modifierProjet(projet: Projet): void {
    this.nouveauProjet = { ...projet };
    this.projetSelectionneId = projet.id;
    this.projetEnEdition = true;
    this.formulaireOuvert = true;
  }

  enregistrerModification(): void {

    if (this.projetSelectionneId === null) {
      return;
    }

    const index = this.projets.findIndex(
      p => p.id === this.projetSelectionneId
    );

    if (index === -1) {
      return;
    }

    this.projets[index] = {
      ...this.nouveauProjet,
      id: this.projetSelectionneId,
      budget: Number(this.nouveauProjet.budget),
      progression: Number(this.nouveauProjet.progression)
    };
    this.projets = [...this.projets];
    this.sauvegarderProjets();

    this.fermerFormulaire();

    void this.afficherToast('Les modifications ont été enregistrées.', 'success');
  }

  // Suppression d'un projet

  async supprimerProjet(id: number): Promise<void> {
    const projet = this.projets.find(item => item.id === id);
    const confirmation = await this.alertController.create({
      header: 'Supprimer ce projet ?',
      message: `« ${projet?.nom ?? 'Ce projet'} » sera retiré de votre espace.`,
      buttons: [
        { text: 'Annuler', role: 'cancel' },
        { text: 'Supprimer', role: 'destructive' }
      ]
    });
    await confirmation.present();
    const { role } = await confirmation.onDidDismiss();
    if (role !== 'destructive') return;

    this.projets = this.projets.filter(
      projet => projet.id !== id
    );
    this.sauvegarderProjets();
    await this.afficherToast('Le projet a été supprimé.', 'success');
  }

  // Modification de la progression

  mettreAJourProgression(projet: Projet, event: any): void {

    const valeur = Number(event.detail.value);

    if (valeur < 0 || valeur > 100) {
      return;
    }

    projet.progression = valeur;

    if (valeur === 100) {
      projet.statut = 'Terminé';
    } else if (projet.statut === 'Terminé') {
      projet.statut = 'En cours';
    }
    this.projets = [...this.projets];
    this.sauvegarderProjets();
  }

  // Suspension et reprise

  suspendreProjet(projet: Projet): void {

    if (projet.statut === 'Suspendu') {
      projet.statut = 'En cours';
    } else {
      projet.statut = 'Suspendu';
    }
    this.projets = [...this.projets];
    this.sauvegarderProjets();
  }

  private chargerProjets(): Projet[] {
    try {
      const donnees = localStorage.getItem(this.cleStockage);
      if (donnees) {
        const parsed: unknown = JSON.parse(donnees);
        return Array.isArray(parsed) ? parsed as Projet[] : [...this.projetsInitiaux];
      }
      localStorage.setItem(this.cleStockage, JSON.stringify(this.projetsInitiaux));
      return [...this.projetsInitiaux];
    } catch {
      return [...this.projetsInitiaux];
    }
  }

  private sauvegarderProjets(): void {
    try { localStorage.setItem(this.cleStockage, JSON.stringify(this.projets)); } catch { /* stockage local indisponible */ }
  }

  private async afficherToast(message: string, couleur: 'success' | 'warning'): Promise<void> {
    const toast = await this.toastController.create({ message, duration: 2400, position: 'bottom', color: couleur });
    await toast.present();
  }

  // Gestion de la couleur du statut

  obtenirCouleurStatut(statut: string): string {

    switch (statut) {
      case 'En cours':
        return 'in-progress';

      case 'En attente':
        return 'waiting';

      case 'Terminé':
        return 'completed';

      case 'Suspendu':
        return 'suspended';

      default:
        return '';
    }
  }

}
