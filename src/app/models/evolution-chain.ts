import { PokemonCard } from "./pokemonCard";
import { Type } from "./type";

export interface EvolutionChain {
    firstStage: PokemonCard;
    secondStages: PokemonCard[] | null;
    thirdStages: PokemonCard[] | null;
}

export interface EvolutionChainElement {
    pokemonCard: PokemonCard;
}

export interface EvolutionDetails {
    evolutionSpecs: string[];
    evolutionSprite: string | null;
}