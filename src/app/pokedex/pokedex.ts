import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PokemonCard } from '../models/pokemonCard';
import { RouterLink } from '@angular/router';
import { NavBar } from '../nav-bar/nav-bar';
import { PokemonService } from '../services/pokemon-service';
import { InfiniteScrollDirective } from 'ngx-infinite-scroll';
import { DivGlass } from "../div-glass/div-glass";
import { SearchBar } from '../search-bar/search-bar';
import { Type } from '../models/type';

@Component({
  selector: 'app-pokedex',
  imports: [CommonModule, RouterLink, NavBar, InfiniteScrollDirective, DivGlass, SearchBar],
  templateUrl: './pokedex.html',
  styleUrl: './pokedex.css',
})
export class Pokedex {
  private readonly pokemonService = inject(PokemonService);

  offset = 0;
  limit = 40;
  initialOffset = 0;
  initialLimit = 40;

  pokemonCards: PokemonCard[] = [];
  initialPokemonCards: PokemonCard[] = [];
  searchTerm: string = '';
  isSearching: boolean = false;

  // Proprietà per il filtro tipi
  allTypes: Type[] = [];
  filteredPokemonList: PokemonCard[] = []; // Lista completa dei Pokémon filtrati
  displayOffset: number = 0; // Offset per l'infinite scroll client-side
  displayLimit: number = 40; // Numero di Pokémon da mostrare per volta
  isFiltering: boolean = false;

  async ngOnInit() {
    await this.loadInitialPokemon();
    await this.loadAllTypes();
  }

  async loadAllTypes() {
    this.allTypes = await this.pokemonService.getTypes();
    // Filtra solo i 18 tipi principali (esclude unknown, shadow e stellar)
    const validTypes = ['normal', 'fire', 'water', 'electric', 'grass', 'ice', 
                        'fighting', 'poison', 'ground', 'flying', 'psychic', 'bug', 
                        'rock', 'ghost', 'dragon', 'dark', 'steel', 'fairy'];
    this.allTypes = this.allTypes.filter(type => validTypes.includes(type.name));
  }

  async loadInitialPokemon() {
    this.pokemonCards = await this.pokemonService.getPokemonCards(this.initialOffset, this.initialLimit);
    this.pokemonCards = this.pokemonCards.sort((a, b) => a.id - b.id)
    this.initialPokemonCards = [...this.pokemonCards];
    this.offset = this.initialOffset;
    console.log(this.pokemonCards);
  }

  async loadNext() {
    this.offset += 40;
    window.scrollTo({ top: 0, behavior: 'smooth' });
    this.pokemonCards = await this.pokemonService.getPokemonCards(this.offset, this.limit);
    console.log(this.pokemonCards)
  }

  async loadPrevious() {
    this.offset -= 40;
    window.scrollTo({ top: 0, behavior: 'smooth' });
    this.pokemonCards = await this.pokemonService.getPokemonCards(this.offset, this.limit);
    console.log(this.pokemonCards)
  }

  capitalizeFirstLetter(name: string): string {
    if (!name) return '';
    return name.charAt(0).toUpperCase() + name.slice(1);
  }

  async loadMorePokemonCards() {
    if (this.isSearching || this.isFiltering) {
      // Se stiamo filtrando, usa l'infinite scroll client-side
      if (this.isFiltering) {
        this.loadMoreFromFilteredList();
      }
      return;
    }
    this.offset += 40;
    let newPokemonCards: PokemonCard[] = [];
    newPokemonCards = await this.pokemonService.getPokemonCards(this.offset, this.limit);
    newPokemonCards = newPokemonCards.sort((a, b) => a.id - b.id)
    console.log(this.pokemonCards)
    this.pokemonCards = [...this.pokemonCards, ...newPokemonCards]
  }

  // Infinite scroll client-side per i Pokémon filtrati
  loadMoreFromFilteredList() {
    this.displayOffset += this.displayLimit;
    const nextBatch = this.filteredPokemonList.slice(
      this.displayOffset, 
      this.displayOffset + this.displayLimit
    );
    this.pokemonCards = [...this.pokemonCards, ...nextBatch];
  }

  async onSearchChange(searchTerm: string) {
    this.searchTerm = searchTerm.toLowerCase().trim();
    
    if (!this.searchTerm) {
      // Quando la ricerca è vuota, ricarica come all'inizio
      this.isSearching = false;
      await this.loadInitialPokemon();
      return;
    }

    // Usa l'API per cercare tra tutti i Pokemon
    this.isSearching = true;
    this.pokemonCards = await this.pokemonService.searchPokemon(this.searchTerm);
  }

  // Gestisce gli eventi di filtro tipo emessi dalla SearchBar
  async onTypeFilterChange(selectedTypes: string[]) {
    if (selectedTypes.length === 0) {
      // Nessun filtro, ricarica la lista iniziale
      this.isFiltering = false;
      this.filteredPokemonList = [];
      this.displayOffset = 0;
      await this.loadInitialPokemon();
      return;
    }

    this.isFiltering = true;
    this.isSearching = false;
    this.displayOffset = 0;

    if (selectedTypes.length === 1) {
      // Logica OR: un solo tipo - mostra tutti i Pokémon con quel tipo
      this.filteredPokemonList = await this.pokemonService.getPokemonByType(selectedTypes[0]);
    } else {
      // Logica AND: due tipi - mostra solo i Pokémon con ENTRAMBI i tipi
      this.filteredPokemonList = await this.pokemonService.getPokemonByMultipleTypes(selectedTypes);
    }

    // Mostra solo i primi displayLimit Pokémon (infinite scroll client-side)
    this.pokemonCards = this.filteredPokemonList.slice(0, this.displayLimit);
  }
}
