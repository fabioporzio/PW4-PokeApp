import { Component, inject } from '@angular/core';
import { PokemonService } from '../services/pokemon-service';
import { PokemonCard } from '../models/pokemonCard';
import { RouterLink } from '@angular/router';
import { FrameGlass } from "../frame-glass/frame-glass";
import { NavBar } from "../nav-bar/nav-bar";
import { DivGlass } from "../div-glass/div-glass";

@Component({
  selector: 'app-home',
  imports: [RouterLink, FrameGlass, NavBar, DivGlass],
  templateUrl: './home.html',
  styleUrl: './home.css',
})
export class Home {
 

}
