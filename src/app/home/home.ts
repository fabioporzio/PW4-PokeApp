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
 

}
