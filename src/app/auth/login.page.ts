import { Component } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from './auth.service';

@Component({ selector: 'app-login', templateUrl: './login.page.html', styleUrls: ['./login.page.scss'], standalone: false })
export class LoginPage {
  email = '';
  password = '';
  erreur = '';
  motDePasseVisible = false;
  chargement = false;

  constructor(private auth: AuthService, private router: Router, private route: ActivatedRoute) {}

  connexion(): void {
    this.erreur = '';
    if (!this.email.trim() || !this.password) {
      this.erreur = 'Saisissez votre adresse e-mail et votre mot de passe.';
      return;
    }
    this.chargement = true;
    if (!this.auth.signIn(this.email, this.password)) {
      this.erreur = 'Identifiants incorrects. Utilisez le compte de démonstration affiché.';
      this.chargement = false;
      return;
    }
    const destination = this.route.snapshot.queryParamMap.get('retour') || '/tabs/tab1';
    void this.router.navigateByUrl(destination);
  }

  utiliserCompteDemo(): void { this.email = 'amina@outsourced.cd'; this.password = 'Demo2026!'; }
}
