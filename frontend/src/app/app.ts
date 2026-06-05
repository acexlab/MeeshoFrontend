import { Component } from '@angular/core';
import {
  categories,
  ethnicMenu,
  filterGroups,
  footerLinks,
  menMenu,
  navItems,
  popularMenu,
  products,
  westernMenu,
} from './core/data/meesho-ui.data';

@Component({
  selector: 'app-root',
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  readonly navItems = navItems;
  readonly categories = categories;
  readonly products = products;
  readonly filterGroups = filterGroups;
  readonly footerLinks = footerLinks;
  readonly popularMenu = popularMenu;
  readonly ethnicMenu = ethnicMenu;
  readonly westernMenu = westernMenu;
  readonly menMenu = menMenu;
}
