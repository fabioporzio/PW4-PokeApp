import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Pokemon } from '../models/pokemon';
import { Ability } from '../models/ability';
import { Type } from '../models/type';
import { PokemonCard } from '../models/pokemonCard';
import { firstValueFrom, Observable } from 'rxjs';
import { EvolutionChain, EvolutionChainElement, EvolutionDetails } from '../models/evolution-chain';
import { Move } from '../models/move';
import { DamageRelations } from '../models/damage-relations';
import { JsonPipe } from '@angular/common';


@Injectable({
    providedIn: 'root',
})
export class PokemonService {
    private readonly http = inject(HttpClient);
    private readonly baseUrl = "https://pokeapi.co/api/v2/pokemon";
    private readonly typesUrl = 'https://pokeapi.co/api/v2/type?limit=100';
    private readonly abilitiesUrl = 'https://pokeapi.co/api/v2/ability?limit=1000';

    // Cache per le abilità
    private abilitiesCache: any[] | null = null;
    private typePokemonCache = new Map<string, string[]>();
    private pokemonAbilityCache = new Map<string, string[]>();
    private combinedTypeAbilityCache = new Map<string, string[]>();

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

    async getAllPokemonCards(): Promise<PokemonCard[]> {
        const url = this.baseUrl + "?limit=1025";
        const response = await fetch(url);
        const data = await response.json();
        
        const pokemonCards: PokemonCard[] = [];
        for (const pokemon of data.results) {
            const res = await fetch(pokemon.url);
            const details = await res.json();
            pokemonCards.push(this.mapToPokemonCard(details));
        }

        localStorage.setItem("pokemonList", JSON.stringify(pokemonCards))
        console.log(JSON.stringify(pokemonCards));
        return pokemonCards;
    }

