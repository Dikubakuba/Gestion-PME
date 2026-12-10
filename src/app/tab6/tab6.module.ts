import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular/lazy';
import { Tab6RoutingModule } from './tab6-routing.module';
import { Tab6Page } from './tab6.page';

@NgModule({ imports: [CommonModule, FormsModule, IonicModule, Tab6RoutingModule], declarations: [Tab6Page] })
export class Tab6PageModule {}
