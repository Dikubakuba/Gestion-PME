import { Component } from '@angular/core';
import { AlertController, ToastController } from '@ionic/angular/lazy';
import { HttpErrorResponse } from '@angular/common/http';
import { FinanceDataService, OperationFinanciere, OperationType } from '../data/finance-data.service';
import { AuthService } from '../auth/auth.service';

@Component({ selector: 'app-tab3', templateUrl: 'tab3.page.html', styleUrls: ['tab3.page.scss'], standalone: false })
export class Tab3Page {
  formulaireOuvert = false;
  saving = false;
  nouvelle: Omit<OperationFinanciere, 'id'> = this.operationVide();

  constructor(readonly auth: AuthService, readonly donnees: FinanceDataService, private alert: AlertController, private toast: ToastController) {}

  ionViewWillEnter(): void { this.donnees.charger(); }

  get operations(): OperationFinanciere[] { return this.donnees.operations; }
  get recettes(): number { return this.donnees.totalRecettes; }
  get depenses(): number { return this.donnees.totalDepenses; }
  get solde(): number { return this.recettes - this.depenses; }

  get categoriesDepenses(): { nom: string; montant: number; largeur: number }[] {
    const grouped = this.operations.filter(o => o.type === 'Dépense').reduce((map, o) => map.set(o.categorie, (map.get(o.categorie) ?? 0) + o.montant), new Map<string, number>());
    const max = Math.max(...grouped.values(), 1);
    return [...grouped].map(([nom, montant]) => ({ nom, montant, largeur: Math.round(montant / max * 100) }));
  }

  ouvrirFormulaire(): void { this.nouvelle = this.operationVide(); this.formulaireOuvert = true; }
  fermerFormulaire(): void { this.formulaireOuvert = false; }

  async ajouterOperation(): Promise<void> {
    const montant = Number(this.nouvelle.montant);
    if (!this.nouvelle.libelle.trim() || !this.nouvelle.categorie.trim() || !Number.isFinite(montant) || montant <= 0) {
      await this.afficherToast('Saisissez un libellé, une catégorie et un montant valide.', 'warning');
      return;
    }
    this.saving = true;
    this.donnees.ajouter({ ...this.nouvelle, montant }).subscribe({
      next: () => { this.saving = false; this.fermerFormulaire(); void this.afficherToast('Opération enregistrée sur le serveur.', 'success'); },
      error: error => { this.saving = false; void this.afficherToast(this.messageErreur(error), 'warning'); }
    });
  }

  async supprimerOperation(operation: OperationFinanciere): Promise<void> {
    const dialog = await this.alert.create({ header: 'Supprimer cette opération ?', message: operation.libelle, buttons: [{ text: 'Annuler', role: 'cancel' }, { text: 'Supprimer', role: 'destructive' }] });
    await dialog.present();
    if ((await dialog.onDidDismiss()).role !== 'destructive') return;
    this.donnees.supprimer(operation.id).subscribe({
      error: error => { void this.afficherToast(this.messageErreur(error), 'warning'); }
    });
  }

  private operationVide(): Omit<OperationFinanciere, 'id'> { return { libelle: '', categorie: '', date: new Date().toISOString(), montant: 0, type: 'Recette' as OperationType }; }
  private messageErreur(error: unknown): string { return error instanceof HttpErrorResponse ? error.error?.error ?? 'Connexion au serveur impossible.' : 'Une erreur inattendue est survenue.'; }
  private async afficherToast(message: string, color: 'success' | 'warning'): Promise<void> { const toast = await this.toast.create({ message, duration: 2500, color, position: 'bottom' }); await toast.present(); }
}
