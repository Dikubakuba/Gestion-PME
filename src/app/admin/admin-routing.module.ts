import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AdminPage } from './admin.page';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../auth/auth.service';

const adminOnly = () => inject(AuthService).user?.role === 'admin' || inject(Router).createUrlTree(['/tabs/tab1']);
const routes: Routes = [{ path: '', component: AdminPage, canActivate: [adminOnly] }];
@NgModule({ imports: [RouterModule.forChild(routes)], exports: [RouterModule] })
export class AdminRoutingModule {}
