import { Component } from '@angular/core';
import { AlertController, ToastController } from '@ionic/angular/lazy';
import { FinanceDataService, OperationFinanciere, OperationType } from '../data/finance-data.service';

@Component({ selector: 'app-tab3', templateUrl: 'tab3.page.html', styleUrls: ['tab3.page.scss'], standalone: false })
export class Tab3Page {
  formulaireOuvert = false;
  nouvelle: Omit<OperationFinanciere, 'id'> = this.operationVide();
  constructor(private donnees: FinanceDataService, private alert: AlertController, private toast: ToastController) {}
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
      const toast = await this.toast.create({ message: 'Saisissez un libellé, une catégorie et un montant valide.', duration: 2400, color: 'warning' });
      await toast.present(); return;
    }
    this.donnees.ajouter({ ...this.nouvelle, montant, date: 'Aujourd’hui' });
    this.fermerFormulaire();
    const toast = await this.toast.create({ message: 'Opération ajoutée au journal.', duration: 2000, color: 'success' });
    await toast.present();
  }
  async supprimerOperation(operation: OperationFinanciere): Promise<void> {
    const dialog = await this.alert.create({ header: 'Supprimer cette opération ?', message: operation.libelle, buttons: [{ text: 'Annuler', role: 'cancel' }, { text: 'Supprimer', role: 'destructive' }] });
    await dialog.present();
    const result = await dialog.onDidDismiss();
    if (result.role === 'destructive') this.donnees.supprimer(operation.id);
  }
  private operationVide(): Omit<OperationFinanciere, 'id'> { return { libelle: '', categorie: '', date: 'Aujourd’hui', montant: 0, type: 'Recette' as OperationType }; }
}
