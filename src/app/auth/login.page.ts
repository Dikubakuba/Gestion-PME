import { Component } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { ActivatedRoute, Router } from '@angular/router';
import { finalize } from 'rxjs';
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
    const email = this.email.trim().toLowerCase();
    if (!email || !this.password) {
      this.erreur = 'Saisissez votre adresse e-mail et votre mot de passe.';
      return;
    }
    if (this.modeInscription && (!this.nom.trim() || this.nom.trim().length > 100 || !this.entreprise.trim() || this.entreprise.trim().length > 120)) {
      this.erreur = 'Saisissez un nom (100 caractères maximum) et une entreprise (120 caractères maximum).';
      return;
    }
    if (this.modeInscription && (this.password.length < 8 || this.password.length > 72)) {
      this.erreur = 'Le mot de passe doit contenir entre 8 et 72 caractères.';
      return;
    }

    this.chargement = true;
    const request = this.modeInscription
      ? this.auth.register({ name: this.nom, email, password: this.password, companyName: this.entreprise })
      : this.auth.signIn(email, this.password);
    request.pipe(finalize(() => { this.chargement = false; })).subscribe({
      next: () => {
        const destination = this.route.snapshot.queryParamMap.get('retour') || '/tabs/tab1';
        void this.router.navigateByUrl(destination);
      },
      error: (error: HttpErrorResponse) => {
        this.erreur = error.error?.error || (error.status === 0
          ? 'Serveur injoignable. Vérifiez l’adresse API, le réseau et CORS.'
          : 'La connexion a échoué. Réessayez.');
      },
    });
  }

  basculerMode(): void { this.modeInscription = !this.modeInscription; this.erreur = ''; }
}