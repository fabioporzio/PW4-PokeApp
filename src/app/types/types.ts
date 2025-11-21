import { Component, OnInit, AfterViewInit, OnDestroy, inject, ViewChild, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PokemonService } from '../services/pokemon-service';
import { Type } from '../models/type';
import { NavBar } from '../nav-bar/nav-bar';
import { DivGlass } from '../div-glass/div-glass';

@Component({
  selector: 'app-types',
  standalone: true,
  imports: [NavBar, CommonModule, DivGlass],
  templateUrl: './types.html',
  styleUrl: './types.css',
})
export class Types implements OnInit, AfterViewInit, OnDestroy {
  types: Type[] = [];
  selectedType: Type | null = null;
  private scrollTimeout: any;
  private rafId: number | null = null;
  private isScrollingProgrammatically = false;
  private scrollHandler = () => this.handleScroll();
  private wheelHandler = (e: WheelEvent) => this.handleWheel(e);

  @ViewChild('typesList', { static: false }) typesList!: ElementRef<HTMLUListElement>;
  @ViewChild('typeSelectorContainer', { static: false }) typeSelectorContainer!: ElementRef<HTMLDivElement>;

  private pokemonService = inject(PokemonService);

  async ngOnInit(): Promise<void> {
    try {
      // chiama la PokeAPI /type tramite il service
      this.types = await this.pokemonService.getTypes();
      // Seleziona il primo tipo di default
      if (this.types.length > 0) {
        this.selectedType = this.types[0];
      }
    } catch (error) {
      console.error('Errore nel caricamento dei tipi', error);
    }
  }

  ngAfterViewInit(): void {
    // Aggiungi listener per lo scroll del container dopo che la view è inizializzata
    if (this.typeSelectorContainer) {
      this.typeSelectorContainer.nativeElement.addEventListener('scroll', this.scrollHandler, { passive: true });
      // Aggiorna la selezione iniziale
      setTimeout(() => this.updateSelectedTypeFromScroll(), 100);
    }
    // Aggiungi listener per la ruota del mouse sulla pagina intera
    window.addEventListener('wheel', this.wheelHandler, { passive: false });
  }

