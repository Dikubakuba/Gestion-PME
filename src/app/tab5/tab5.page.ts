import { Component } from '@angular/core';
import { AlertController, ToastController } from '@ionic/angular/lazy';
import { Router } from '@angular/router';
import { AuthService } from '../auth/auth.service';
import { ThemeService } from '../theme/theme.service';
interface MenuItem { titre: string; description: string; icone: string; couleur: string; fond: string; }

@Component({ selector: 'app-tab5', templateUrl: './tab5.page.html', styleUrls: ['./tab5.page.scss'], standalone: false })
export class Tab5Page {
  notificationsEnabled = true;
  photoSaving = false;
  photoError = '';
  constructor(readonly auth: AuthService, private router: Router, private alerts: AlertController, private toasts: ToastController, readonly themeService: ThemeService) {}
  get user() { return this.auth.user; }
  get initials(): string { return (this.user?.name ?? '').split(/\s+/).slice(0, 2).map(part => part[0] ?? '').join('').toUpperCase(); }
  basculerTheme(): void { this.themeService.setTheme(this.themeService.isDark ? 'light' : 'dark'); }

  async photoChanged(event: Event): Promise<void> {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    input.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/') || file.size > 8 * 1024 * 1024) { this.photoError = 'Choisissez une image de 8 Mo maximum.'; return; }
    this.photoError = ''; this.photoSaving = true;
    try {
      const image = await createImageBitmap(file);
      const scale = Math.min(1, 512 / Math.max(image.width, image.height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(image.width * scale)); canvas.height = Math.max(1, Math.round(image.height * scale));
      const context = canvas.getContext('2d');
      if (!context) throw new Error('Image invalide');
      context.drawImage(image, 0, 0, canvas.width, canvas.height); image.close();
      this.auth.updateProfile({ avatarUrl: canvas.toDataURL('image/jpeg', 0.78) }).subscribe({
        next: () => { this.photoSaving = false; void this.toast('Photo de profil mise à jour.'); },
        error: error => { this.photoSaving = false; this.photoError = error.error?.error || 'Impossible d’enregistrer la photo.'; },
      });
    } catch { this.photoSaving = false; this.photoError = 'Cette image ne peut pas être utilisée.'; }
  }

  async agir(titre: string): Promise<void> {
    if (titre === 'Administration') { await this.router.navigateByUrl('/tabs/admin'); return; }
    if (titre === 'Notifications') { this.notificationsEnabled = !this.notificationsEnabled; await this.toast(this.notificationsEnabled ? 'Notifications activées.' : 'Notifications désactivées.'); return; }
    if (titre === 'Facturation & paiements') { await this.router.navigateByUrl('/tabs/tab3'); return; }
    if (titre === 'Rôles et autorisations') { await this.router.navigateByUrl('/tabs/tab4'); return; }
    if (titre === 'Activité & discussions') { await this.router.navigateByUrl('/tabs/tab6'); return; }
    if (titre === 'Informations de l’entreprise') { const dialog = await this.alerts.create({ header: 'Informations de l’entreprise', message: `${this.user?.companyName || 'Entreprise'} · Services et équipe`, buttons: ['Fermer'] }); await dialog.present(); return; }
    if (titre === 'Aide & assistance') { const dialog = await this.alerts.create({ header: 'Centre d’assistance', message: 'Pour obtenir de l’aide, contactez votre administrateur d’espace.', buttons: ['Fermer'] }); await dialog.present(); return; }
    if (titre === 'Confidentialité & sécurité') await this.toast('Votre compte est protégé par une connexion sécurisée.');
  }
  async deconnexion(): Promise<void> {
    const dialog = await this.alerts.create({ header: 'Se déconnecter ?', message: 'Votre session sur cet appareil sera fermée.', buttons: [{ text: 'Annuler', role: 'cancel' }, { text: 'Se déconnecter', role: 'destructive' }] });
    await dialog.present();
    if ((await dialog.onDidDismiss()).role === 'destructive') { this.auth.signOut(); await this.router.navigateByUrl('/connexion', { replaceUrl: true }); }
  }
  private async toast(message: string): Promise<void> { const toast = await this.toasts.create({ message, duration: 2000, position: 'bottom' }); await toast.present(); }
  gestion: MenuItem[] = [
    { titre: 'Activité & discussions', description: 'Actualités du service et messagerie', icone: 'chatbubbles-outline', couleur: '#4469d8', fond: '#edf2ff' },
    { titre: 'Informations de l’entreprise', description: 'Coordonnées et identité', icone: 'business-outline', couleur: '#168654', fond: '#e9f8f0' },
    { titre: 'Facturation & paiements', description: 'Moyens de paiement et factures', icone: 'card-outline', couleur: '#168654', fond: '#e9f8f0' },
    { titre: 'Rôles et autorisations', description: 'Accès des collaborateurs', icone: 'shield-checkmark-outline', couleur: '#8658c8', fond: '#f3edff' },
  ];
  preferences: MenuItem[] = [
    { titre: 'Notifications', description: 'Alertes de projets et rappels', icone: 'notifications-outline', couleur: '#d97736', fond: '#fff2e9' },
    { titre: 'Confidentialité & sécurité', description: 'Mot de passe et connexion', icone: 'lock-closed-outline', couleur: '#50728c', fond: '#edf4f8' },
    { titre: 'Aide & assistance', description: 'Centre d’aide et contact support', icone: 'help-circle-outline', couleur: '#16819a', fond: '#e7f7fa' },
  ];
}
