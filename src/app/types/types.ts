import {
  Component,
  ChangeDetectionStrategy,
  ElementRef,
  OnInit,
  QueryList,
  ViewChildren,
  inject,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, ActivatedRoute, Router } from '@angular/router';

import { NavBar } from '../nav-bar/nav-bar';
import { SearchBar } from '../search-bar/search-bar';
import { Footer } from '../footer/footer';
import { HamburgerMenu } from '../hamburger-menu/hamburger-menu';

@Component({
  selector: 'app-types',
  standalone: true,
  imports: [CommonModule, NavBar, SearchBar, Footer, HamburgerMenu, RouterLink],
  templateUrl: './types.html',
  styleUrl: './types.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Types implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  @ViewChildren('typeCard', { read: ElementRef })
  typeCards!: QueryList<ElementRef>;

  searchTerm = '';
  hasResults = true;

  ngOnInit() {
    this.route.queryParams.subscribe((p) => {
      const term = p['search']?.toLowerCase().trim() || '';
      this.searchTerm = term;

      setTimeout(() => this.applyFilter(), 0);
    });
  }

  onTypeSearch(term: string) {
    this.searchTerm = term.toLowerCase().trim();

    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: this.searchTerm ? { search: this.searchTerm } : {},
      queryParamsHandling: 'merge',
    });

    this.applyFilter();
  }

  applyFilter() {
    if (!this.typeCards) return;

    const filter = this.searchTerm;
    let visibleCount = 0;

    this.typeCards.forEach((el) => {
      const article = el.nativeElement as HTMLElement;
      const nameEl = article.querySelector('.type-name');
      const name = nameEl ? nameEl.textContent?.trim().toLowerCase() : '';

      const visible = !filter || (name && name.includes(filter));

      article.style.display = visible ? 'flex' : 'none';

      if (visible) visibleCount++;
    });

    this.hasResults = visibleCount > 0;
  }

  goToPokedex() {
    
  }
}
