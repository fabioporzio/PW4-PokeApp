import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FrameGlass } from "../frame-glass/frame-glass";
import { NavBar } from "../nav-bar/nav-bar";
import { PokemonService } from '../services/pokemon-service';

@Component({
  selector: 'app-home',
  imports: [RouterLink, FrameGlass, NavBar],
  templateUrl: './home.html',
  styleUrl: './home.css',
})
export class Home {
  private readonly pokemonService = inject(PokemonService); 

  shapesStats: { [key: string]: number } = {};
  typesStats: { [key: string]: number } = {};
  colorsStats: { [key: string]: number } = {}
  async ngOnInit() {
    this.shapesStats = await this.pokemonService.getShapesStatistics();
    this.typesStats = await this.pokemonService.getTypesStatistics();
    this.colorsStats = await this.pokemonService.getColorsStatitics()
    console.log(this.shapesStats);
    console.log(this.typesStats);
    console.log(this.colorsStats)
  }

}
