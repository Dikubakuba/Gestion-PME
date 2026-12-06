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
  templateUrl: 'tab2.page.html',
  styleUrls: ['tab2.page.scss'],
  standalone: false
})
export class Tab2Page {

  recherche: string = '';
  filtreActif: string = 'Tous';

  projets: Projet[] = [
    {
      id: 1,
      nom: 'Développement OUTSOURCED',
      description: 'Création de la plateforme numérique de gestion de l’entreprise.',
      equipe: 'Équipe informatique',
      progression: 75,
      budget: 2500,
      devise: 'USD',
      echeance: '30 décembre 2026',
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
      echeance: '15 janvier 2027',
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
      echeance: '10 novembre 2026',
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
      echeance: '20 février 2027',
      statut: 'Suspendu',
      icone: 'phone-portrait-outline'
    }
  ];

  get projetsFiltres(): Projet[] {
    return this.projets.filter(projet => {

      const correspondStatut =
        this.filtreActif === 'Tous' ||
        projet.statut === this.filtreActif;

      const correspondRecherche =
        projet.nom.toLowerCase().includes(
          this.recherche.toLowerCase()
        );

      return correspondStatut && correspondRecherche;
    });
  }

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

  changerFiltre(statut: string): void {
    this.filtreActif = statut;
  }

}