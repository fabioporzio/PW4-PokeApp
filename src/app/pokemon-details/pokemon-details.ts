import { Component, inject, ViewChild, ElementRef, OnInit, OnDestroy, AfterViewInit } from '@angular/core';
import { ActivatedRoute, RouterLink, Router } from '@angular/router';
import { PokemonService } from '../services/pokemon-service';
import { Pokemon } from '../models/pokemon';
import { NavBar } from '../nav-bar/nav-bar';
import { EvolutionChain } from '../models/evolution-chain';
import { Ability } from '../models/ability';
import { DivGlass } from '../div-glass/div-glass';
import { Table, TableModule } from 'primeng/table';
import { Move } from '../models/move';
import { SelectModule } from 'primeng/select';
import { TabsModule } from 'primeng/tabs';
import { ProgressBarModule } from 'primeng/progressbar';
import { DamageRelations } from '../models/damage-relations';
import { HamburgerMenu } from '../hamburger-menu/hamburger-menu';
import { PokemonCard } from '../models/pokemonCard';


@Component({
  selector: 'app-pokemon-details',
  imports: [NavBar, RouterLink, DivGlass, TabsModule, SelectModule, TableModule, ProgressBarModule,HamburgerMenu],
  templateUrl: './pokemon-details.html',
  styleUrl: './pokemon-details.css',
})
export class PokemonDetails implements OnInit, OnDestroy, AfterViewInit {
  @ViewChild('dt') dt!: Table;
  @ViewChild('pokemonImg', { static: false }) pokemonImg!: ElementRef<HTMLImageElement>;
  @ViewChild('swipeContainer', { static: false }) swipeContainer!: ElementRef<HTMLElement>;
  @ViewChild('rightContainer', { static: false }) rightContainer!: ElementRef<HTMLElement>;
  @ViewChild('pokeEvoMovesContainer', { static: false }) pokeEvoMovesContainer!: ElementRef<HTMLElement>;
  @ViewChild('blurContainer', { static: false }) blurContainer!: ElementRef<HTMLElement>;

  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly pokemonService = inject(PokemonService);
  
  // Variabili per lo swipe
  private touchStartX: number = 0;
  private touchStartY: number = 0;
  private touchEndX: number = 0;
  private touchEndY: number = 0;
  private readonly minSwipeDistance: number = 50; // Distanza minima per considerare uno swipe
  private readonly maxVerticalSwipeDistance: number = 100; // Massima distanza verticale per considerare uno swipe orizzontale
  private boundTouchStart?: (event: TouchEvent) => void;
  private boundTouchEnd?: (event: TouchEvent) => void;
  private resizeHandler?: () => void;
  private tabObserver?: MutationObserver;
  private resizeObserver?: ResizeObserver;
  private readonly eeveeFamily = [
    'eevee',
    'vaporeon',
    'jolteon',
    'flareon',
    'espeon',
    'umbreon',
    'leafeon',
    'glaceon',
    'sylveon'
  ];
  private readonly eeveeTopRowOrder = ['vaporeon', 'jolteon', 'flareon', 'espeon'];
  private readonly eeveeBottomRowOrder = ['umbreon', 'leafeon', 'glaceon', 'sylveon'];
  displayedShinyIcon = "";
  pokemon: Partial<Pokemon> = {}
  evolutionChain: Partial<EvolutionChain> = {};
  moves: { [key: string]: Move[] } = {};
  abilities: Ability[] = [];
  displayedSprite: string = "";
  damageRelations: Partial<DamageRelations> = {}
  eeveeBaseCard: PokemonCard | null = null;
  eeveeTopRowCards: PokemonCard[] = [];
  eeveeBottomRowCards: PokemonCard[] = [];
  animationKey: number = 0;
  previousPokemonId: number | undefined = undefined;

  movesCategories = [
    { name: "Physical" },
    { name: "Status" },
    { name: "Special" }
  ];

  pokemonTypes = [
    { name: "Normal" },
    { name: "Fire" },
    { name: "Water" },
    { name: "Electric" },
    { name: "Grass" },
    { name: "Ice" },
    { name: "Fighting" },
    { name: "Poison" },
    { name: "Ground" },
    { name: "Flying" },
    { name: "Psychic" },
    { name: "Bug" },
    { name: "Rock" },
    { name: "Ghost" },
    { name: "Dragon" },
    { name: "Dark" },
    { name: "Steel" },
    { name: "Fairy" }
  ];

