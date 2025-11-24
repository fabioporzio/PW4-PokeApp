import { Type } from "./type";

export interface PokemonCard {
    id: number;
    name: string;
    types: Type[];
    spriteUrl: string;
}