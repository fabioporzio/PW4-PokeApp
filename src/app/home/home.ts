import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NavBar } from "../nav-bar/nav-bar";
import { DivGlass } from "../div-glass/div-glass";
import { PokemonService } from '../services/pokemon-service';
import { Dashboard } from "../dashboard/dashboard";
import { Footer } from '../footer/footer';

@Component({
  selector: 'app-home',
  imports: [RouterLink, NavBar, DivGlass, Dashboard,Footer],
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
