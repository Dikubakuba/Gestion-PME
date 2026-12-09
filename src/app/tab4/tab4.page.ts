import { Component } from '@angular/core';
import { ToastController } from '@ionic/angular/lazy';
import { AuthService } from '../auth/auth.service';

interface Membre {
  nom: string;
  email: string;
  initiales: string;
  role: string;
  equipe: string;
  couleur: string;
  actif: boolean;
}

@Component({
  selector: 'app-tab4',
  templateUrl: './tab4.page.html',
  styleUrls: ['./tab4.page.scss'],
  standalone: false,
})
export class Tab4Page {
  constructor(readonly auth: AuthService, private toasts: ToastController) {}
  recherche = '';
  invitationOuverte = false;
  private readonly key = 'outsourced.equipe.v1';
  nouveau = { nom: '', email: '', role: '', equipe: '' };
  membres: Membre[] = this.charger();
  equipes = [
    {
      nom: 'Direction générale',
      responsable: 'Manasse Kavuanda',
      effectif: 3,
      icone: 'business-outline',
    },
    {
      nom: 'Informatique & produit',
      responsable: 'David Ilunga',
      effectif: 8,
      icone: 'code-slash-outline',
    },
    {
      nom: 'Commercial & marketing',
      responsable: 'Michael Bongonda',
      effectif: 6,
      icone: 'megaphone-outline',
    },
    {
      nom: 'Finance & administration',
      responsable: 'Manasse Kavuanda',
      effectif: 7,
      icone: 'calculator-outline',
    },
  ];
  get membresFiltres(): Membre[] {
    const query = this.recherche.trim().toLocaleLowerCase();
    return this.membres.filter((m) =>
      `${m.nom} ${m.email} ${m.role} ${m.equipe}`
        .toLocaleLowerCase()
        .includes(query),
    );
  }
  get membresActifs(): number {
    return this.membres.filter((m) => m.actif).length;
  }
  ouvrirInvitation(): void {
    this.nouveau = { nom: '', email: '', role: '', equipe: '' };
    this.invitationOuverte = true;
  }
  async inviter(): Promise<void> {
    const nom = this.nouveau.nom.trim();
    const email = this.nouveau.email.trim().toLocaleLowerCase();
    if (
      !nom ||
      !email.includes('@') ||
      !this.nouveau.role.trim() ||
      !this.nouveau.equipe.trim()
    ) {
      await this.toast('Vérifiez les informations du collaborateur.');
      return;
    }
    if (this.membres.some((m) => m.email === email)) {
      await this.toast('Cette adresse e-mail est déjà dans l’équipe.');
      return;
    }
    const initiales = nom
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0])
      .join('')
      .toLocaleUpperCase();
    this.membres = [
      {
        nom,
        email,
        initiales,
        role: this.nouveau.role.trim(),
        equipe: this.nouveau.equipe.trim(),
        couleur: '#edf2ff',
        actif: false,
      },
      ...this.membres,
    ];
    try {
      localStorage.setItem(this.key, JSON.stringify(this.membres));
    } catch {
      /* stockage local indisponible */
    }
    this.invitationOuverte = false;
    await this.toast('Le collaborateur a été ajouté à l’annuaire.');
  }
  private charger(): Membre[] {
    const initial: Membre[] = [
      {
        nom: 'Manasse Kavuanda',
        email: 'manassekd@outsourced.cd',
        initiales: 'assets/icon/ceo.jpeg',
        role: 'CEO Outsourced',
        equipe: 'Direction',
        couleur: '#e8eaff',
        actif: true,
      },
      {
        nom: 'David Ilunga',
        email: 'david@outsourced.cd',
        initiales: 'assets/icon/favicon.png',
        role: 'Chef de projet',
        equipe: 'Informatique',
        couleur: '#dff4eb',
        actif: true,
      },
      {
        nom: 'Sarah Kabeya',
        email: 'sarah@outsourced.cd',
        initiales: 'assets/icon/smile.png',
        role: 'Responsable marketing',
        equipe: 'Commercial',
        couleur: '#fff0df',
        actif: false,
      },
      {
        nom: 'Patrick Mbuyi',
        email: 'patrick@outsourced.cd',
        initiales: 'assets/icon/hole.jpeg',
        role: 'Développeur senior',
        equipe: 'Informatique',
        couleur: '#e5f0ff',
        actif: true,
      },
      {
        nom: 'Grâce Tshibanda',
        email: 'grace@outsourced.cd',
        initiales: 'assets/icon/smile.png',
        role: 'Comptable',
        equipe: 'Finance',
        couleur: '#f3e9ff',
        actif: true,
      },
    ];
    try {
      const saved = localStorage.getItem(this.key);
      return saved ? (JSON.parse(saved) as Membre[]) : initial;
    } catch {
      return initial;
    }
  }
  private async toast(message: string): Promise<void> {
    const toast = await this.toasts.create({
      message,
      duration: 2200,
      position: 'bottom',
    });
    await toast.present();
  }
}
