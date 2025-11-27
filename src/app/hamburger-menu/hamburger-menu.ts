import { Component, Input, HostListener, HostBinding } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-hamburger-menu',
  imports: [RouterLink],
  templateUrl: './hamburger-menu.html',
  styleUrl: './hamburger-menu.css',
})
export class HamburgerMenu {
  isOpen = false;
  private lastScrollTop = 0;
  private isHidden = false;
  private readonly SCROLL_OFFSET = 50;

  @HostBinding('class.scrolled-down') get scrolledDown() {
    return this.isHidden;
  }

  @HostListener('window:scroll')
  onWindowScroll() {
    const scrollTop = window.pageYOffset || document.documentElement.scrollTop;

    if (this.isOpen) {
      return;
    }

    if (scrollTop <= 0) {
      this.isHidden = false;
      this.lastScrollTop = 0;
      return;
    }

    // Only hide if we have scrolled down AND we are past the offset
    if (scrollTop > this.lastScrollTop && scrollTop > this.SCROLL_OFFSET) {
      this.isHidden = true;
    } else if (scrollTop < this.lastScrollTop) {
      // Show immediately when scrolling up
      this.isHidden = false;
    }

    this.lastScrollTop = scrollTop;
  }

  toggleMenu(): void {
    this.isOpen = !this.isOpen;
  }

  closeMenu(): void {
    this.isOpen = false;
  }
}
