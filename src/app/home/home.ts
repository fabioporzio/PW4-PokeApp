import { Component, inject } from '@angular/core';
import { PokemonService } from '../services/pokemon-service';
import { PokemonCard } from '../models/pokemonCard';
import { RouterLink } from '@angular/router';
import { FrameGlass } from "../frame-glass/frame-glass";
import { NavBar } from "../nav-bar/nav-bar";

@Component({
  selector: 'app-home',
  imports: [RouterLink, FrameGlass, NavBar],
  templateUrl: './home.html',
  styleUrl: './home.css',
})
export class Home {
  private readonly pokemonService = inject(PokemonService);

  offset = 0;
  limit = 30;

  pokemonCards: PokemonCard[] = [];
  async ngOnInit() {
    this.pokemonCards = await this.pokemonService.getPokemonCards(this.offset, this.limit);
    this.pokemonCards = this.pokemonCards.sort((a, b) => a.id - b.id)
    console.log(this.pokemonCards);
  }

  async loadNext() {
    this.offset += 30;
    this.pokemonCards = await this.pokemonService.getPokemonCards(this.offset, this.limit);
    console.log(this.pokemonCards)
  }

  async loadPrevious() {
    this.offset -= 30;
    this.pokemonCards = await this.pokemonService.getPokemonCards(this.offset, this.limit);
    console.log(this.pokemonCards)
  }
}
