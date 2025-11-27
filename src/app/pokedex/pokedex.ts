import { Component, HostListener, inject, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PokemonCard } from '../models/pokemonCard';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { NavBar } from '../nav-bar/nav-bar';
import { PokemonService } from '../services/pokemon-service';
import { InfiniteScrollDirective } from 'ngx-infinite-scroll';
import { DivGlass } from "../div-glass/div-glass";
import { SearchBar } from '../search-bar/search-bar';
import { Type } from '../models/type';
import { HamburgerMenu } from "../hamburger-menu/hamburger-menu";
import { FilterStateService, FilterState } from '../services/filter-state-service';
import { Subscription } from 'rxjs';
import { Footer } from '../footer/footer';

@Component({
  selector: 'app-pokedex',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    NavBar,
    InfiniteScrollDirective,
    DivGlass,
    SearchBar,
    HamburgerMenu,
    Footer
  ],
  templateUrl: './pokedex.html',
  styleUrl: './pokedex.css',
})
export class Pokedex implements OnInit, OnDestroy {
  private readonly pokemonService = inject(PokemonService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly filterStateService = inject(FilterStateService);

  // Sottoscrizioni per cleanup
  private filterStateSubscription?: Subscription;
  private queryParamsSubscription?: Subscription;

  offset = 0;
  limit = 40;
  initialOffset = 0;
  initialLimit = 40;
  maxPokemonCount: number = 1025; // Limite massimo di pokemon disponibili
  hasMorePokemon: boolean = true;

  displayedPokemonCards: PokemonCard[] = [];
  loadedPokemonCards: PokemonCard[] = [];
  isSearching: boolean = false;
  isFiltering: boolean = false;
  isLoading: boolean = false;
  isLoadingMore: boolean = false;
  searchedValue: string = "";
  allTypes: Type[] = [];
  selectedTypes: string[] = [];
  selectedAbility: string = "";
  selectedAbilities: string[] = [];

  async ngOnInit() {
    await this.loadAllTypes();
    // Carica il numero totale di pokemon disponibili
    try {
      this.maxPokemonCount = await this.pokemonService.getPokemonCount();
    } catch (error) {
      console.warn('Could not fetch pokemon count, using default:', error);
      this.maxPokemonCount = 1025;
    }
    
    this.queryParamsSubscription = this.route.queryParams.subscribe(params => {
      const searchTerm = (params["search"] ?? "").toString();
      const typesParam = (params["types"] ?? "").toString();
      const abilityParam = (params["ability"] ?? "").toString();
      const selectedTypes = typesParam ? typesParam.split(',').map((t: string) => t.trim()).filter(Boolean) : [];
      const selectedAbilities = abilityParam ? abilityParam.split(',').map((a: string) => a.trim()).filter(Boolean) : [];
      this.filterStateService.restoreStateFromParams(
        searchTerm,
        selectedTypes,
        selectedAbilities
      );
    });

    this.filterStateSubscription = this.filterStateService.filterState$.subscribe(
      async (filterState: FilterState) => {
        this.searchedValue = filterState.searchTerm;
        this.selectedTypes = [...filterState.selectedTypes];
        this.selectedAbilities = [...filterState.selectedAbilities];
        this.selectedAbility = this.selectedAbilities.length > 0 ? this.selectedAbilities[0] : '';

        await this.applyFiltersFromState(filterState);
      }
    );
  }

  ngOnDestroy(): void {
    this.filterStateSubscription?.unsubscribe();
    this.queryParamsSubscription?.unsubscribe();
  }



  async loadAllTypes() {
    this.allTypes = await this.pokemonService.getTypes();
    const validTypes = [
      'normal', 'fire', 'water', 'electric', 'grass', 'ice',
      'fighting', 'poison', 'ground', 'flying', 'psychic', 'bug',
      'rock', 'ghost', 'dragon', 'dark', 'steel', 'fairy'
    ];
    this.allTypes = this.allTypes.filter(type => validTypes.includes(type.name));
  }

  private async applyFiltersFromState(filterState: FilterState): Promise<void> {
    const hasActiveFilters =
      filterState.searchTerm !== '' ||
      filterState.selectedTypes.length > 0 ||
      filterState.selectedAbilities.length > 0;

    if (hasActiveFilters) {
      this.isFiltering = true;
      this.isSearching = !!filterState.searchTerm;

      await this.applyAllFilters(
        filterState.searchTerm,
        filterState.selectedTypes.join(','),
        filterState.selectedAbilities.join(',')
      );
    } else {
      this.isSearching = false;
      this.isFiltering = false;

      await this.displayInitialPokemons();
      const cache = localStorage.getItem("pokemonList");
      if (!cache) {
        await this.pokemonService.getAllPokemonCards();
      }
    }
  }

  async displayInitialPokemons() {
    this.isLoading = true;
    this.offset = this.initialOffset;
    this.hasMorePokemon = true;
    this.loadedPokemonCards = await this.pokemonService.getPokemonCards(this.initialOffset, this.initialLimit);
    this.loadedPokemonCards = this.loadedPokemonCards.sort((a, b) => a.id - b.id);
    this.loadedPokemonCards = [...this.loadedPokemonCards];
    this.offset = this.initialOffset + this.initialLimit;
    this.displayedPokemonCards = this.loadedPokemonCards;
    this.isLoading = false;
  }

  capitalizeFirstLetter(name: string): string {
    if (!name) return '';
    return name.charAt(0).toUpperCase() + name.slice(1);
  }

  getCurrentQueryParams(): any {
    const filterState = this.filterStateService.getFilterState();
    const params: any = {};

    if (filterState.searchTerm) {
      params.search = filterState.searchTerm;
    }

    if (filterState.selectedTypes.length > 0) {
      params.types = filterState.selectedTypes.join(',');
    }

    if (filterState.selectedAbilities.length > 0) {
      params.ability = filterState.selectedAbilities.join(',');
    }

    return params;
  }

  async loadMorePokemonCards() {
    console.log('loadMorePokemonCards called', {
      isSearching: this.isSearching,
      isFiltering: this.isFiltering,
      hasMorePokemon: this.hasMorePokemon,
      isLoading: this.isLoading,
      offset: this.offset,
      maxPokemonCount: this.maxPokemonCount,
      currentCount: this.displayedPokemonCards.length
    });

    // Non caricare se si sta cercando/filtrando o se non ci sono più pokemon
    if (this.isSearching || this.isFiltering || !this.hasMorePokemon || this.isLoading || this.isLoadingMore) {
      console.log('loadMorePokemonCards: early return', {
        isSearching: this.isSearching,
        isFiltering: this.isFiltering,
        hasMorePokemon: this.hasMorePokemon,
        isLoading: this.isLoading,
        isLoadingMore: this.isLoadingMore
      });
      return;
    }

    // Verifica se ci sono ancora pokemon da caricare
    if (this.offset >= this.maxPokemonCount) {
      console.log('loadMorePokemonCards: reached max pokemon count');
      this.hasMorePokemon = false;
      return;
    }

    this.isLoadingMore = true;
    
    try {
      // Calcola quanti pokemon caricare (non superare il limite massimo)
      const remainingPokemon = this.maxPokemonCount - this.offset;
      const currentLimit = Math.min(this.limit, remainingPokemon);

      console.log('loadMorePokemonCards: loading', {
        offset: this.offset,
        currentLimit: currentLimit,
        remainingPokemon: remainingPokemon
      });

      let newPokemonCards: PokemonCard[] = [];
      newPokemonCards = await this.pokemonService.getPokemonCards(this.offset, currentLimit);
      
      console.log('loadMorePokemonCards: loaded', {
        newPokemonCount: newPokemonCards.length,
        totalAfter: this.displayedPokemonCards.length + newPokemonCards.length
      });
      
      // Se non ci sono nuovi pokemon, ferma il caricamento
      if (newPokemonCards.length === 0) {
        console.log('loadMorePokemonCards: no new pokemon, stopping');
        this.hasMorePokemon = false;
        this.isLoading = false;
        return;
      }

      newPokemonCards = newPokemonCards.sort((a, b) => a.id - b.id);
      this.loadedPokemonCards = [...this.loadedPokemonCards, ...newPokemonCards];
      this.displayedPokemonCards = [...this.displayedPokemonCards, ...newPokemonCards];
      
      // Aggiorna l'offset per il prossimo caricamento
      this.offset += currentLimit;
      
      console.log('loadMorePokemonCards: updated', {
        newOffset: this.offset,
        totalDisplayed: this.displayedPokemonCards.length
      });
      
      // Verifica se ci sono ancora pokemon da caricare
      if (this.offset >= this.maxPokemonCount || newPokemonCards.length < currentLimit) {
        this.hasMorePokemon = false;
        console.log('loadMorePokemonCards: no more pokemon available');
      }
    } catch (error) {
      console.error('Error loading more pokemon cards:', error);
      this.hasMorePokemon = false;
    } finally {
      this.isLoadingMore = false;
    }
  }

  onSearchChange(searchedValue: string) {
    if (searchedValue) {
      const input = searchedValue.toLowerCase().trim();

      this.router.navigate(['/pokedex'], {
        queryParams: input ? { search: input } : {},
        queryParamsHandling: 'merge'
      });
    } else {
      this.router.navigate(['/pokedex'], {
        queryParams: { search: null },
        queryParamsHandling: 'merge'
      });
    }
  }

  async seachByPartialName(searchedValue: string) {
    const input = searchedValue.toLowerCase().trim();

    if (input) {
      this.isSearching = true;

      if (localStorage.getItem("pokemonList") === null) {
        this.pokemonService.loadPokemonCardsFromJson().subscribe(cards => {
          const searchedPokemon: PokemonCard[] = cards.filter(p =>
            p.name.includes(input)
          );
          this.displayedPokemonCards = searchedPokemon;
        });
      } else {
        const cachedPokemons: PokemonCard[] = JSON.parse(localStorage.getItem("pokemonList")!);
        const searchedPokemon: PokemonCard[] = cachedPokemons.filter(p =>
          p.name.includes(input)
        );
        this.displayedPokemonCards = searchedPokemon;
      }

    } else {
      this.isSearching = false;
      this.displayedPokemonCards = this.loadedPokemonCards;
    }
  }

  onTypeFilterChange(selectedTypes: string[]) {
    if (selectedTypes.length > 0) {
      const types = selectedTypes.map(type => type.toLowerCase().trim());

      const typesParam = types.join(',');
      this.router.navigate(['/pokedex'], {
        queryParams: typesParam ? { types: typesParam } : {},
        queryParamsHandling: 'merge'
      });
    } else {
      this.router.navigate(['/pokedex'], {
        queryParams: { types: null },
        queryParamsHandling: 'merge'
      });
    }
  }

  async onAbilityFilterChange(selectedAbilities: string[]) {
    if (selectedAbilities.length > 0) {
      const abilitiesParam = selectedAbilities.join(',');
      this.router.navigate(['/pokedex'], {
        queryParams: { ability: abilitiesParam },
        queryParamsHandling: 'merge'
      });
    } else {
      this.router.navigate(['/pokedex'], {
        queryParams: { ability: null },
        queryParamsHandling: 'merge'
      });
    }
  }

  async filterByTypes(selectedTypes: string[]) {
    if (selectedTypes.length === 0) {
      this.isFiltering = false;
      this.displayedPokemonCards = this.loadedPokemonCards;
      return;
    } else {
      this.isFiltering = true;

      if (localStorage.getItem("pokemonList") === null) {
        this.pokemonService.loadPokemonCardsFromJson().subscribe(cards => {

          let filteredPokemonCards: PokemonCard[] = cards;

          if (selectedTypes.length === 1) {
            filteredPokemonCards = cards.filter(p => {
              const pokemonTypeNames = p.types.map(t => t.name);
              return pokemonTypeNames.includes(selectedTypes[0]);
            });
          } else if (selectedTypes.length === 2) {
            filteredPokemonCards = cards.filter(p => {
              const pokemonTypeNames = p.types.map(t => t.name);
              return selectedTypes.every(type => pokemonTypeNames.includes(type));
            });
          }

          this.displayedPokemonCards = filteredPokemonCards;
        });
      } else {

        const cachedPokemons: PokemonCard[] = JSON.parse(localStorage.getItem("pokemonList")!);
        let filteredPokemonCards: PokemonCard[] = [];

        if (selectedTypes.length === 1) {
          filteredPokemonCards = cachedPokemons.filter(p => {
            const pokemonTypeNames = p.types.map(t => t.name);
            return pokemonTypeNames.includes(selectedTypes[0]);
          });
        } else if (selectedTypes.length === 2) {
          filteredPokemonCards = cachedPokemons.filter(p => {
            const pokemonTypeNames = p.types.map(t => t.name);
            return selectedTypes.every(type => pokemonTypeNames.includes(type));
          });
        }

        this.displayedPokemonCards = filteredPokemonCards;
      }
    }
  }

  async applyAllFilters(searchTerm: string, typesFilter: string, abilityFilter: string) {
    this.isLoading = true;

    let allPokemon: PokemonCard[] = [];

    if (localStorage.getItem("pokemonList")) {
      allPokemon = JSON.parse(localStorage.getItem("pokemonList")!);
    } else {
      await new Promise<void>((resolve) => {
        this.pokemonService.loadPokemonCardsFromJson().subscribe(cards => {
          allPokemon = cards;
          resolve();
        });
      });
    }

    let filteredPokemon = allPokemon;

    if (searchTerm) {
      const searchLower = searchTerm.toLowerCase().trim();
      filteredPokemon = filteredPokemon.filter(p =>
        p.name.includes(searchLower) || p.id.toString() === searchLower
      );
    }

    if (typesFilter) {
      const selectedTypes = typesFilter.split(',').map(t => t.trim().toLowerCase());

      if (selectedTypes.length === 1) {
        filteredPokemon = filteredPokemon.filter(p => {
          const pokemonTypes = p.types.map(t => t.name.toLowerCase());
          return pokemonTypes.includes(selectedTypes[0]);
        });
      } else if (selectedTypes.length === 2) {
        filteredPokemon = filteredPokemon.filter(p => {
          const pokemonTypes = p.types.map(t => t.name.toLowerCase());
          return selectedTypes.every(type => pokemonTypes.includes(type));
        });
      }
    }

    if (abilityFilter) {
      const selectedAbilities = abilityFilter.split(',').map(a => a.trim().toLowerCase());

      const allAbilityPokemonSets = await Promise.all(
        selectedAbilities.map(ability => this.pokemonService.getPokemonByAbility(ability))
      );

      const abilitySets = allAbilityPokemonSets.map(pokemonList =>
        new Set(pokemonList.map(p => p.id))
      );

      filteredPokemon = filteredPokemon.filter(p =>
        abilitySets.some(abilitySet => abilitySet.has(p.id))
      );
    }

    this.displayedPokemonCards = filteredPokemon.sort((a, b) => a.id - b.id);
    this.isLoading = false;
  }

  async onClearAllFilters() {
    this.searchedValue = '';
    this.isSearching = false;
    this.isFiltering = false;

    this.router.navigate(['/pokedex'], {
      queryParams: {}
    });
  }

  async filterByTypesAndName(selectedTypes: string[], searchedValue: string) {
    if (localStorage.getItem("pokemonList")) {
      this.pokemonService.loadPokemonCardsFromJson().subscribe(cards => {
        let filteredPokemonCards: PokemonCard[] = cards;

        if (selectedTypes.length === 1) {
          const filteredByType = cards.filter(card => {
            const pokemonTypeNames = card.types.map(type => type.name);
            return pokemonTypeNames.includes(selectedTypes[0]);
          });

          filteredPokemonCards = filteredByType.filter(card =>
            card.name.includes(searchedValue)
          );
        } else if (selectedTypes.length === 2) {
          const filteredByType = cards.filter(card => {
            const pokemonTypeNames = card.types.map(type => type.name);
            return selectedTypes.every(type => pokemonTypeNames.includes(type));
          });

          filteredPokemonCards = filteredByType.filter(card =>
            card.name.includes(searchedValue)
          );
        }

        this.displayedPokemonCards = filteredPokemonCards;
      });
    } else {

      const cachedPokemons: PokemonCard[] = JSON.parse(localStorage.getItem("pokemonList")!);
      let filteredPokemonCards: PokemonCard[] = [];

      if (selectedTypes.length === 1) {
        const filteredByType = cachedPokemons.filter(card => {
          const pokemonTypeNames = card.types.map(type => type.name);
          return pokemonTypeNames.includes(selectedTypes[0]);
        });

        filteredPokemonCards = filteredByType.filter(card =>
          card.name.includes(searchedValue)
        );
      } else if (selectedTypes.length === 2) {
        const filteredByType = cachedPokemons.filter(card => {
          const pokemonTypeNames = card.types.map(type => type.name);
          return selectedTypes.every(type => pokemonTypeNames.includes(type));
        });

        filteredPokemonCards = filteredByType.filter(card =>
          card.name.includes(searchedValue)
        );
      }

      this.displayedPokemonCards = filteredPokemonCards;
    }
  }

  showScrollTop: boolean = false;
  isScrollingDown: boolean = false;
  private lastScrollPosition: number = 0;
  private scrollTimeout: any;

  @HostListener('window:scroll')
  onScroll() {
    const currentScroll = window.scrollY;
    
    // Determina la direzione dello scroll
    if (currentScroll > this.lastScrollPosition && currentScroll > 50) {
      // Scrolling down
      this.isScrollingDown = true;
    } else {
      // Scrolling up
      this.isScrollingDown = false;
    }
    
    // Mostra/nascondi pulsante scroll top
    this.showScrollTop = currentScroll > 300;
    
    this.lastScrollPosition = currentScroll;

    // Reset dopo che lo scroll si ferma
    clearTimeout(this.scrollTimeout);
    this.scrollTimeout = setTimeout(() => {
        // Opzionale: se vuoi che ricompaia quando si ferma del tutto
        // this.isScrollingDown = false; 
    }, 150);
  }

  scrollToTop() {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    this.isScrollingDown = false; // Assicura che la UI ricompaia
  }
}
