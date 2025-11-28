import { Routes } from '@angular/router';

import { Pokedex } from './pokedex/pokedex';
import { PokemonDetails } from './pokemon-details/pokemon-details';
import { Types } from './types/types';
import { Home } from './home/home';

export const routes: Routes = [
  {
    path: "",
    component: Home,
    title: "Home"
  },
  {
    path: "pokedex",
    component: Pokedex,
    title: "Pokedex"
  },
  {
    path: "pokemon/:name",
    component: PokemonDetails,
    title: "Pokemon Details"
  },
  {
    path: "types",
    component: Types,
    title: "Pokemon Types"
  },
  {
    path: "**",
    redirectTo: ""
  }
];
