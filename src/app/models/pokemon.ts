import { Ability } from "./ability";
import { Type } from "./type";

export interface Pokemon {
    id: number;
    name: string;
    description: string;
    color: string;
    shape: string;
    abilities: Ability[];
    types: Type[];
    cryUrl: string;
    height: number;
    weight: number;
    spriteUrl: string;
    shinySpriteUrl: string;
    hp: number;
    attack: number;
    defense: number;
    specialAttack: number;
    specialDefense: number;
    speed: number;
}