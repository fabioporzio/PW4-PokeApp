import { Component, inject } from '@angular/core';
import { PokemonCard } from '../models/pokemonCard';
import { RouterLink } from '@angular/router';
import { NavBar } from '../nav-bar/nav-bar';
import { PokemonService } from '../services/pokemon-service';
import { InfiniteScrollDirective } from 'ngx-infinite-scroll';
import { DivGlass } from "../div-glass/div-glass";
import { SearchBar } from '../search-bar/search-bar';

@Component({
  selector: 'app-pokedex',
  imports: [RouterLink, NavBar, InfiniteScrollDirective, DivGlass, SearchBar],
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

  async ngOnInit() {
    await this.loadInitialPokemon();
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
    if (this.isSearching) {
      return;
    }
    this.offset += 40;
    let newPokemonCards: PokemonCard[] = [];
    newPokemonCards = await this.pokemonService.getPokemonCards(this.offset, this.limit);
    newPokemonCards = newPokemonCards.sort((a, b) => a.id - b.id)
    console.log(this.pokemonCards)
    this.pokemonCards = [...this.pokemonCards, ...newPokemonCards]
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
}