    loadPokemonCardsFromJson(): Observable<PokemonCard[]> {
        return this.http.get<PokemonCard[]>("/materials/pokedex/pokemon-cards.json")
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

    async getTypesCount(): Promise<number> {
        const url = "https://pokeapi.co/api/v2/type?limit=1";
        const response = await fetch(url);
        const data = await response.json();

        return data.count - 3;
    }

    async getPokemonCount() : Promise<number> {
        const url = "https://pokeapi.co/api/v2/pokemon?limit=1";
        const response = await fetch(url);
        const data = await response.json();

        return data.count;
    }

    async getTypesStatistics(): Promise<{ [key: string]: number }> {
        const url = "https://pokeapi.co/api/v2/type/";
        const response = await fetch(url);
        const data = await response.json();

        const typesStats: { [key: string]: number } = {};
        for (const type of data.results) {

            if (type.name !== "stellar" && type.name !== "unknown" && type.name !== "shadow") {
                const res = await fetch(url + type.name);
                const typesData = await res.json();
                const numberOfPokemonByType = typesData.pokemon.length


                typesStats[type.name] = numberOfPokemonByType;
            }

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

    async getEvolutionChain(name: string): Promise<EvolutionChain> {
        const url = "https://pokeapi.co/api/v2/pokemon-species/" + name;
        const response = await fetch(url);
        const data = await response.json();

        const evolutionUrl = data.evolution_chain.url;
        const evolutionReponse = await fetch(evolutionUrl);
        const evolutionData = await evolutionReponse.json();

        const pokemonName = evolutionData.chain.species.name;
        const pokemonDetails = await fetch(this.baseUrl + "/" + pokemonName);
        const pokemonDetailsJson = await pokemonDetails.json();
        const pokemonCard: PokemonCard = this.mapToPokemonCard(pokemonDetailsJson);
        const evolutionElement: EvolutionChainElement = {
            pokemonCard: pokemonCard,
            evolutionDetails: null,
        };

        const evolutionChain: EvolutionChain = {
            firstStage: evolutionElement,
            secondStages: null,
            thirdStages: null
        }

        if (evolutionData.chain.evolves_to.length > 0) {
            const secondStages: EvolutionChainElement[] = [];
            for (const evolution of evolutionData.chain.evolves_to) {

                const pokemonName = evolution.species.name;
                if (evolution.evolution_details[evolution.evolution_details.length - 1]) {
                    const evolutionDetails = evolution.evolution_details[evolution.evolution_details.length - 1];

                    const evolutionMethodDetails: EvolutionDetails = this.getEvolutionDetails(evolutionDetails)

                    const response = await fetch(this.baseUrl + "/" + pokemonName);
                    const data = await response.json();

                    const pokemonCard: PokemonCard = this.mapToPokemonCard(data);

                    const evolutionElement: EvolutionChainElement = {
                        pokemonCard: pokemonCard,
                        evolutionDetails: evolutionMethodDetails,
                    };
                    secondStages.push(evolutionElement);
                }


                if (evolutionData.chain.evolves_to[0].evolves_to.length > 0) {
                    const thirdStages: EvolutionChainElement[] = [];
                    for (const evolution of evolutionData.chain.evolves_to[0].evolves_to) {

                        const pokemonName = evolution.species.name;
                        if (evolution.evolution_details[evolution.evolution_details.length - 1]) {
                            const evolutionDetails = evolution.evolution_details[evolution.evolution_details.length - 1];

                            let evolutionMethodDetails: EvolutionDetails = this.getEvolutionDetails(evolutionDetails)

                            const response = await fetch(this.baseUrl + "/" + pokemonName);
                            const data = await response.json();

                            const pokemonCard: PokemonCard = this.mapToPokemonCard(data);

                            const evolutionElement: EvolutionChainElement = {
                                pokemonCard: pokemonCard,
                                evolutionDetails: evolutionMethodDetails
                            };
                            thirdStages.push(evolutionElement);
                        }

                    }
                    evolutionChain.thirdStages = thirdStages;
                }
            }
            evolutionChain.secondStages = secondStages;
        }

        return evolutionChain;
    }

    getEvolutionDetails(evolutionDetails: any): EvolutionDetails {
        let conditions: string[] = [];
        let evolutionSprite = null;
        switch (evolutionDetails.trigger.name) {
            case "level-up":
                if (evolutionDetails.min_level) {
                    conditions.push("Level " + evolutionDetails.min_level);
                    evolutionSprite = "rare-candy";
                }

                if (evolutionDetails.min_happiness) {
                    conditions.push("Friendship");
                    evolutionSprite = "soothe-bell";
                }

                if (evolutionDetails.min_affection) {
                    conditions.push("Friendship");
                    evolutionSprite = "soothe-bell";
                }

                if (evolutionDetails.min_beauty) {
                    conditions.push("Beauty");
                    evolutionSprite = "prism-scale";
                }

                if (evolutionDetails.held_item) {
                    conditions.push("Level up holding " + evolutionDetails.held_item.name);
                    evolutionSprite = evolutionDetails.held_item.name;
                }

                if (evolutionDetails.time_of_day === 'day') {
                    conditions.push("(day)");
                }

                if (evolutionDetails.time_of_day === 'night') {
                    conditions.push(`(night)`);
                }

                if (evolutionDetails.needs_overworld_rain) {
                    conditions.push("(during rain)");
                }

                if (evolutionDetails.party_type) {
                    conditions.push("(" + evolutionDetails.party_type.name + " type Pokemon in party)");
                }

                if (evolutionDetails.party_species) {
                    conditions.push("(with" + evolutionDetails.party_species.name + " in party)");
                }

                if (evolutionDetails.known_move) {
                    conditions.push("(after " + evolutionDetails.known_move.name + " learned)");
                }

                if (evolutionDetails.known_move_type) {
                    conditions.push("(after " + evolutionDetails.known_move_type.name + " type move learned)");
                }

                if (evolutionDetails.relative_physical_stats === 1) {
                    conditions.push("(Attack > Defense)");
                }

                if (evolutionDetails.relative_physical_stats === 0) {
                    conditions.push("(Attack = Defense)");
                }

                if (evolutionDetails.relative_physical_stats === -1) {
                    conditions.push("(Attack < Defense)");
                }

                if (evolutionDetails.turn_upside_down) {
                    conditions.push("(holding console upside down)");
                }

                if (conditions.length === 0) {
                    conditions.push("Level Up");
                }
                break;
            case "trade":
                if (evolutionDetails.held_item) {
                    conditions.push("Trade holding " + evolutionDetails.held_item.name);
                    evolutionSprite = evolutionDetails.held_item.name;
                }
                else if (evolutionDetails.trade_species) {
                    conditions.push("Trade with " + evolutionDetails.trade_species.name);
                    evolutionSprite = "trade";
                }
                else {
                    conditions.push("Trade");
                    evolutionSprite = "trade";
                }
                break;
            case "use-item":
                conditions.push("Use " + evolutionDetails.item.name);
                evolutionSprite = evolutionDetails.item.name;
                break;
            default:
                conditions.push("Unknown");

        }

        const result: EvolutionDetails = {
            evolutionSpecs: conditions,
            evolutionSprite: evolutionSprite
        }

        return result
    }

    async getPokemonMoves(name: string): Promise<{ [key: string]: Move[] }> {
        const response = await fetch(this.baseUrl + "/" + name);
        const data = await response.json();

        const eggMoves: Move[] = [];
        const levelMoves: Move[] = [];
        const machineMoves: Move[] = [];

        for (const move of data.moves) {
            if (move.version_group_details[move.version_group_details.length - 1]) {

                if (move.version_group_details[move.version_group_details.length - 1].move_learn_method.name === "machine") {
                    const moveResponse = await fetch(move.move.url);
                    const moveData = await moveResponse.json();

                    const machineMove: Move = {
                        name: move.move.name,
                        learnedAt: null,
                        power: moveData.power,
                        accuracy: moveData.accuracy,
                        category: moveData.damage_class.name,
                        type: moveData.type.name

                    }
                    machineMoves.push(machineMove);
                }
                else if (move.version_group_details[move.version_group_details.length - 1].move_learn_method.name === "egg") {
                    const moveResponse = await fetch(move.move.url);
                    const moveData = await moveResponse.json();

                    const eggMove: Move = {
                        name: move.move.name,
                        learnedAt: null,
                        power: moveData.power,
                        accuracy: moveData.accuracy,
                        category: moveData.damage_class.name,
                        type: moveData.type.name

                    }
                    eggMoves.push(eggMove);
                }
                else {
                    const learnedAt = move.version_group_details[move.version_group_details.length - 1].level_learned_at;
                    const moveResponse = await fetch(move.move.url);
                    const moveData = await moveResponse.json();

                    const levelMove: Move = {
                        name: move.move.name,
                        learnedAt: learnedAt,
                        power: moveData.power,
                        accuracy: moveData.accuracy,
                        category: moveData.damage_class.name,
                        type: moveData.type.name

                    }

                    levelMoves.push(levelMove);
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

    async getPokemonDamageRelations(types: Type[]): Promise<DamageRelations> {
        const baseUrl = "https://pokeapi.co/api/v2";

        const mappedTypes: string[] = types.map((type: Type) => type.name);

        const multipliers: Record<string, number> = {};

        for (const type of mappedTypes) {
            const typeRes = await fetch(`${baseUrl}/type/${type}`);
            const typeData = await typeRes.json();
            const relations = typeData.damage_relations;

            relations.double_damage_from.forEach(({ name }: { name: string }) => {
                multipliers[name] = (multipliers[name] || 1) * 2;
            });
            relations.half_damage_from.forEach(({ name }: { name: string }) => {
                multipliers[name] = (multipliers[name] || 1) * 0.5;
            });
            relations.no_damage_from.forEach(({ name }: { name: string }) => {
                multipliers[name] = 0;
            });
        }

        const damageRelations: DamageRelations = {
            fourTimesDamageFrom: [],
            twoTimeDamageFrom: [],
            halfDamageFrom: [],
            oneFourthDamageFrom: [],
            noDamageFrom: []
        };

        for (const [type, multiplier] of Object.entries(multipliers)) {
            if (multiplier === 4) damageRelations.fourTimesDamageFrom?.push(type);
            else if (multiplier === 2) damageRelations.twoTimeDamageFrom?.push(type);
            else if (multiplier === 0.5) damageRelations.halfDamageFrom?.push(type);
            else if (multiplier === 0.25) damageRelations.oneFourthDamageFrom?.push(type);
            else if (multiplier === 0) damageRelations.noDamageFrom?.push(type);
        }

        for (const key of Object.keys(damageRelations) as (keyof DamageRelations)[]) {
            if (damageRelations[key]?.length === 0) {
                damageRelations[key] = null;
            }
        }

        return damageRelations;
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

    async getPokemon(name: string): Promise<Pokemon> {
        const pokemonDetails = await fetch(this.baseUrl + "/" + name);
        const pokemonDetailsData = await pokemonDetails.json();

        const pokemonSpecieUrl = "https://pokeapi.co/api/v2/pokemon-species/" + name;
        const pokemonSpecieDetails = await fetch(pokemonSpecieUrl);
        const pokemonSpecieData = await pokemonSpecieDetails.json();


        const pokemon: Pokemon = this.mapToPokemon(pokemonDetailsData, pokemonSpecieData);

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

    mapToPokemon(pokemondetails: any, pokemonSpecie: any): Pokemon {
        const abilities: Ability[] = this.mapToAbility(pokemondetails.abilities);
        const types: Type[] = this.mapToType(pokemondetails.types);

        let description: string = "";
        for (let i = pokemonSpecie.flavor_text_entries.length - 1; i >= 0; i--) {
            const entry = pokemonSpecie.flavor_text_entries[i];

            if (entry.language.name === "en") {
                description = entry.flavor_text;
                break;
            }
        }

        const mappedPokemon: Pokemon = {
            id: pokemondetails.id,
            name: pokemondetails.name,
            description: description,
            color: pokemonSpecie.color.name,
            shape: pokemonSpecie.shape.name,
            abilities: abilities,
            types: types,
            cryUrl: pokemondetails.cries.latest,
            height: pokemondetails.height / 10,
            weight: pokemondetails.weight / 10,
            spriteUrl: pokemondetails.sprites.other['home'].front_default,
            shinySpriteUrl: pokemondetails.sprites.other['home'].front_shiny,
            hp: pokemondetails.stats[0].base_stat,
            attack: pokemondetails.stats[1].base_stat,
            defense: pokemondetails.stats[2].base_stat,
            specialAttack: pokemondetails.stats[3].base_stat,
            specialDefense: pokemondetails.stats[4].base_stat,
            speed: pokemondetails.stats[5].base_stat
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

    async getAllAbilities(): Promise<{ name: string; url: string }[]> {
        if (this.abilitiesCache) {
            return this.abilitiesCache;
        }

        const response = await fetch(this.abilitiesUrl);
        const data = await response.json();

        const sortedAbilities = data.results.sort((a: any, b: any) =>
            a.name.localeCompare(b.name)
        );

        this.abilitiesCache = sortedAbilities;

        return sortedAbilities;
    }

    async getAbilitiesByTypes(types: string[]): Promise<{ name: string; url: string }[]> {
        if (types.length === 0) {
            return this.getAllAbilities();
        }

        const normalizedTypes = types.map((type) => type.toLowerCase()).sort();
        const cacheKey = normalizedTypes.join('|');

        if (this.combinedTypeAbilityCache.has(cacheKey)) {
            const cachedNames = this.combinedTypeAbilityCache.get(cacheKey)!;
            return this.filterAbilitiesByNames(cachedNames);
        }

        const pokemonNameSets = await Promise.all(
            normalizedTypes.map((type) => this.getPokemonNamesByType(type))
        );

        if (pokemonNameSets.length === 0 || pokemonNameSets[0].length === 0) {
            this.combinedTypeAbilityCache.set(cacheKey, []);
            return [];
        }

        const pokemonSets = pokemonNameSets.map((names) => new Set(names));
        let filteredPokemon = new Set(pokemonSets[0]);

        for (const set of pokemonSets.slice(1)) {
            filteredPokemon = new Set(
                Array.from(filteredPokemon).filter((name) => set.has(name))
            );
        }

        const abilityNames = new Set<string>();
        const pokemonNames = Array.from(filteredPokemon);
        const chunkSize = 10;

        for (let i = 0; i < pokemonNames.length; i += chunkSize) {
            const chunk = pokemonNames.slice(i, i + chunkSize);
            const abilitiesChunk = await Promise.all(
                chunk.map((pokemon) => this.getAbilitiesForPokemon(pokemon))
            );

            abilitiesChunk.forEach((abilities) => {
                abilities.forEach((ability) => abilityNames.add(ability));
            });
        }

        const abilityList = Array.from(abilityNames);
        this.combinedTypeAbilityCache.set(cacheKey, abilityList);

        return this.filterAbilitiesByNames(abilityList);
    }

    async getPokemonByAbility(abilityName: string): Promise<PokemonCard[]> {
        try {
            const abilityUrl = `https://pokeapi.co/api/v2/ability/${abilityName}`;
            const response = await fetch(abilityUrl);
            const abilityData = await response.json();

            const pokemonCards: PokemonCard[] = [];

            const pokemonList = abilityData.pokemon.slice(0, 200);

            for (const entry of pokemonList) {
                const pokemonResponse = await fetch(entry.pokemon.url);
                const pokemonData = await pokemonResponse.json();
                pokemonCards.push(this.mapToPokemonCard(pokemonData));
            }

            return pokemonCards;
        } catch (error) {
            console.error('Error fetching Pokémon by ability:', error);
            return [];
        }
    }

    private async filterAbilitiesByNames(names: string[]): Promise<{ name: string; url: string }[]> {
        if (names.length === 0) {
            return [];
        }

        const normalizedNames = new Set(names.map((name) => name.toLowerCase()));
        const allAbilities = await this.getAllAbilities();

        return allAbilities.filter((ability) => normalizedNames.has(ability.name.toLowerCase()));
    }

    private async getPokemonNamesByType(typeName: string): Promise<string[]> {
        const normalizedType = typeName.toLowerCase();

        if (this.typePokemonCache.has(normalizedType)) {
            return this.typePokemonCache.get(normalizedType)!;
        }

        try {
            const response = await fetch(`https://pokeapi.co/api/v2/type/${normalizedType}`);
            if (!response.ok) {
                return [];
            }

            const data = await response.json();
            const names: string[] = data.pokemon
                .map((entry: any) => entry.pokemon?.name)
                .filter((name: string | undefined): name is string => !!name);

            this.typePokemonCache.set(normalizedType, names);
            return names;
        } catch (error) {
            console.error('Error fetching Pokémon by type:', error);
            return [];
        }
    }

    private async getAbilitiesForPokemon(pokemonName: string): Promise<string[]> {
        const normalizedName = pokemonName.toLowerCase();

        if (this.pokemonAbilityCache.has(normalizedName)) {
            return this.pokemonAbilityCache.get(normalizedName)!;
        }

        try {
            const response = await fetch(`${this.baseUrl}/${normalizedName}`);
            if (!response.ok) {
                return [];
            }

            const data = await response.json();
            const abilities: string[] = (data.abilities ?? [])
                .map((entry: any) => entry.ability?.name?.toLowerCase())
                .filter((name: string | undefined): name is string => !!name);

            this.pokemonAbilityCache.set(normalizedName, abilities);
            return abilities;
        } catch (error) {
            console.error('Error fetching abilities for Pokémon:', error);
            return [];
        }
    }
}
