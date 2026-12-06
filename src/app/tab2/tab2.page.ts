import { Component } from '@angular/core';

interface Projet {
  id: number;
  nom: string;
  description: string;
  equipe: string;
  progression: number;
  budget: number;
  devise: string;
  echeance: string;
  statut: string;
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

  projets: Projet[] = [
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
        projet.nom.toLowerCase().includes(this.recherche.toLowerCase()) ||
        projet.equipe.toLowerCase().includes(this.recherche.toLowerCase());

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

  ajouterProjet(): void {

    if (
      !this.nouveauProjet.nom.trim() ||
      !this.nouveauProjet.description.trim() ||
      !this.nouveauProjet.equipe.trim() ||
      !this.nouveauProjet.echeance ||
      Number(this.nouveauProjet.budget) <= 0
    ) {
      alert('Veuillez remplir correctement tous les champs.');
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

    this.fermerFormulaire();

    alert('Projet ajouté avec succès !');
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

    this.fermerFormulaire();

    alert('Projet modifié avec succès !');
  }

  // Suppression d'un projet

  supprimerProjet(id: number): void {

    const confirmation = confirm(
      'Voulez-vous vraiment supprimer ce projet ?'
    );

    if (!confirmation) {
      return;
    }

    this.projets = this.projets.filter(
      projet => projet.id !== id
    );

    alert('Projet supprimé avec succès !');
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
  }

  // Suspension et reprise

  suspendreProjet(projet: Projet): void {

    if (projet.statut === 'Suspendu') {
      projet.statut = 'En cours';
    } else {
      projet.statut = 'Suspendu';
    }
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