import { Component, HostListener, inject } from '@angular/core';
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

@Component({
  selector: 'app-pokedex',
  imports: [CommonModule, RouterLink, NavBar, InfiniteScrollDirective, DivGlass, SearchBar, HamburgerMenu],
  templateUrl: './pokedex.html',
  styleUrl: './pokedex.css',
})
export class Pokedex {
  private readonly pokemonService = inject(PokemonService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router)

  offset = 0;
  limit = 40;
  initialOffset = 0;
  initialLimit = 40;

  displayedPokemonCards: PokemonCard[] = [];
  loadedPokemonCards: PokemonCard[] = [];
  isSearching: boolean = false;
  isFiltering: boolean = false;
  isLoading: boolean = false;
  searchedValue: string = "";
  allTypes: Type[] = [];


  async ngOnInit() {
    this.route.queryParams.subscribe(async params => {
      const paramValue = params["search"] || "";
      this.searchedValue = paramValue;
      console.log('Query Param:', paramValue)

      const typesFilter = params["types"] || ""
      console.log(typesFilter);

      if (paramValue && !typesFilter) {
        this.isSearching = true;

        await this.loadAllTypes();

        this.seachByPartialName(paramValue);
      }
      else if (typesFilter && !paramValue) {
        this.isFiltering = true;

        await this.loadAllTypes();

        const splittedTypes = typesFilter.split(",")
        this.filterByTypes(splittedTypes);
      }
      else if (paramValue && typesFilter) {
        this.isFiltering = true;
        this.isSearching = true;
        await this.loadAllTypes();

        const splittedTypes = typesFilter.split(",")
        this.filterByTypesAndName(splittedTypes, paramValue)
      }
      else {
        this.isSearching = false;
        this.isFiltering = false;

        await this.displayInitialPokemons();
        await this.loadAllTypes();
        const cache = localStorage.getItem("pokemonList")
        if (!cache) {
          await this.pokemonService.getAllPokemonCards();
        }
      }
    });
  }

  async loadAllTypes() {
    this.allTypes = await this.pokemonService.getTypes();
    const validTypes = ['normal', 'fire', 'water', 'electric', 'grass', 'ice',
      'fighting', 'poison', 'ground', 'flying', 'psychic', 'bug',
      'rock', 'ghost', 'dragon', 'dark', 'steel', 'fairy'];
    this.allTypes = this.allTypes.filter(type => validTypes.includes(type.name));
  }

  async displayInitialPokemons() {
    this.isLoading = true;
    this.loadedPokemonCards = await this.pokemonService.getPokemonCards(this.initialOffset, this.initialLimit);
    this.loadedPokemonCards = this.loadedPokemonCards.sort((a, b) => a.id - b.id)
    this.loadedPokemonCards = [...this.loadedPokemonCards];
    this.offset = this.initialOffset;
    this.displayedPokemonCards = this.loadedPokemonCards;
    console.log(this.displayedPokemonCards);
    this.isLoading = false;
  }

  capitalizeFirstLetter(name: string): string {
    if (!name) return '';
    return name.charAt(0).toUpperCase() + name.slice(1);
  }

  async loadMorePokemonCards() {
    if (this.isSearching || this.isFiltering) {
      return;
    }

    this.offset += 40;
    let newPokemonCards: PokemonCard[] = [];
    newPokemonCards = await this.pokemonService.getPokemonCards(this.offset, this.limit);
    newPokemonCards = newPokemonCards.sort((a, b) => a.id - b.id)
    console.log(this.loadedPokemonCards)
    this.loadedPokemonCards = [...this.loadedPokemonCards, ...newPokemonCards]
    this.displayedPokemonCards = [...this.displayedPokemonCards, ...newPokemonCards]
  }

