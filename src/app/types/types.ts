import { Component, OnInit, AfterViewInit, OnDestroy, inject, ViewChild, ElementRef, ChangeDetectionStrategy, ChangeDetectorRef } from '@angular/core';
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
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Types implements OnInit, AfterViewInit, OnDestroy {
  types: Type[] = [];
  selectedType: Type | null = null;
  private scrollTimeout: any;
  private rafId: number | null = null;
  private isScrollingProgrammatically = false;
  private scrollHandler = () => this.handleScroll();
  private wheelHandler = (e: WheelEvent) => this.handleWheel(e);
  private keyHandler = (e: KeyboardEvent) => this.handleKeyDown(e);
  
  // Cache per i path delle immagini
  private iconPathCache = new Map<string, string>();
  private iconSvgCache = new Map<string, string>();
  private backgroundCache = new Map<string, string>();
  private extrasCache = new Map<string, string | null>();
  private backgroundStyleCache: { [key: string]: string } | null = null;
  private cachedSelectedTypeName: string | null = null;

  @ViewChild('typesList', { static: false }) typesList!: ElementRef<HTMLUListElement>;
  @ViewChild('typeSelectorContainer', { static: false }) typeSelectorContainer!: ElementRef<HTMLDivElement>;

  private pokemonService = inject(PokemonService);
  private cdr = inject(ChangeDetectorRef);

  async ngOnInit(): Promise<void> {
    try {
      // chiama la PokeAPI /type tramite il service
      this.types = await this.pokemonService.getTypes();
      // Seleziona il primo tipo di default
      if (this.types.length > 0) {
        this.selectedType = this.types[0];
        // Preload delle immagini del primo tipo
        this.preloadTypeImages(this.selectedType);
      }
      this.cdr.markForCheck();
    } catch (error) {
      console.error('Errore nel caricamento dei tipi', error);
    }
  }
  
  private preloadTypeImages(type: Type): void {
    // Preload delle immagini critiche del tipo selezionato
    const bgPath = this.getTypeBackground(type.name);
    const iconPath = this.getTypeIconSvg(type.name);
    
    const preloadImages = [bgPath, iconPath];
    
    // Preload degli extras
    for (let i = 1; i <= 3; i++) {
      const extraPath = this.getTypeExtrasPath(type.name, i);
      if (extraPath) {
        preloadImages.push(extraPath);
      }
    }
    
    // Preload asincrono senza bloccare
    preloadImages.forEach(path => {
      const img = new Image();
      img.src = path;
    });
  }

  ngAfterViewInit(): void {
    // Aggiungi listener per lo scroll del container dopo che la view è inizializzata
    if (this.typeSelectorContainer) {
      this.typeSelectorContainer.nativeElement.addEventListener('scroll', this.scrollHandler, { passive: true });
      // Aggiorna la selezione iniziale immediatamente senza timeout
      requestAnimationFrame(() => {
        this.updateSelectedTypeFromScroll();
      });
    }
    // Aggiungi listener per la ruota del mouse sulla pagina intera
    window.addEventListener('wheel', this.wheelHandler, { passive: false });
    // Aggiungi listener per i tasti freccia
    window.addEventListener('keydown', this.keyHandler);
  }

  ngOnDestroy(): void {
    // Rimuovi l'event listener quando il componente viene distrutto
    if (this.typeSelectorContainer) {
      this.typeSelectorContainer.nativeElement.removeEventListener('scroll', this.scrollHandler);
    }
    window.removeEventListener('wheel', this.wheelHandler);
    window.removeEventListener('keydown', this.keyHandler);
    if (this.scrollTimeout) {
      clearTimeout(this.scrollTimeout);
    }
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
    }
  }

  handleKeyDown(event: KeyboardEvent): void {
    // Gestisci solo i tasti freccia su e giù
    if (event.key !== 'ArrowUp' && event.key !== 'ArrowDown') {
      return;
    }

    // Previeni lo scroll della pagina
    event.preventDefault();

    if (!this.selectedType || this.types.length === 0) {
      return;
    }

    const currentIndex = this.types.indexOf(this.selectedType);
    let newIndex: number;

    if (event.key === 'ArrowUp') {
      // Vai al tipo precedente
      newIndex = currentIndex > 0 ? currentIndex - 1 : this.types.length - 1;
    } else {
      // Vai al tipo successivo
      newIndex = currentIndex < this.types.length - 1 ? currentIndex + 1 : 0;
    }

    // Seleziona il nuovo tipo
    if (newIndex >= 0 && newIndex < this.types.length) {
      this.selectType(this.types[newIndex]);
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
    if (this.selectedType === type) return; // Evita aggiornamenti inutili
    
    this.selectedType = type;
    // Preload delle immagini del nuovo tipo
    this.preloadTypeImages(type);
    // Invalida la cache dello stile
    this.backgroundStyleCache = null;
    this.cachedSelectedTypeName = null;
    this.scrollToType(type);
    this.cdr.markForCheck();
  }

  scrollToType(type: Type): void {
    if (!this.typesList) return;
    
    this.isScrollingProgrammatically = true;
    const index = this.types.indexOf(type);
    const listItems = this.typesList.nativeElement.querySelectorAll('.type-item');
    if (listItems[index]) {
      listItems[index].scrollIntoView({ behavior: 'smooth', block: 'center' });
      // Reset del flag dopo che lo scroll è completato (ridotto da 500ms a 400ms)
      setTimeout(() => {
        this.isScrollingProgrammatically = false;
      }, 400);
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
    // Ridotto da 50ms a 30ms per maggiore reattività
    clearTimeout(this.scrollTimeout);
    this.scrollTimeout = setTimeout(() => {
      // Cancella il RAF se è ancora in corso
      if (this.rafId !== null) {
        cancelAnimationFrame(this.rafId);
        this.rafId = null;
      }
      // Aggiorna la selezione una volta che lo scroll è completamente fermo
      this.updateSelectedTypeFromScroll();
    }, 30);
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
    let bestIndex = -1;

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
        bestIndex = i;
        break;
      }

      if (distanceFromCenter < bestDistance) {
        bestDistance = distanceFromCenter;
        bestItem = itemElement;
        bestIndex = i;
      }
    }

    // Aggiorna solo se l'elemento è diverso (evita aggiornamenti inutili)
    if (bestIndex >= 0 && bestIndex < this.types.length) {
      const newType = this.types[bestIndex];
      if (newType !== this.selectedType) {
        this.selectedType = newType;
        // Preload delle immagini del nuovo tipo
        this.preloadTypeImages(newType);
        // Invalida la cache dello stile
        this.backgroundStyleCache = null;
        this.cachedSelectedTypeName = null;
        this.cdr.markForCheck();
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

  /** Path dell'icona PNG per ogni tipo (per la lista) - con cache */
  getTypeIconPath(name: string): string {
    if (this.iconPathCache.has(name)) {
      return this.iconPathCache.get(name)!;
    }
    const path = `/materials/types-icons/${name}.png`;
    this.iconPathCache.set(name, path);
    return path;
  }

  /** Path dell'icona per ogni tipo (per la visualizzazione grande) - con cache */
  getTypeIconSvg(name: string): string {
    if (this.iconSvgCache.has(name)) {
      return this.iconSvgCache.get(name)!;
    }
    // Mappa "electric" a "thunder" per i file
    const fileName = name === 'electric' ? 'thunder' : name;
    const path = `/materials/types/icons/${fileName}.svg`;
    this.iconSvgCache.set(name, path);
    return path;
  }

  /** Path del background per ogni tipo - con cache */
  getTypeBackground(name: string): string {
    if (this.backgroundCache.has(name)) {
      return this.backgroundCache.get(name)!;
    }
    const path = `/materials/types/shades/${name}.svg`;
    this.backgroundCache.set(name, path);
    return path;
  }

  /** Path degli elementi extra per ogni tipo - con cache */
  getTypeExtrasPath(name: string, index: number): string | null {
    const cacheKey = `${name}-${index}`;
    if (this.extrasCache.has(cacheKey)) {
      return this.extrasCache.get(cacheKey)!;
    }
    
    const extrasMap: Record<string, number[]> = {
      grass: [1, 2, 3],
      fire: [1, 2],
      water: [1, 2],
      electric: [1, 2],
      psychic: [1, 2],
    };

    const availableExtras = extrasMap[name];
    if (!availableExtras || !availableExtras.includes(index)) {
      this.extrasCache.set(cacheKey, null);
      return null;
    }

    // Mappa "electric" a "thunder" per i file
    const fileName = name === 'electric' ? 'thunder' : name;
    const path = `/materials/types/extras/${fileName}-${index}.svg`;
    this.extrasCache.set(cacheKey, path);
    return path;
  }

  /** Stile del background dinamico basato sul tipo selezionato - con cache */
  getBackgroundStyle(): { [key: string]: string } {
    if (!this.selectedType) {
      return {
        background: 'radial-gradient(120% 136% at 36% 56%, #131313 20%, #672763 100%)'
      };
    }

    // Usa la cache se il tipo non è cambiato
    if (this.backgroundStyleCache && this.cachedSelectedTypeName === this.selectedType.name) {
      return this.backgroundStyleCache;
    }

    const backgroundColors: Record<string, string> = {
      grass: '#53A45F',
      fire: '#DB8E46',
      water: '#3396CD',
      psychic: '#F4DC5A',
      electric: '#F4DC5A',
    };

    const color = backgroundColors[this.selectedType.name] || '#672763';

    this.backgroundStyleCache = {
      background: `radial-gradient(120% 136% at 36% 56%, #131313 20%, ${color} 100%)`
    };
    this.cachedSelectedTypeName = this.selectedType.name;
    return this.backgroundStyleCache;
  }
  
  /** TrackBy function per ottimizzare *ngFor */
  trackByTypeName(index: number, type: Type): string {
    return type.name;
  }
}