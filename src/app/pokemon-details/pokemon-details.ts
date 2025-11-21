import { Component, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { PokemonService } from '../services/pokemon-service';
import { Pokemon } from '../models/pokemon';
import { NavBar } from '../nav-bar/nav-bar';
import { EvolutionChainElement } from '../models/evolution-chain';
import { Ability } from '../models/ability';

@Component({
  selector: 'app-pokemon-details',
  imports: [NavBar, RouterLink],
  templateUrl: './pokemon-details.html',
  styleUrl: './pokemon-details.css',
})
export class PokemonDetails {
  private readonly route = inject(ActivatedRoute);
  private readonly pokemonService = inject(PokemonService)
  
  pokemon: Partial<Pokemon> = {}
  evolutionChain: EvolutionChainElement[] = []
  moves: { [key: string]: Array<string> } = {};
  abilities: Ability[] = [];
  async ngOnInit() {
    const pokemonName = this.route.snapshot.paramMap.get("name");
    this.pokemon = await this.pokemonService.getPokemon(pokemonName!)

    this.evolutionChain = await this.pokemonService.getEvolutionChain(pokemonName!);
    console.log(this.evolutionChain)

    this.moves = await this.pokemonService.getPokemonMoves(pokemonName!);
    console.log(this.moves);

    this.abilities = await this.pokemonService.getPokemonAbilities(pokemonName!)
    console.log(this.abilities)
  }
}
