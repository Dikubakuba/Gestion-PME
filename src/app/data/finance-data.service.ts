import { Injectable } from '@angular/core';
import { Observable, map, tap } from 'rxjs';
import { ApiService, FinanceOperation } from './api.service';

export type OperationType = 'Recette' | 'Dépense';
export interface OperationFinanciere {
  id: string;
  libelle: string;
  categorie: string;
  date: string;
  montant: number;
  type: OperationType;
}

@Injectable({ providedIn: 'root' })
export class FinanceDataService {
  private donnees: OperationFinanciere[] = [];
  loading = true;
  loadError = '';

  constructor(private api: ApiService) {}

  get operations(): OperationFinanciere[] { return this.donnees; }
  get totalRecettes(): number { return this.donnees.filter(o => o.type === 'Recette').reduce((sum, o) => sum + o.montant, 0); }
  get totalDepenses(): number { return this.donnees.filter(o => o.type === 'Dépense').reduce((sum, o) => sum + o.montant, 0); }

  charger(): void {
    this.loading = true;
    this.api.listFinanceOperations().subscribe({
      next: items => { this.donnees = items.map(item => this.fromApi(item)); this.loading = false; this.loadError = ''; },
      error: () => { this.loading = false; this.loadError = 'Impossible de charger les opérations financières depuis le serveur.'; }
    });
  }

  ajouter(operation: Omit<OperationFinanciere, 'id'>): Observable<OperationFinanciere> {
    const input = {
      label: operation.libelle.trim(),
      category: operation.categorie.trim(),
      amount: Number(operation.montant),
      type: operation.type === 'Recette' ? 'income' as const : 'expense' as const,
      date: operation.date ? new Date(operation.date).toISOString() : new Date().toISOString(),
    };
    return this.api.createFinanceOperation(input).pipe(
      map(item => this.fromApi(item)),
      tap(item => { this.donnees = [item, ...this.donnees]; }),
    );
  }

  supprimer(id: string): Observable<void> {
    return this.api.deleteFinanceOperation(id).pipe(
      tap(() => { this.donnees = this.donnees.filter(item => item.id !== id); }),
    );
  }

  private fromApi(item: FinanceOperation): OperationFinanciere {
    return {
      id: item.id,
      libelle: item.label,
      categorie: item.category,
      date: item.date,
      montant: item.amount,
      type: item.type === 'income' ? 'Recette' : 'Dépense',
    };
  }
}
