import { Component, OnInit } from '@angular/core';
import { AlertController, ToastController } from '@ionic/angular';
import { AdminCollection, AdminUser, ApiService } from '../data/api.service';
import { AuthService } from '../auth/auth.service';

@Component({ selector: 'app-admin', templateUrl: './admin.page.html', styleUrls: ['./admin.page.scss'], standalone: false })
export class AdminPage implements OnInit {
  readonly collections: { key: AdminCollection; label: string }[] = [
    { key: 'projects', label: 'Projets' }, { key: 'tasks', label: 'Tâches' }, { key: 'financeOperations', label: 'Finances' }, { key: 'activityPosts', label: 'Publications' },
  ];
  stats: Record<string, number> = {};
  users: AdminUser[] = [];
  selected: AdminCollection = 'projects';
  records: Record<string, unknown>[] = [];
  editingId: string | null = null;
  form: Record<string, unknown> = {};
  busy = false;
  invite = { name: '', email: '', password: '' };

  constructor(private api: ApiService, public auth: AuthService, private alerts: AlertController, private toasts: ToastController) {}
  ngOnInit(): void { this.refresh(); }
  get fields(): string[] {
    if (this.selected === 'projects') return ['title', 'description', 'status', 'priority', 'team', 'budget', 'progress'];
    if (this.selected === 'tasks') return ['title', 'description', 'status', 'dueDate'];
    if (this.selected === 'activityPosts') return ['text'];
    return ['label', 'category', 'type', 'amount', 'date'];
  }
  refresh(): void {
    this.busy = true;
    this.api.adminOverview().subscribe({ next: value => this.stats = value, error: () => this.notify('Impossible de charger les indicateurs.') });
    this.api.adminUsers().subscribe({ next: value => this.users = value, error: () => this.notify('Accès administrateur requis.') });
    this.loadRecords();
  }
  loadRecords(): void {
    this.busy = true;
    this.api.adminData(this.selected).subscribe({ next: value => { this.records = value; this.busy = false; }, error: () => { this.busy = false; this.notify('Impossible de charger ces données.'); } });
  }
  selectCollection(event: CustomEvent): void { this.selected = event.detail.value as AdminCollection; this.editingId = null; this.loadRecords(); }
  edit(item: Record<string, unknown>): void { this.editingId = String(item['id']); this.form = Object.fromEntries(this.fields.map(field => [field, item[field] ?? ''])); }
  save(): void {
    if (!this.editingId) return;
    this.api.updateAdminRecord(this.selected, this.editingId, this.form).subscribe({ next: () => { this.editingId = null; this.loadRecords(); this.notify('Modifications enregistrées.'); }, error: () => this.notify('La modification a échoué.') });
  }
  async remove(item: Record<string, unknown>): Promise<void> {
    const alert = await this.alerts.create({ header: 'Supprimer cet élément ?', message: 'Cette action est définitive. Les tâches d’un projet seront aussi supprimées.', buttons: [{ text: 'Annuler', role: 'cancel' }, { text: 'Supprimer', role: 'destructive' }] });
    await alert.present();
    const result = await alert.onDidDismiss();
    if (result.role !== 'destructive') return;
    this.api.deleteAdminRecord(this.selected, String(item['id'])).subscribe({ next: () => { this.records = this.records.filter(row => row['id'] !== item['id']); this.notify('Élément supprimé.'); this.api.adminOverview().subscribe(value => this.stats = value); }, error: () => this.notify('La suppression a échoué.') });
  }
  setRole(user: AdminUser, role: AdminUser['role']): void {
    this.api.setUserRole(user.id, role).subscribe({ next: updated => { user.role = updated.role; this.notify('Rôle mis à jour.'); }, error: () => this.notify('Impossible de modifier ce rôle.') });
  }
  addMember(): void {
    this.api.createAdminUser(this.invite).subscribe({ next: user => { this.users = [...this.users, user]; this.invite = { name: '', email: '', password: '' }; this.notify('Compte membre créé.'); this.api.adminOverview().subscribe(value => this.stats = value); }, error: () => this.notify('Création refusée. Vérifie l’adresse et le mot de passe (12 caractères minimum).') });
  }
  async removeUser(user: AdminUser): Promise<void> {
    const alert = await this.alerts.create({ header: 'Supprimer ce compte ?', message: `${user.name} ne pourra plus se connecter.`, buttons: [{ text: 'Annuler', role: 'cancel' }, { text: 'Supprimer', role: 'destructive' }] });
    await alert.present();
    if ((await alert.onDidDismiss()).role !== 'destructive') return;
    this.api.deleteAdminUser(user.id).subscribe({ next: () => { this.users = this.users.filter(item => item.id !== user.id); this.notify('Compte supprimé.'); this.api.adminOverview().subscribe(value => this.stats = value); }, error: () => this.notify('Impossible de supprimer ce compte.') });
  }
  display(item: Record<string, unknown>): string { const label = item['title'] || item['label'] || item['text'] || item['name'] || item['id'] || 'Élément'; return String(label).slice(0, 90); }
  private async notify(message: string): Promise<void> { const toast = await this.toasts.create({ message, duration: 2400, position: 'bottom' }); await toast.present(); }
}
