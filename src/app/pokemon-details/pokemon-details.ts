import { Component, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { PokemonService } from '../services/pokemon-service';
import { Pokemon } from '../models/pokemon';
import { NavBar } from '../nav-bar/nav-bar';
import { EvolutionChain } from '../models/evolution-chain';
import { Ability } from '../models/ability';
import { DivGlass } from '../div-glass/div-glass';
import { TabsModule } from 'primeng/tabs';

@Component({
  selector: 'app-pokemon-details',
  imports: [NavBar, RouterLink, DivGlass, TabsModule],
  templateUrl: './pokemon-details.html',
  styleUrl: './pokemon-details.css',
})
export class PokemonDetails {
  private readonly route = inject(ActivatedRoute);
  private readonly pokemonService = inject(PokemonService)

  pokemon: Partial<Pokemon> = {}
  evolutionChain: Partial<EvolutionChain> = {};
  moves: { [key: string]: Array<string> } = {};
  abilities: Ability[] = [];
  audio: any;
  async ngOnInit() {
    this.route.paramMap.subscribe(async params => {
      const pokemonName = params.get("name");

      this.pokemon = await this.pokemonService.getPokemon(pokemonName!);
      console.log(this.pokemon)
      this.audio = new Audio(this.pokemon.cryUrl);
      this.evolutionChain = await this.pokemonService.getEvolutionChain(pokemonName!);
      console.log(this.evolutionChain);

      this.moves = await this.pokemonService.getPokemonMoves(pokemonName!);
      console.log(this.moves);

      this.abilities = await this.pokemonService.getPokemonAbilities(pokemonName!);
      console.log(this.abilities);
    });

  }
  play() {
    this.audio.play();
  }

  pause() {
    this.audio.pause();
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

}
