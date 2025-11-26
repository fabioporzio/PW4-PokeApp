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
import { ProgressBarModule } from 'primeng/progressbar';
import { DamageRelations } from '../models/damage-relations';
import { HamburgerMenu } from '../hamburger-menu/hamburger-menu';


@Component({
  selector: 'app-pokemon-details',
  imports: [NavBar, RouterLink, DivGlass, TabsModule, SelectModule, TableModule, ProgressBarModule,HamburgerMenu],
  templateUrl: './pokemon-details.html',
  styleUrl: './pokemon-details.css',
})
export class PokemonDetails {
  @ViewChild('dt') dt!: Table;

  private readonly route = inject(ActivatedRoute);
  private readonly pokemonService = inject(PokemonService)
  displayedShinyIcon = "";
  pokemon: Partial<Pokemon> = {}
  evolutionChain: Partial<EvolutionChain> = {};
  moves: { [key: string]: Move[] } = {};
  abilities: Ability[] = [];
  displayedSprite: string = "";
  damageRelations: Partial<DamageRelations> = {}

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
      this.displayedShinyIcon = "/materials/shiny-icon.svg";
      this.pokemon = await this.pokemonService.getPokemon(pokemonName!);
      this.audio = new Audio(this.pokemon.cryUrl);
      this.displayedSprite = this.pokemon.spriteUrl!;

      this.evolutionChain = await this.pokemonService.getEvolutionChain(pokemonName!);

      this.moves = await this.pokemonService.getPokemonMoves(pokemonName!);
      this.moves['levelMoves'] = this.moves['levelMoves'].sort((a, b) => a.learnedAt! - b.learnedAt!)

      this.abilities = await this.pokemonService.getPokemonAbilities(pokemonName!);
      console.log(this.abilities);

      this.damageRelations = await this.pokemonService.getPokemonDamageRelations(this.pokemon.types!)
      console.log(this.damageRelations)
    });

  }

  getStatPercentage(value: number): string {
    const max = 255;
    const percentage = (value / max) * 100;
    return percentage + '%';
  }

  getStatColor(value: number): string {
    if (value < 60) return '#ff5959';    
    if (value < 100) return '#f5ac78';   
    if (value < 150) return '#fae078';   
    return '#9bcc50'; 
  }

  toggleSprite() {
    if (this.displayedSprite === this.pokemon.spriteUrl) {
      this.displayedSprite = this.pokemon.shinySpriteUrl!;
      this.displayedShinyIcon = "/materials/shiny-icon-active.svg";

    }
    else {
      this.displayedSprite = this.pokemon.spriteUrl!;
      this.displayedShinyIcon = "/materials/shiny-icon.svg";
    }
  }

  play() {
    this.audio.play();
  }

  pause() {
    this.audio.pause();
  }

  filterMovesCategory(value: string | null, filterCallback: (val: any) => void) {
    filterCallback(value);
  }

  filterMovesType(value: string | null, filterCallback: (val: any) => void) {
    filterCallback(value);
  }

  getPreservedQueryParams(): any {
    const currentParams = this.route.snapshot.queryParams;
    return currentParams;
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
