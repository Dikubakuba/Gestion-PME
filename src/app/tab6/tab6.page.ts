import { Component } from '@angular/core';
import { ToastController } from '@ionic/angular/lazy';
import { ActivityPost, ApiService, ChatMessage, Conversation, WorkspaceMember } from '../data/api.service';
import { AuthService } from '../auth/auth.service';

@Component({ selector: 'app-tab6', templateUrl: './tab6.page.html', styleUrls: ['./tab6.page.scss'], standalone: false })
export class Tab6Page {
  section: 'activity' | 'chat' = 'activity';
  members: WorkspaceMember[] = [];
  posts: ActivityPost[] = [];
  conversations: Conversation[] = [];
  messages: ChatMessage[] = [];
  current: Conversation | null = null;
  draftPost = '';
  draftMessage = '';
  groupName = '';
  groupUsers: Record<string, boolean> = {};
  showGroupForm = false;
  loading = false;
  sending = false;
  private poller: ReturnType<typeof setInterval> | null = null;
  private lastMembersRefresh = 0;

  constructor(readonly auth: AuthService, private api: ApiService, private toastController: ToastController) {}
  ionViewWillEnter(): void {
    this.refreshAll();
    if (this.poller) clearInterval(this.poller);
    this.poller = setInterval(() => {
      this.refreshActivity();
      this.refreshConversations();
      if (Date.now() - this.lastMembersRefresh >= 15_000) this.refreshMembers();
      if (this.current) this.refreshMessages(true);
    }, 5000);
  }
  ionViewWillLeave(): void { if (this.poller) clearInterval(this.poller); this.poller = null; }
  get onlineMembers(): WorkspaceMember[] { return this.members.filter(member => member.isOnline); }
  get selectedGroupIds(): string[] { return Object.keys(this.groupUsers).filter(id => this.groupUsers[id]); }

  refreshAll(): void { this.loading = true; this.refreshMembers(); this.refreshActivity(); this.refreshConversations(() => this.loading = false); }
  refreshMembers(): void { this.api.listUsers().subscribe({ next: items => { this.members = items; this.lastMembersRefresh = Date.now(); }, error: error => void this.showError(error) }); }
  refreshActivity(): void { this.api.listActivity().subscribe({ next: items => this.posts = items, error: error => void this.showError(error) }); }
  refreshConversations(done?: () => void): void {
    this.api.listConversations().subscribe({
      next: items => { this.conversations = items; if (this.current) this.current = items.find(item => item.id === this.current?.id) ?? this.current; done?.(); },
      error: error => { done?.(); void this.showError(error); },
    });
  }
  publier(): void {
    const text = this.draftPost.trim(); if (!text || this.sending) return;
    this.sending = true;
    this.api.publishActivity(text).subscribe({ next: post => { this.posts = [post, ...this.posts]; this.draftPost = ''; this.sending = false; }, error: error => { this.sending = false; void this.showError(error); } });
  }
  supprimerPublication(post: ActivityPost): void {
    this.api.deleteActivity(post.id).subscribe({ next: () => this.posts = this.posts.filter(item => item.id !== post.id), error: error => void this.showError(error) });
  }
  nouvelleDiscussion(member: WorkspaceMember): void {
    this.api.startDirectConversation(member.id).subscribe({ next: conversation => { this.refreshConversations(); this.openConversation(conversation); }, error: error => void this.showError(error) });
  }
  openConversation(conversation: Conversation): void { this.current = conversation; this.messages = []; this.section = 'chat'; this.refreshMessages(false); }
  refreshMessages(append: boolean): void {
    if (!this.current) return;
    const conversationId = this.current.id;
    const after = append ? this.messages[this.messages.length - 1]?.createdAt : undefined;
    this.api.listMessages(conversationId, after).subscribe({
      next: incoming => { if (this.current?.id !== conversationId) return; const unique = new Map([...this.messages, ...incoming].map(message => [message.id, message])); this.messages = [...unique.values()].sort((a, b) => a.createdAt.localeCompare(b.createdAt)); },
      error: error => void this.showError(error),
    });
  }
  envoyerMessage(): void {
    const text = this.draftMessage.trim(); if (!text || !this.current || this.sending) return;
    this.sending = true;
    this.api.sendMessage(this.current.id, text).subscribe({
      next: message => { this.messages = [...this.messages.filter(item => item.id !== message.id), message]; this.draftMessage = ''; this.sending = false; this.refreshConversations(); },
      error: error => { this.sending = false; void this.showError(error); },
    });
  }
  toggleMember(id: string, checked: boolean): void { this.groupUsers = { ...this.groupUsers, [id]: checked }; }
  creerGroupe(): void {
    const name = this.groupName.trim(); if (!name || this.selectedGroupIds.length < 2) return;
    this.sending = true;
    this.api.createGroupConversation(name, this.selectedGroupIds).subscribe({
      next: conversation => { this.sending = false; this.groupName = ''; this.groupUsers = {}; this.showGroupForm = false; this.conversations = [conversation, ...this.conversations]; this.openConversation(conversation); },
      error: error => { this.sending = false; void this.showError(error); },
    });
  }
  initials(name: string): string { return name.split(/\s+/).slice(0, 2).map(part => part[0] ?? '').join('').toUpperCase(); }
  isMine(authorId: string): boolean { return authorId === this.auth.user?.id; }
  private async showError(error: any): Promise<void> {
    const toast = await this.toastController.create({ message: error?.error?.error || 'Connexion au serveur impossible. Vérifiez votre réseau.', duration: 2600, position: 'bottom', color: 'warning' });
    await toast.present();
  }
}
