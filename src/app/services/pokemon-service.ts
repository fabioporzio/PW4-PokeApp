import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { PokemonList } from '../models/PokemonListResponse';
import { Pokemon } from '../models/pokemon';
import { Ability } from '../models/ability';
import { Type } from '../models/type';
import { PokemonCard } from '../models/pokemonCard';
import { firstValueFrom } from 'rxjs';
import { EvolutionChainElement } from '../models/evolution-chain';
import { LevelMove } from '../models/move';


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

    async getEvolutionChain(name: string): Promise<EvolutionChainElement[]> {
        const url = "https://pokeapi.co/api/v2/pokemon-species/" + name;
        const response = await fetch(url);
        const data = await response.json();

        const evolutionUrl = data.evolution_chain.url;
        const evolutionReponse = await fetch(evolutionUrl);
        const evolutionData = await evolutionReponse.json();

        const evolutionChain: EvolutionChainElement[] = [];

        let stage = 1;
        const pokemonName = evolutionData.chain.species.name;
        const evolutionMethod = null;
        const evolutionMethodDetails = null;
        const evolutionElement: EvolutionChainElement = {
            pokemonName: pokemonName,
            evolutionMethod: evolutionMethod,
            evolutionMethodDetails: evolutionMethodDetails,
            stage: stage
        };
        evolutionChain.push(evolutionElement);

        stage += 1;
        if (evolutionData.chain.evolves_to.length > 0) {
            for (const evolution of evolutionData.chain.evolves_to) {
                
                const pokemonName = evolution.species.name;
                const evolutionMethod = evolution.evolution_details[0].trigger.name;

                let evolutionMethodDetails: any = null;
                switch (evolutionMethod) {
                    case "level-up":
                        evolutionMethodDetails = evolution.evolution_details[0].min_level;
                        break;
                    case "trade":
                        evolutionMethodDetails = evolution.evolution_details[0].held_item.name;
                        break;
                    case "use-item":
                        evolutionMethodDetails = evolution.evolution_details[0].item.name;
                        break;
                    default:
                        evolutionMethodDetails = "Special";
                }

                const evolutionElement: EvolutionChainElement = {
                    pokemonName: pokemonName,
                    evolutionMethod: evolutionMethod,
                    evolutionMethodDetails: evolutionMethodDetails,
                    stage: stage
                };
                evolutionChain.push(evolutionElement);

                stage += 1;
                if (evolutionData.chain.evolves_to[0].evolves_to.length > 0) {
                    for (const evolution of evolutionData.chain.evolves_to[0].evolves_to) {
                        
                        const pokemonName = evolution.species.name;
                        const evolutionMethod = evolution.evolution_details[0].trigger.name;

                        let evolutionMethodDetails: any = null;
                        switch (evolutionMethod) {
                            case "level-up":
                                evolutionMethodDetails = evolution.evolution_details[0].min_level;
                                break;
                            case "trade":
                                evolutionMethodDetails = evolution.evolution_details[0].held_item.name;
                                break;
                            case "use-item":
                                evolutionMethodDetails = evolution.evolution_details[0].item.name;
                                break;
                            default:
                                evolutionMethodDetails = "Special";
                        }

                        const evolutionElement: EvolutionChainElement = {
                            pokemonName: pokemonName,
                            evolutionMethod: evolutionMethod,
                            evolutionMethodDetails: evolutionMethodDetails,
                            stage: stage
                        };
                        evolutionChain.push(evolutionElement);
                    }
                }
            }
        }

        return evolutionChain;
    }

    async getPokemonMoves(name: string):  Promise<{ [key: string]: Array<string> }> {
        const response = await fetch(this.baseUrl + "/" + name);
        const data = await response.json();

        const eggMoves: Array<string> = [];
        const levelMoves: Array<LevelMove> = [];
        const machineMoves: Array<string> = [];

        for (const move of data.moves) {
            if (move.version_group_details[move.version_group_details.length - 1].version_group.name === "scarlet-violet") {
                if (move.version_group_details[move.version_group_details.length - 1].move_learn_method.name === "machine") {
                    machineMoves.push(move.move.name);
                }
                else if (move.version_group_details[move.version_group_details.length - 1].move_learn_method.name === "egg") {
                    eggMoves.push(move.move.name)
                }
                else {
                    const learnedAt = move.version_group_details[move.version_group_details.length - 1].level_learned_at;
                    const moveName = move.move.name;
                    levelMoves.push({
                        name: moveName,
                        learnedAt: learnedAt
                    })
                }
            }
            else {
                continue;
            }
        }

        const moves: { [key: string]: Array<any> } = {};
        moves["eggMoves"] = eggMoves;
        moves["machineMoves"] = machineMoves;
        moves["levelMoves"] = levelMoves;

        return moves;
    }

    async getPokemonAbilities(name: string): Promise<Ability[]> {
        const response = await fetch(this.baseUrl + "/" + name);
        const data = await response.json();

        const abilities: Ability[] = [];
        for (const ability of data.abilities) {
            abilities.push({
                name: ability.ability.name,
                isHidden: ability.is_hidden
            })
        }

        return abilities;
    }

  async searchPokemon(searchTerm: string): Promise<PokemonCard[]> {
    try {
      // Prova a cercare per nome o ID esatto
      const response = await fetch(this.baseUrl + "/" + searchTerm.toLowerCase());
      if (response.ok) {
        const data = await response.json();
        return [this.mapToPokemonCard(data)];
      }
    } catch (error) {
      console.log('Ricerca esatta fallita, cerco per match parziale');
    }
    
    // Se la ricerca esatta fallisce, cerca tutti i Pokemon e filtra
    try {
      const response = await fetch(this.baseUrl + "?limit=1025");
      const data = await response.json();
      
      const filteredResults = data.results.filter((p: any) => {
        const name = p.name.toLowerCase();
        const id = p.url.split('/').filter((s: string) => s).pop();
        return name.includes(searchTerm.toLowerCase()) || id?.includes(searchTerm);
      });

      // Limita a 20 risultati per performance
      const limitedResults = filteredResults.slice(0, 20);
      
      const pokemonCards: PokemonCard[] = [];
      for (const pokemon of limitedResults) {
        const res = await fetch(pokemon.url);
        const details = await res.json();
        pokemonCards.push(this.mapToPokemonCard(details));
      }

      return pokemonCards.sort((a, b) => a.id - b.id);
    } catch (error) {
      console.error('Errore durante la ricerca:', error);
      return [];
    }
  }


    async getPokemon(name: string): Promise<Pokemon> {
        const response = await fetch(this.baseUrl + "/" + name);
        const data = await response.json();

        const pokemon: Pokemon = this.mapToPokemon(data);

        return pokemon;
    }

    mapToPokemonCard(pokemon: any): PokemonCard {
        const types: Type[] = this.mapToType(pokemon.types);

        const mappedPokemonCard: PokemonCard = {
            id: pokemon.id,
            name: pokemon.name,
            types: types,
            spriteUrl: pokemon.sprites.other['home'].front_default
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
            spriteUrl: pokemon.sprites.other['home'].front_default,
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
    
    async getPokemonByType(typeName: string): Promise<PokemonCard[]> {
        try {
            const url = `https://pokeapi.co/api/v2/type/${typeName}`;
            const response = await fetch(url);
            const data = await response.json();
            
            const pokemonList = data.pokemon;
            const pokemonCards: PokemonCard[] = [];
            
            for (const entry of pokemonList) {
                const pokemonUrl = entry.pokemon.url;
                const pokemonId = parseInt(pokemonUrl.split('/').filter((s: string) => s).pop() || '0');
                
                if (pokemonId <= 1025) {
                    const res = await fetch(pokemonUrl);
                    const details = await res.json();
                    pokemonCards.push(this.mapToPokemonCard(details));
                }
            }
            
            return pokemonCards.sort((a, b) => a.id - b.id);
        } catch (error) {
            console.error('Errore durante il recupero dei Pokémon per tipo:', error);
            return [];
        }
    }

    async getPokemonByMultipleTypes(typeNames: string[]): Promise<PokemonCard[]> {
        try {
            if (typeNames.length === 0) return [];
            if (typeNames.length === 1) return this.getPokemonByType(typeNames[0]);
            
          
            const typeLists = await Promise.all(
                typeNames.map(typeName => this.getPokemonByType(typeName))
            );
            
            const firstList = typeLists[0];
            const intersection = firstList.filter(pokemon => {
                return typeLists.every(list => 
                    list.some(p => p.id === pokemon.id)
                );
            });
            
            return intersection.sort((a, b) => a.id - b.id);
        } catch (error) {
            console.error('Errore durante il recupero dei Pokémon per tipi multipli:', error);
            return [];
        }
    }
}
