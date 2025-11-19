import { Routes } from '@angular/router';

import { Pokedex } from './pokedex/pokedex';
import { PokemonDetails } from './pokemon-details/pokemon-details';
import { Types } from './types/types';
import { TypeDetails } from './type-details/type-details';
import { Evolutions } from './evolutions/evolutions';
import { Moves } from './moves/moves';

export const routes: Routes = [
  {
    path: "",
    component: Pokedex,
    title: "Pokedex Home"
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
    path: "moves",
    component: Moves,
    title: "Pokemon moves"
  },
  {
    path: "types/:type",
    component: TypeDetails,
    title: "Type Details"
  },
  {
    path: "Evolutions",
    component: Evolutions,
    title: "Evolution Chain"
  },
  {
    path: "**",
    redirectTo: ""
  }
];
