import { Component } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from './auth.service';

@Component({ selector: 'app-login', templateUrl: './login.page.html', styleUrls: ['./login.page.scss'], standalone: false })
export class LoginPage {
  email = '';
  password = '';
  erreur = '';
  motDePasseVisible = false;
  chargement = false;
  modeInscription = false;
  nom = '';
  entreprise = '';

  constructor(private auth: AuthService, private router: Router, private route: ActivatedRoute) {}

  connexion(): void {
    this.erreur = '';
    if (!this.email.trim() || !this.password) {
      this.erreur = 'Saisissez votre adresse e-mail et votre mot de passe.';
      return;
    }
    this.chargement = true;
    const demande = this.modeInscription
      ? this.auth.register({ name: this.nom, email: this.email, password: this.password, companyName: this.entreprise })
      : this.auth.signIn(this.email, this.password);
    demande.subscribe({
      next: () => {
        const destination = this.route.snapshot.queryParamMap.get('retour') || '/tabs/tab1';
        void this.router.navigateByUrl(destination);
      },
      error: (error: HttpErrorResponse) => {
        this.erreur = error.error?.error || 'Le serveur est injoignable. Vérifiez son démarrage et l’adresse API.';
        this.chargement = false;
      }
    });
  }

  basculerMode(): void { this.modeInscription = !this.modeInscription; this.erreur = ''; }
}
