import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: "",
    loadComponent: () => import('./home/home').then(m => m.Home),
    title: "Home"
  },
  {
    path: "pokedex",
    loadComponent: () => import('./pokedex/pokedex').then(m => m.Pokedex),
    title: "Pokedex"
  },
  {
    path: "pokemon/:name",
    loadComponent: () => import('./pokemon-details/pokemon-details').then(m => m.PokemonDetails),
    title: "Pokemon Details"
  },
  {
    path: "types",
    loadComponent: () => import('./types/types').then(m => m.Types),
    title: "Pokemon Types"
  },
  {
    path: "**",
    redirectTo: ""
  }
];
