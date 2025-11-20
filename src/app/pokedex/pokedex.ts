import { Component, inject } from '@angular/core';
import { PokemonCard } from '../models/pokemonCard';
import { RouterLink } from '@angular/router';
import { NavBar } from '../nav-bar/nav-bar';
import { PokemonService } from '../services/pokemon-service';
import { InfiniteScrollDirective } from 'ngx-infinite-scroll';
import { FrameGlass } from '../frame-glass/frame-glass';7
import { SearchBar } from '../search-bar/search-bar';

@Component({
  selector: 'app-pokedex',
  imports: [RouterLink, NavBar, InfiniteScrollDirective, FrameGlass, SearchBar],
  templateUrl: './pokedex.html',
  styleUrl: './pokedex.css',
})
export class Pokedex {
  private readonly pokemonService = inject(PokemonService);

  offset = 0;
  limit = 40;

  pokemonCards: PokemonCard[] = [];
  async ngOnInit() {
    this.pokemonCards = await this.pokemonService.getPokemonCards(this.offset, this.limit);
    this.pokemonCards = this.pokemonCards.sort((a, b) => a.id - b.id)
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
    this.offset += 40;
    let newPokemonCards: PokemonCard[] = [];
    newPokemonCards = await this.pokemonService.getPokemonCards(this.offset, this.limit);
    newPokemonCards = newPokemonCards.sort((a, b) => a.id - b.id)
    console.log(this.pokemonCards)
    this.pokemonCards = [...this.pokemonCards, ...newPokemonCards]
  }
}
