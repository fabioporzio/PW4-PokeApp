import { Component, inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { PokemonService } from '../services/pokemon-service';
import { Pokemon } from '../models/pokemon';
import { NavBar } from '../nav-bar/nav-bar';

@Component({
  selector: 'app-pokemon-details',
  imports: [NavBar],
  templateUrl: './pokemon-details.html',
  styleUrl: './pokemon-details.css',
})
export class PokemonDetails {
  private readonly route = inject(ActivatedRoute);
  private readonly pokemonService = inject(PokemonService)
  
  pokemon: Partial<Pokemon> = {}
  async ngOnInit() {
    const pokemonName = this.route.snapshot.paramMap.get("name");
    this.pokemon = await this.pokemonService.getPokemon(pokemonName!)
  }
}
