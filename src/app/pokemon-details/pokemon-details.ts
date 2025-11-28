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
import { Footer } from "../footer/footer";


@Component({
  selector: 'app-pokemon-details',
  imports: [NavBar, RouterLink, DivGlass, TabsModule, SelectModule, TableModule, ProgressBarModule, HamburgerMenu, Footer],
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
  alternateForms: PokemonCard[] = [];
  isEvolutionLoading: boolean = false;
  isAlternateFormsLoading: boolean = false;
  isMovesLoading: boolean = false;
  isAbilitiesLoading: boolean = false;
  animationKey: number = 0;
  previousPokemonId: number | undefined = undefined;
  activeEvoTab: string = "0";
  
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
  }

  ngOnDestroy() {
  }

  onTouchStart(event: TouchEvent) {
    if (event.touches.length > 0) {
      this.touchStartX = event.touches[0].clientX;
      this.touchStartY = event.touches[0].clientY;
    }
  }

  onTouchEnd(event: TouchEvent) {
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
      this.activeEvoTab = "0";
      const pokemonName = params.get("name");
      if (!pokemonName) {
        return;
      }
      this.displayedShinyIcon = "/materials/shiny-icon.svg";
      this.alternateForms = [];
      this.isEvolutionLoading = true;
      this.isAlternateFormsLoading = true;

      const specieName = this.formatDashedString(pokemonName);

      if (specieName) {
        this.pokemon = await this.pokemonService.getPokemon(pokemonName, specieName);
      }
      else {
        this.pokemon = await this.pokemonService.getPokemon(pokemonName, pokemonName);
      }
      console.log(this.pokemon)

      const forms = this.pokemon.forms ?? [];
      const currentName = this.pokemon.name?.toLowerCase() ?? "";
      this.alternateForms = forms
        .filter(form => form.name.toLowerCase() !== currentName)
        .sort((a, b) => a.id - b.id);
      this.isAlternateFormsLoading = false;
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

      try {
        if (specieName) {
          this.evolutionChain = await this.pokemonService.getEvolutionChain(specieName, pokemonName);
        }
        else {
          this.evolutionChain = await this.pokemonService.getEvolutionChain(pokemonName, null);
        }
        this.updateEeveeFamilyCards();
      } finally {
        this.isEvolutionLoading = false;
      }

      this.isMovesLoading = true;
      try {
        this.moves = await this.pokemonService.getPokemonMoves(pokemonName!);
        if (this.moves['levelMoves']) {
          this.moves['levelMoves'] = this.moves['levelMoves'].sort((a, b) => (a.learnedAt ?? 0) - (b.learnedAt ?? 0));
        }
      } finally {
        this.isMovesLoading = false;
      }
      console.log(this.moves);

      this.isAbilitiesLoading = true;
      try {
        this.abilities = await this.pokemonService.getPokemonAbilities(pokemonName!);
        console.log(this.abilities);
      } finally {
        this.isAbilitiesLoading = false;
      }

      this.damageRelations = await this.pokemonService.getPokemonDamageRelations(this.pokemon.types!)
      console.log(this.damageRelations)
    });

  }

  formatDashedString(pokemonName: string): string | null {
    if (pokemonName.includes('-')) {
      return pokemonName.split('-')[0];
    }

    return null;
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
    if (!name) {
      return false;
    }

    if (name.includes('eevee')) {
      return true;
    }

    return this.eeveeFamily.includes(name);
  }

  hasAvailableMoves(): boolean {
    const movesGroups = Object.values(this.moves);
    if (!movesGroups || movesGroups.length === 0) {
      return false;
    }

    return movesGroups.some(group => Array.isArray(group) && group.length > 0);
  }

  hasAbilities(): boolean {
    return Array.isArray(this.abilities) && this.abilities.length > 0;
  }

  hasShinySprite(): boolean {
    const shiny = this.pokemon.shinySpriteUrl ?? '';
    return typeof shiny === 'string' && shiny.trim() !== '';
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

    registerCard(this.evolutionChain.firstStage);
    this.evolutionChain.secondStages?.forEach(stage => registerCard(stage));
    this.evolutionChain.thirdStages?.forEach(stage => registerCard(stage));

    this.eeveeBaseCard = cardsByName.get('eevee') ?? null;

    this.eeveeTopRowCards = this.eeveeTopRowOrder
      .map(name => cardsByName.get(name))
      .filter((card): card is PokemonCard => !!card);

    this.eeveeBottomRowCards = this.eeveeBottomRowOrder
      .map(name => cardsByName.get(name))
      .filter((card): card is PokemonCard => !!card);
  }

}