  audio: any;
  
  ngOnInit() {
    this.loadPokemonData();
  }

  ngAfterViewInit() {
    this.setupSwipeListeners();
    this.updatePokeEvoMovesPosition();
    
    // Aggiorna la posizione quando la finestra viene ridimensionata
    this.resizeHandler = () => this.updatePokeEvoMovesPosition();
    window.addEventListener('resize', this.resizeHandler);
    
    // Aggiorna la posizione quando cambia il tab
    this.setupTabChangeListener();
    
    // Usa ResizeObserver per rilevare cambiamenti di dimensione del contenuto
    this.setupResizeObserver();
    
    // Aggiorna dopo un breve delay per permettere al DOM di stabilizzarsi
    setTimeout(() => this.updatePokeEvoMovesPosition(), 200);
  }
  
  private setupTabChangeListener() {
    // Usa MutationObserver per rilevare cambiamenti nel contenuto dei tab
    if (this.rightContainer?.nativeElement) {
      this.tabObserver = new MutationObserver(() => {
        // Usa requestAnimationFrame per aggiornare dopo che il DOM è stato aggiornato
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            this.updatePokeEvoMovesPosition();
          });
        });
      });
      
      this.tabObserver.observe(this.rightContainer.nativeElement, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ['class', 'style']
      });
    }
  }
  
  private setupResizeObserver() {
    // Usa ResizeObserver per rilevare cambiamenti di dimensione del contenuto
    if (this.rightContainer?.nativeElement && 'ResizeObserver' in window) {
      this.resizeObserver = new ResizeObserver(() => {
        // Aggiorna la posizione quando il contenuto cambia dimensione
        requestAnimationFrame(() => {
          this.updatePokeEvoMovesPosition();
        });
      });
      
      this.resizeObserver.observe(this.rightContainer.nativeElement);
      
      // Osserva anche il blur-container per catturare tutti i cambiamenti
      if (this.blurContainer?.nativeElement) {
        this.resizeObserver.observe(this.blurContainer.nativeElement);
      }
    }
  }

  ngOnDestroy() {
    this.removeSwipeListeners();
    if (this.resizeHandler) {
      window.removeEventListener('resize', this.resizeHandler);
    }
    if (this.tabObserver) {
      this.tabObserver.disconnect();
    }
    if (this.resizeObserver) {
      this.resizeObserver.disconnect();
    }
  }

  private setupSwipeListeners() {
    if (this.swipeContainer?.nativeElement) {
      // Salva i riferimenti alle funzioni bound per poterle rimuovere correttamente
      this.boundTouchStart = this.onTouchStart.bind(this);
      this.boundTouchEnd = this.onTouchEnd.bind(this);
      
      this.swipeContainer.nativeElement.addEventListener('touchstart', this.boundTouchStart, { passive: true });
      this.swipeContainer.nativeElement.addEventListener('touchend', this.boundTouchEnd, { passive: true });
    }
  }

  private removeSwipeListeners() {
    if (this.swipeContainer?.nativeElement && this.boundTouchStart && this.boundTouchEnd) {
      this.swipeContainer.nativeElement.removeEventListener('touchstart', this.boundTouchStart);
      this.swipeContainer.nativeElement.removeEventListener('touchend', this.boundTouchEnd);
    }
  }

  private onTouchStart(event: TouchEvent) {
    if (event.touches.length > 0) {
      this.touchStartX = event.touches[0].clientX;
      this.touchStartY = event.touches[0].clientY;
    }
  }

  private onTouchEnd(event: TouchEvent) {
    if (event.changedTouches.length > 0) {
      this.touchEndX = event.changedTouches[0].clientX;
      this.touchEndY = event.changedTouches[0].clientY;
      this.handleSwipe();
    }
  }

  private handleSwipe() {
    const swipeDistanceX = this.touchEndX - this.touchStartX;
    const swipeDistanceY = this.touchEndY - this.touchStartY;
    const absSwipeDistanceX = Math.abs(swipeDistanceX);
    const absSwipeDistanceY = Math.abs(swipeDistanceY);

    // Verifica che lo swipe sia principalmente orizzontale
    if (absSwipeDistanceY > this.maxVerticalSwipeDistance) {
      return; // È uno scroll verticale, non uno swipe orizzontale
    }

    // Verifica che lo swipe orizzontale sia abbastanza lungo
    if (absSwipeDistanceX < this.minSwipeDistance || !this.pokemon.id) {
      return;
    }

    // Swipe a sinistra = prossimo Pokémon
    if (swipeDistanceX < 0) {
      this.navigateToNextPokemon();
    }
    // Swipe a destra = Pokémon precedente
    else if (swipeDistanceX > 0) {
      this.navigateToPreviousPokemon();
    }
  }

  private navigateToNextPokemon() {
    if (this.pokemon.id && this.pokemon.id < 10001) {
      const nextId = this.pokemon.id + 1;
      const queryParams = this.getPreservedQueryParams();
      this.router.navigate(['/pokemon', nextId], { queryParams });
    }
  }

  private navigateToPreviousPokemon() {
    if (this.pokemon.id && this.pokemon.id > 1) {
      const previousId = this.pokemon.id - 1;
      const queryParams = this.getPreservedQueryParams();
      this.router.navigate(['/pokemon', previousId], { queryParams });
    }
  }

  private async loadPokemonData() {
    this.route.paramMap.subscribe(async params => {
      const pokemonName = params.get("name");
      this.displayedShinyIcon = "/materials/shiny-icon.svg";
      this.pokemon = await this.pokemonService.getPokemon(pokemonName!);
      this.audio = new Audio(this.pokemon.cryUrl);
      this.displayedSprite = this.pokemon.spriteUrl!;
      
      // Incrementa la chiave per riattivare l'animazione quando cambia il Pokémon
      if (this.previousPokemonId !== undefined && this.previousPokemonId !== this.pokemon.id) {
        this.animationKey++;
        // Riattiva l'animazione dopo che il DOM è stato aggiornato
        setTimeout(() => {
          this.triggerAnimation();
        }, 0);
      }
      this.previousPokemonId = this.pokemon.id;

      this.evolutionChain = await this.pokemonService.getEvolutionChain(pokemonName!);
      this.updateEeveeFamilyCards();

      this.moves = await this.pokemonService.getPokemonMoves(pokemonName!);
      this.moves['levelMoves'] = this.moves['levelMoves'].sort((a, b) => a.learnedAt! - b.learnedAt!)

      this.abilities = await this.pokemonService.getPokemonAbilities(pokemonName!);
      console.log(this.abilities);

      this.damageRelations = await this.pokemonService.getPokemonDamageRelations(this.pokemon.types!)
      console.log(this.damageRelations)
      
      // Aggiorna la posizione dopo che i dati sono stati caricati
      setTimeout(() => {
        this.updatePokeEvoMovesPosition();
      }, 100);
    });

  }

  private updatePokeEvoMovesPosition() {
    // Solo su mobile (larghezza schermo <= 992px)
    if (window.innerWidth > 992) {
      // Su desktop, rimuovi il margin-top dinamico
      if (this.pokeEvoMovesContainer?.nativeElement) {
        this.pokeEvoMovesContainer.nativeElement.style.marginTop = '';
      }
      return;
    }

    if (this.blurContainer?.nativeElement && this.pokeEvoMovesContainer?.nativeElement) {
      const blurContainerEl = this.blurContainer.nativeElement;
      const pokeEvoContainer = this.pokeEvoMovesContainer.nativeElement;
      
      // Salva il margin-top corrente per evitare flickering
      const currentMarginTop = pokeEvoContainer.style.marginTop;
      
      // Reset temporaneo per ottenere la posizione naturale
      pokeEvoContainer.style.marginTop = '0';
      
      // Forza il reflow per ottenere le posizioni corrette
      void blurContainerEl.offsetHeight;
      void pokeEvoContainer.offsetHeight;
      
      // Calcola le posizioni
      const blurRect = blurContainerEl.getBoundingClientRect();
      const pokeEvoRect = pokeEvoContainer.getBoundingClientRect();
      const scrollY = window.scrollY || window.pageYOffset;
      
      // Posizione assoluta del bottom del blur-container nel documento
      const blurBottomAbsolute = blurRect.bottom + scrollY;
      
      // Posizione assoluta del top del poke-evo-moves-container nel documento (senza margin-top)
      const pokeEvoTopAbsolute = pokeEvoRect.top + scrollY;
      
      // Calcola il margin-top necessario per posizionare direttamente sotto
      const newMarginTop = blurBottomAbsolute - pokeEvoTopAbsolute;
      
      // Imposta il margin-top dinamicamente per attaccare l'elemento direttamente sotto
      // Usa una transizione smooth per un movimento fluido
      pokeEvoContainer.style.transition = 'margin-top 0.2s ease-out';
      pokeEvoContainer.style.marginTop = `${Math.max(0, newMarginTop)}px`;
      
      // Rimuovi la transizione dopo che è completata per evitare interferenze
      setTimeout(() => {
        if (pokeEvoContainer.style.marginTop === `${Math.max(0, newMarginTop)}px`) {
          pokeEvoContainer.style.transition = '';
        }
      }, 200);
    }
  }

  private triggerAnimation() {
    // Forza il reflow per riattivare l'animazione quando cambia il Pokémon
    if (this.pokemonImg && this.pokemonImg.nativeElement) {
      const element = this.pokemonImg.nativeElement;
      // Rimuove e riaggiunge la classe per forzare il reflow
      element.classList.remove('pokemon-animate');
      // Usa requestAnimationFrame per assicurarsi che il browser processi la rimozione
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          element.classList.add('pokemon-animate');
        });
      });
    }
  }

  getStatPercentage(value: number): string {
    const max = 255;
    const percentage = (value / max) * 100;
    return percentage + '%';
  }

  getStatColor(value: number): string {
    if (value < 60) return '#ff5959';    
    if (value < 100) return '#f5ac78';   
    if (value < 150) return '#fae078';   
    return '#9bcc50'; 
  }

  toggleSprite() {
    if (this.displayedSprite === this.pokemon.spriteUrl) {
      this.displayedSprite = this.pokemon.shinySpriteUrl!;
      this.displayedShinyIcon = "/materials/shiny-icon-active.svg";

    }
    else {
      this.displayedSprite = this.pokemon.spriteUrl!;
      this.displayedShinyIcon = "/materials/shiny-icon.svg";
    }
  }

  play() {
    this.audio.play();
  }

  pause() {
    this.audio.pause();
  }

  filterMovesCategory(value: string | null, filterCallback: (val: any) => void) {
    filterCallback(value);
  }

  filterMovesType(value: string | null, filterCallback: (val: any) => void) {
    filterCallback(value);
  }

  getPreservedQueryParams(): any {
    const currentParams = this.route.snapshot.queryParams;
    return currentParams;
  }

  capitalizeFirstLetter(name: string | undefined): string {
    if (!name) return '';
    return name.charAt(0).toUpperCase() + name.slice(1);
  }

  capitalizeAndSplitDashedStrings(name: string): string {
    if (!name) return '';

    return name
      .split(/[\s-]+/)
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  }

  cleanEnrichedText(flavorText: string | undefined) {
    if (!flavorText) return "";
    const clean: string = flavorText
      .replace("\n", " ")
      .replace("\f", " ")
      .trim();

    return clean;
  }

  getMoveLevelLabel(level: number | null | undefined): string {
    if (level === 0) {
      return 'Relearn';
    }

    if (level === 1) {
      return 'Start';
    }

    return level !== undefined ? String(level) : '-';
  }

  isCurrentPokemonInEeveeFamily(): boolean {
    const name = this.pokemon.name?.toLowerCase();
    return !!name && this.eeveeFamily.includes(name);
  }

  private updateEeveeFamilyCards(): void {
    if (!this.isCurrentPokemonInEeveeFamily()) {
      this.eeveeBaseCard = null;
      this.eeveeTopRowCards = [];
      this.eeveeBottomRowCards = [];
      return;
    }

    const cardsByName = new Map<string, PokemonCard>();
    const registerCard = (card?: PokemonCard) => {
      if (!card) {
        return;
      }

      cardsByName.set(card.name.toLowerCase(), card);
    };

    registerCard(this.evolutionChain.firstStage?.pokemonCard);
    this.evolutionChain.secondStages?.forEach(stage => registerCard(stage?.pokemonCard));
    this.evolutionChain.thirdStages?.forEach(stage => registerCard(stage?.pokemonCard));

    this.eeveeBaseCard = cardsByName.get('eevee') ?? null;

    this.eeveeTopRowCards = this.eeveeTopRowOrder
      .map(name => cardsByName.get(name))
      .filter((card): card is PokemonCard => !!card);

    this.eeveeBottomRowCards = this.eeveeBottomRowOrder
      .map(name => cardsByName.get(name))
      .filter((card): card is PokemonCard => !!card);
  }

}