  onSearchChange(searchedValue: string) {

    if (searchedValue) {
      const input = searchedValue.toLowerCase().trim();

      this.router.navigate(['/pokedex'], {
        queryParams: input ? { search: input } : {},
        queryParamsHandling: 'merge'
      });
    }
    else {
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
          console.log(cards);
          const searchedPokemon: PokemonCard[] = cards.filter(p =>
            p.name.includes(input)
          );
          this.displayedPokemonCards = searchedPokemon;
        });
        console.log(this.displayedPokemonCards)
      }
      else {
        const cachedPokemons: PokemonCard[] = JSON.parse(localStorage.getItem("pokemonList")!);
        const searchedPokemon: PokemonCard[] = cachedPokemons.filter(p =>
          p.name.includes(input)
        );
        this.displayedPokemonCards = searchedPokemon;
      }

    }
    else {
      this.isSearching = false;
      this.displayedPokemonCards = this.loadedPokemonCards;
    }
  }

  onTypeFilterChange(selectedTypes: string[]) {
    console.log(selectedTypes)

    if (selectedTypes.length > 0) {
      const types = selectedTypes.map(type => type.toLowerCase().trim());

      const typesParam = types.join(',');
      this.router.navigate(['/pokedex'], {
        queryParams: typesParam ? { types: typesParam } : {},
        queryParamsHandling: 'merge'
      });
    }
    else {
      this.router.navigate(['/pokedex'], {
        queryParams: { types: null },
        queryParamsHandling: 'merge'
      });
    }
  }

  async filterByTypes(selectedTypes: string[]) {
    if (selectedTypes.length === 0) {

      this.isFiltering = false;
      this.displayedPokemonCards = this.loadedPokemonCards;
      return;
    }
    else {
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
          console.log(this.displayedPokemonCards);
        });
      }
      else {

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
        console.log(this.displayedPokemonCards);
      }
    }
  }

  async onAbilityFilterChange(abilityName: string) {
    if (abilityName) {
      this.isFiltering = true;
      this.isLoading = true;
      this.displayedPokemonCards = [];
      
      const pokemonByAbility = await this.pokemonService.getPokemonByAbility(abilityName);
      this.displayedPokemonCards = pokemonByAbility.sort((a, b) => a.id - b.id);
      
      console.log(`Showing ${this.displayedPokemonCards.length} Pokémon with ability ${abilityName}`);
      this.isLoading = false;
    } else {
      this.isFiltering = false;
      this.isLoading = true;
      this.offset = this.initialOffset;
      this.displayedPokemonCards = [];
      this.loadedPokemonCards = [];
      
      const initialCards = await this.pokemonService.getPokemonCards(this.offset, this.limit);
      this.loadedPokemonCards = initialCards.sort((a, b) => a.id - b.id);
      this.displayedPokemonCards = [...this.loadedPokemonCards];
      this.isLoading = false;
    }
  }

  async filterByTypesAndName(selectedTypes: string[], searchedValue: string) {

    if (localStorage.getItem("pokemonList")) {
      this.pokemonService.loadPokemonCardsFromJson().subscribe(cards => {

        let filteredPokemonCards: PokemonCard[] = cards;

        if (selectedTypes.length === 1) {
          const filteredPokemonCardsByType = cards.filter(card => {
            const pokemonTypeNames = card.types.map(type => type.name);
            return pokemonTypeNames.includes(selectedTypes[0]);
          });

          const filteredPokemonCardsByTypeAndName = filteredPokemonCardsByType.filter(card => {
            return card.name.includes(searchedValue)
          })

          filteredPokemonCards = filteredPokemonCardsByTypeAndName;
        }
        else if (selectedTypes.length === 2) {
          const filteredPokemonCardsByType = cards.filter(card => {
            const pokemonTypeNames = card.types.map(type => type.name);
            return selectedTypes.every(type => pokemonTypeNames.includes(type));
          });

          const filteredPokemonCardsByTypeAndName = filteredPokemonCardsByType.filter(card => {
            return card.name.includes(searchedValue)
          })

          filteredPokemonCards = filteredPokemonCardsByTypeAndName;
        }

        this.displayedPokemonCards = filteredPokemonCards;
        console.log(this.displayedPokemonCards);
      });
    }
    else {

      const cachedPokemons: PokemonCard[] = JSON.parse(localStorage.getItem("pokemonList")!);
      let filteredPokemonCards: PokemonCard[] = [];

      if (selectedTypes.length === 1) {
        const filteredPokemonCardsByType = cachedPokemons.filter(card => {
          const pokemonTypeNames = card.types.map(type => type.name);
          return pokemonTypeNames.includes(selectedTypes[0]);
        });

        const filteredPokemonCardsByTypeAndName = filteredPokemonCardsByType.filter(card => {
          return card.name.includes(searchedValue)
        })

        filteredPokemonCards = filteredPokemonCardsByTypeAndName;
      }
      else if (selectedTypes.length === 2) {
        const filteredPokemonCardsByType = cachedPokemons.filter(card => {
          const pokemonTypeNames = card.types.map(type => type.name);
          return selectedTypes.every(type => pokemonTypeNames.includes(type));
        });

        const filteredPokemonCardsByTypeAndName = filteredPokemonCardsByType.filter(card => {
          return card.name.includes(searchedValue)
        })

        filteredPokemonCards = filteredPokemonCardsByTypeAndName;
      }

      this.displayedPokemonCards = filteredPokemonCards;
      console.log(this.displayedPokemonCards);
    }
  }

  showScrollTop: boolean = false;

  @HostListener('window:scroll')
  onScroll() {
    this.showScrollTop = window.scrollY > 300;
  }

  scrollToTop() {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
}