  ngOnDestroy(): void {
    // Rimuovi l'event listener quando il componente viene distrutto
    if (this.typeSelectorContainer) {
      this.typeSelectorContainer.nativeElement.removeEventListener('scroll', this.scrollHandler);
    }
    window.removeEventListener('wheel', this.wheelHandler);
    if (this.scrollTimeout) {
      clearTimeout(this.scrollTimeout);
    }
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
    }
  }

  handleWheel(event: WheelEvent): void {
    // Previeni lo scroll della pagina
    event.preventDefault();
    
    // Scrolla il container dell'elenco invece
    if (this.typeSelectorContainer) {
      const container = this.typeSelectorContainer.nativeElement;
      
      // Usa deltaMode per gestire meglio diversi tipi di scroll (pixel, line, page)
      let scrollAmount = event.deltaY;
      
      if (event.deltaMode === 0) { // PIXEL_MODE - scroll nativo e fluido
        // Per pixel mode, usa direttamente il valore (molto più fluido)
        scrollAmount = event.deltaY;
      } else if (event.deltaMode === 1) { // LINE_MODE
        // Per line mode, converti in pixel (circa 20px per linea è standard)
        scrollAmount = event.deltaY * 20;
      } else if (event.deltaMode === 2) { // PAGE_MODE
        // Per page mode, usa l'altezza del container
        scrollAmount = event.deltaY * container.clientHeight * 0.8;
      }
      
      // Scroll nativo e fluido - usa scrollBy per uno scroll più naturale
      container.scrollBy({
        top: scrollAmount,
        behavior: 'auto' // 'auto' per scroll immediato e fluido
      });
      
      // Aggiorna la selezione immediatamente durante lo scroll per massima reattività
      // Usa RAF per evitare lag ma mantenere reattività
      if (this.rafId === null) {
        this.rafId = requestAnimationFrame(() => {
          this.updateSelectedTypeFromScroll();
          this.rafId = null;
        });
      }
    }
  }

  selectType(type: Type): void {
    this.selectedType = type;
    this.scrollToType(type);
  }

  scrollToType(type: Type): void {
    if (!this.typesList) return;
    
    this.isScrollingProgrammatically = true;
    const index = this.types.indexOf(type);
    const listItems = this.typesList.nativeElement.querySelectorAll('.type-item');
    if (listItems[index]) {
      listItems[index].scrollIntoView({ behavior: 'smooth', block: 'center' });
      // Reset del flag dopo che lo scroll è completato
      setTimeout(() => {
        this.isScrollingProgrammatically = false;
      }, 500);
    } else {
      this.isScrollingProgrammatically = false;
    }
  }

  handleScroll(): void {
    // Ignora lo scroll se è stato attivato programmaticamente
    if (this.isScrollingProgrammatically) return;
    
    // Usa requestAnimationFrame per throttlare gli aggiornamenti durante lo scroll
    // Questo evita lag e rende lo scroll fluido, ma mantiene la reattività
    if (this.rafId === null) {
      this.rafId = requestAnimationFrame(() => {
        this.updateSelectedTypeFromScroll();
        this.rafId = null;
      });
    }
    
    // Quando lo scroll si ferma, fai un ultimo aggiornamento preciso
    clearTimeout(this.scrollTimeout);
    this.scrollTimeout = setTimeout(() => {
      // Cancella il RAF se è ancora in corso
      if (this.rafId !== null) {
        cancelAnimationFrame(this.rafId);
        this.rafId = null;
      }
      // Aggiorna la selezione una volta che lo scroll è completamente fermo
      this.updateSelectedTypeFromScroll();
    }, 50);
  }

  updateSelectedTypeFromScroll(): void {
    if (!this.typeSelectorContainer || !this.typesList) return;

    const container = this.typeSelectorContainer.nativeElement;
    const containerRect = container.getBoundingClientRect();
    // Calcola il centro del viewport del container
    const containerCenter = containerRect.top + containerRect.height / 2;

    const listItems = this.typesList.nativeElement.querySelectorAll('.type-item');
    let bestItem: HTMLElement | null = null;
    let bestDistance = Infinity;

    // Ottimizzazione: itera solo sugli elementi visibili e trova il più vicino al centro
    // Usa un ciclo ottimizzato per massima velocità
    const itemsLength = listItems.length;
    for (let i = 0; i < itemsLength; i++) {
      const itemElement = listItems[i] as HTMLElement;
      const itemRect = itemElement.getBoundingClientRect();
      
      // Skip elementi non visibili (ottimizzazione precoce)
      if (itemRect.bottom <= containerRect.top || itemRect.top >= containerRect.bottom) {
        continue;
      }

      // Calcola la distanza dal centro (più semplice e veloce)
      const itemCenter = itemRect.top + itemRect.height / 2;
      const distanceFromCenter = Math.abs(itemCenter - containerCenter);

      // Se l'elemento è molto vicino al centro, selezionalo immediatamente (ottimizzazione)
      if (distanceFromCenter < 10) {
        bestItem = itemElement;
        break;
      }

      if (distanceFromCenter < bestDistance) {
        bestDistance = distanceFromCenter;
        bestItem = itemElement;
      }
    }

    // Aggiorna solo se l'elemento è diverso (evita aggiornamenti inutili)
    if (bestItem) {
      const index = Array.from(listItems).indexOf(bestItem);
      if (index >= 0 && index < this.types.length) {
        const newType = this.types[index];
        if (newType !== this.selectedType) {
          this.selectedType = newType;
        }
      }
    }
  }

  isSelected(type: Type): boolean {
    return this.selectedType?.name === type.name;
  }

  /** Path dell'icona locale per ogni tipo */
  getTypeIcon(name: string): string {
    const map: Record<string, string> = {
      grass: 'materials/grass-type.svg',
      fire: 'materials/fire-type.svg',
      water: 'materials/water-type.svg',
      psychic: 'materials/psico-type.svg',
      // aggiungi altre icone quando vuoi
    };

    return map[name] ?? 'materials/default-type.svg';
  }

  /** Path dell'icona PNG per ogni tipo (per la lista) */
  getTypeIconPath(name: string): string {
    return `/materials/types-icons/${name}.png`;
  }

  /** Path dell'icona per ogni tipo (per la visualizzazione grande) */
  getTypeIconSvg(name: string): string {
    // Mappa "electric" a "thunder" per i file
    const fileName = name === 'electric' ? 'thunder' : name;
    return `/materials/types/icons/${fileName}.svg`;
  }

  /** Path del background per ogni tipo */
  getTypeBackground(name: string): string {
    return `/materials/types/shades/${name}.svg`;
  }

  /** Path degli elementi extra per ogni tipo */
  getTypeExtrasPath(name: string, index: number): string | null {
    const extrasMap: Record<string, number[]> = {
      grass: [1, 2, 3],
      fire: [1, 2],
      water: [1, 2],
      electric: [1, 2],
      psychic: [1, 2],
    };

    const availableExtras = extrasMap[name];
    if (!availableExtras || !availableExtras.includes(index)) {
      return null;
    }

    // Mappa "electric" a "thunder" per i file
    const fileName = name === 'electric' ? 'thunder' : name;
    return `/materials/types/extras/${fileName}-${index}.svg`;
  }

  /** Stile del background dinamico basato sul tipo selezionato */
  getBackgroundStyle(): { [key: string]: string } {
    if (!this.selectedType) {
      return {
        background: 'radial-gradient(120% 136% at 36% 56%, #131313 20%, #672763 100%)'
      };
    }

    const backgroundColors: Record<string, string> = {
      grass: '#53A45F',
      fire: '#DB8E46',
      water: '#3396CD',
      psychic: '#F4DC5A',
      electric: '#F4DC5A',
    };

    const color = backgroundColors[this.selectedType.name] || '#672763';

    return {
      background: `radial-gradient(120% 136% at 36% 56%, #131313 20%, ${color} 100%)`
    };
  }
}