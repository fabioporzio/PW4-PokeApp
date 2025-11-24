import { Component, inject, ViewChild } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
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

@Component({
  selector: 'app-pokemon-details',
  imports: [NavBar, RouterLink, DivGlass, TabsModule, SelectModule, TableModule],
  templateUrl: './pokemon-details.html',
  styleUrl: './pokemon-details.css',
})
export class PokemonDetails {
  @ViewChild('dt') dt!: Table;

  private readonly route = inject(ActivatedRoute);
  private readonly pokemonService = inject(PokemonService)

  pokemon: Partial<Pokemon> = {}
  evolutionChain: Partial<EvolutionChain> = {};
  moves: { [key: string]: Move[] } = {};
  abilities: Ability[] = [];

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

  filterMovesCategory(value: string | null, filterCallback: (val: any) => void) {
    filterCallback(value); // Updates the table filter
  }

  filterMovesType(value: string | null, filterCallback: (val: any) => void) {
    filterCallback(value); // Updates the table filter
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
