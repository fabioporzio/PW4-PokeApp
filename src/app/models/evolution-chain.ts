import { PokemonCard } from "./pokemonCard";
import { Type } from "./type";

export interface EvolutionChain {
    firstStage: EvolutionChainElement;
    secondStages: EvolutionChainElement[] | null;
    thirdStages: EvolutionChainElement[] | null;
}

export interface EvolutionChainElement {
    pokemonCard: PokemonCard;
    evolutionDetails: EvolutionDetails | null;
}

export interface EvolutionDetails {
    evolutionSpecs: string[];
    evolutionSprite: string | null;
}