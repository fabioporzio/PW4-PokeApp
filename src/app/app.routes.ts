import { Routes } from '@angular/router';
import { Home } from './home/home';
import { Pokedex } from './pokedex/pokedex';
import { PokemonDetails } from './pokemon-details/pokemon-details';

export const routes: Routes = [
    {
        path: "",
        component: Home,
        title: "Home page"
    },
    {
        path: "pokedex",
        component: Pokedex,
        title: "Pokedex"
    },
    {
        path: "pokemon/:name",
        component: PokemonDetails,
        title: "Pokemon's details"
    }
];
