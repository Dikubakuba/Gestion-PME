import { Injectable } from '@angular/core';

export type OperationType = 'Recette' | 'Dépense';
export interface OperationFinanciere { id: number; libelle: string; categorie: string; date: string; montant: number; type: OperationType; }

@Injectable({ providedIn: 'root' })
export class FinanceDataService {
  private readonly key = 'outsourced.operations.v1';
  private readonly initial: OperationFinanciere[] = [
    { id: 1, libelle: 'Facture plateforme web', categorie: 'Prestation client', date: 'Aujourd’hui', montant: 2400, type: 'Recette' },
    { id: 2, libelle: 'Abonnement logiciel', categorie: 'Outils & services', date: 'Aujourd’hui', montant: 89, type: 'Dépense' },
    { id: 3, libelle: 'Conseil stratégique', categorie: 'Prestation client', date: 'Hier', montant: 1250, type: 'Recette' },
    { id: 4, libelle: 'Fournitures de bureau', categorie: 'Frais généraux', date: '12 déc. 2026', montant: 156, type: 'Dépense' },
  ];

  get operations(): OperationFinanciere[] {
    try {
      const raw = localStorage.getItem(this.key);
      const saved: unknown = raw ? JSON.parse(raw) : null;
      return Array.isArray(saved) ? saved as OperationFinanciere[] : [...this.initial];
    } catch { return [...this.initial]; }
  }

  get totalRecettes(): number { return this.operations.filter(o => o.type === 'Recette').reduce((sum, o) => sum + o.montant, 0); }
  get totalDepenses(): number { return this.operations.filter(o => o.type === 'Dépense').reduce((sum, o) => sum + o.montant, 0); }

  ajouter(operation: Omit<OperationFinanciere, 'id'>): void {
    const operations = this.operations;
    operations.unshift({ ...operation, id: Date.now() });
    this.enregistrer(operations);
  }

  supprimer(id: number): void { this.enregistrer(this.operations.filter(item => item.id !== id)); }
  private enregistrer(operations: OperationFinanciere[]): void { try { localStorage.setItem(this.key, JSON.stringify(operations)); } catch { /* stockage local indisponible */ } }
}
