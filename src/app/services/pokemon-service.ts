import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { PokemonList } from '../models/PokemonListResponse';
import { Pokemon } from '../models/pokemon';
import { Ability } from '../models/ability';
import { Type } from '../models/type';
import { PokemonCard } from '../models/pokemonCard';
import { firstValueFrom } from 'rxjs';


@Injectable({
  providedIn: 'root',
})
export class PokemonService {
  private readonly baseUrl = "https://pokeapi.co/api/v2/pokemon";
  private readonly typesUrl = 'https://pokeapi.co/api/v2/type?limit=100';

  async getPokemonCards(offset: number, limit: number): Promise<PokemonCard[]> {
    const url = this.baseUrl + "?offset=" + offset + "&limit=" + limit;
    const response = await fetch(url);
    const data = await response.json();

    const pokemonCards: PokemonCard[] = [];
    for (const pokemon of data.results) {
      const res = await fetch(pokemon.url);
      const details = await res.json();
      pokemonCards.push(this.mapToPokemonCard(details));
    }

    return pokemonCards;
  }

  async getShapesStatistics(): Promise<{ [key: string]: number }> {
    const url = "https://pokeapi.co/api/v2/pokemon-shape/";
    const response = await fetch(url);
    const data = await response.json();

    const shapesStats: { [key: string]: number } = {};
    for (const shape of data.results) {
      
    const res = await fetch(url + shape.name);
    const shapesData = await res.json();
    const numberOfPokemonByShape = shapesData.pokemon_species.length


      shapesStats[shape.name] = numberOfPokemonByShape;
    }

    return shapesStats
  }

  async getTypesStatistics(): Promise<{ [key: string]: number }> {
    const url = "https://pokeapi.co/api/v2/type/";
    const response = await fetch(url);
    const data = await response.json();

    const typesStats: { [key: string]: number } = {};
    for (const type of data.results) {
      
    const res = await fetch(url + type.name);
    const typesData = await res.json();
    const numberOfPokemonByType = typesData.pokemon.length


      typesStats[type.name] = numberOfPokemonByType;
    }

    return typesStats
  }

  async getColorsStatitics(): Promise<{ [key: string]: number }> {
    const url = "https://pokeapi.co/api/v2/pokemon-color/";
    const response = await fetch(url);
    const data = await response.json();

    const colorsStats: { [key: string]: number } = {};
    for (const color of data.results) {
      
    const res = await fetch(url + color.name);
    const colorsData = await res.json();
    const numberOfPokemonByColor = colorsData.pokemon_species.length


      colorsStats[color.name] = numberOfPokemonByColor;
    }

    return colorsStats
  }


  async getPokemon(name: string): Promise<Pokemon> {
    const response = await fetch(this.baseUrl+ "/" + name);
    const data = await response.json();

    const pokemon: Pokemon = this.mapToPokemon(data);
    
    return pokemon;
  }

  mapToPokemonCard(pokemon: any): PokemonCard {
    const types: Type[] = this.mapToType(pokemon.types);

    const mappedPokemonCard : PokemonCard = {
      id: pokemon.id,
      name: pokemon.name,
      types: types,
      spriteUrl: pokemon.sprites.other['official-artwork'].front_default
    };

    return mappedPokemonCard;
  }

  mapToPokemon(pokemon: any): Pokemon {
    const abilities: Ability[] = this.mapToAbility(pokemon.abilities);
    const types: Type[] = this.mapToType(pokemon.types);

    const mappedPokemon: Pokemon = {
      id: pokemon.id,
      name: pokemon.name,
      abilities: abilities,
      types: types,
      cryUrl: pokemon.cries.latest,
      height: pokemon.height,
      weight: pokemon.weight,
      spriteUrl: pokemon.sprites.other['official-artwork'].front_default,
      hp: pokemon.stats[0].base_stat,
      attack: pokemon.stats[1].base_stat,
      defense: pokemon.stats[2].base_stat,
      specialAttack: pokemon.stats[3].base_stat,
      specialDefense: pokemon.stats[4].base_stat,
      speed: pokemon.stats[5].base_stat
    };

    return mappedPokemon;
  }
  
  mapToAbility(abilities: any): Ability[] {
    const mappedAbilities: Ability[] = [];

    abilities.forEach((ability: any) => {
      mappedAbilities.push({
        name: ability.ability.name,
        isHidden: ability.is_hidden
      })
    });

    return mappedAbilities;
  }

  private http = inject(HttpClient);

  async getTypes(): Promise<Type[]> {
    const response = await firstValueFrom(
      this.http.get<{ results: { name: string; url: string }[] }>(this.typesUrl)
    );

    return response.results.map((t) => ({
      name: t.name,
      iconUrl: t.url,
      label: t.name,
    }));
  }

  mapToType(types: any): Type[] {
    const mappedTypes: Type[] = [];

    types.forEach((type: any) => {
      mappedTypes.push({
        name: type.type.name,
        iconUrl: type.type.url,
        label: type.type.name
      })
    })

    return mappedTypes;
  }
}
