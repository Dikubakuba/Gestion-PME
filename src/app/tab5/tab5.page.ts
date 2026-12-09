import { Component } from '@angular/core';
import { AlertController, ToastController } from '@ionic/angular/lazy';
import { Router } from '@angular/router';
import { AuthService } from '../auth/auth.service';
import { ThemeService } from '../theme/theme.service';
interface MenuItem { titre: string; description: string; icone: string; couleur: string; fond: string; }
@Component({ selector: 'app-tab5', templateUrl: './tab5.page.html', styleUrls: ['./tab5.page.scss'], standalone: false })
export class Tab5Page {
  notificationsEnabled = true;
  constructor(readonly auth: AuthService, private router: Router, private alerts: AlertController, private toasts: ToastController, readonly themeService: ThemeService) {}
  get user() { return this.auth.user; }

  basculerTheme(): void {
    this.themeService.setTheme(this.themeService.isDark ? 'light' : 'dark');
  }

  async agir(titre: string): Promise<void> {
    if (titre === 'Notifications') {
      this.notificationsEnabled = !this.notificationsEnabled;
      await this.toast(this.notificationsEnabled ? 'Notifications activées.' : 'Notifications désactivées.');
      return;
    }
    if (titre === 'Facturation & paiements') { await this.router.navigateByUrl('/tabs/tab3'); return; }
    if (titre === 'Rôles et autorisations') { await this.router.navigateByUrl('/tabs/tab4'); return; }
    if (titre === 'Informations de l’entreprise') {
      const dialog = await this.alerts.create({ header: 'Informations de l’entreprise', message: 'OUTSOURCED · Services numériques · Kinshasa, RDC', buttons: ['Fermer'] });
      await dialog.present(); return;
    }
    if (titre === 'Aide & assistance') {
      const dialog = await this.alerts.create({ header: 'Centre d’assistance', message: 'Pour obtenir de l’aide, contactez votre administrateur d’espace.', buttons: ['Fermer'] });
      await dialog.present(); return;
    }
    if (titre === 'Confidentialité & sécurité') {
      await this.toast('La sécurité avancée nécessite une authentification côté serveur.');
    }
  }

  async deconnexion(): Promise<void> {
    const dialog = await this.alerts.create({ header: 'Se déconnecter ?', message: 'Votre session sur cet appareil sera fermée.', buttons: [{ text: 'Annuler', role: 'cancel' }, { text: 'Se déconnecter', role: 'destructive' }] });
    await dialog.present();
    if ((await dialog.onDidDismiss()).role === 'destructive') { this.auth.signOut(); await this.router.navigateByUrl('/connexion', { replaceUrl: true }); }
  }

  private async toast(message: string): Promise<void> { const toast = await this.toasts.create({ message, duration: 2000, position: 'bottom' }); await toast.present(); }

  gestion: MenuItem[] = [
    { titre: 'Informations de l’entreprise', description: 'Coordonnées, activité et identité', icone: 'business-outline', couleur: '#4469d8', fond: '#edf2ff' },
    { titre: 'Facturation & paiements', description: 'Moyens de paiement et factures', icone: 'card-outline', couleur: '#168654', fond: '#e9f8f0' },
    { titre: 'Rôles et autorisations', description: 'Accès de vos collaborateurs', icone: 'shield-checkmark-outline', couleur: '#8658c8', fond: '#f3edff' },
  ];
  preferences: MenuItem[] = [
    { titre: 'Notifications', description: 'Alertes de projets et rappels', icone: 'notifications-outline', couleur: '#d97736', fond: '#fff2e9' },
    { titre: 'Confidentialité & sécurité', description: 'Mot de passe et connexion', icone: 'lock-closed-outline', couleur: '#50728c', fond: '#edf4f8' },
    { titre: 'Aide & assistance', description: 'Centre d’aide et contact support', icone: 'help-circle-outline', couleur: '#16819a', fond: '#e7f7fa' },
  ];
}
