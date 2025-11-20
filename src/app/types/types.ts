import { Component, OnInit, inject } from '@angular/core';
import { PokemonService } from '../services/pokemon-service';
import { Type } from '../models/type';
import { NavBar } from '../nav-bar/nav-bar';
import { FrameGlass } from "../frame-glass/frame-glass";
import { SearchBar } from "../search-bar/search-bar";

@Component({
  selector: 'app-types',
  standalone: true,
  imports: [NavBar, SearchBar],
  templateUrl: './types.html',
  styleUrl: './types.css',
})
export class Types implements OnInit {
  types: Type[] = [];

  private pokemonService = inject(PokemonService);

  async ngOnInit(): Promise<void> {
    try {
      // chiama la PokeAPI /type tramite il service
      this.types = await this.pokemonService.getTypes();
    } catch (error) {
      console.error('Errore nel caricamento dei tipi', error);
    }
  }

  /** Path dell’icona locale per ogni tipo */
  getTypeIcon(name: string): string {
    const map: Record<string, string> = {
      grass: 'materials/grass-type.svg',
      fire: 'materials/fire-type.svg',
      water: 'materials/water-type.svg',
      psychic: 'materials/psico-type.svg',
      // aggiungi altre icone quando vuoi
    };

    return map[name] ?? 'materials/default-type.svg';
  }
}