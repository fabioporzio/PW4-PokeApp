import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { forkJoin, map, of, switchMap, Observable } from 'rxjs';

export interface Distribution {
  labels: string[];
  counts: number[];
}

export interface DashboardStats {
  totalPokemon: number;
  totalTypes: number;
  pokemonPerType: Distribution;
  pokemonPerColor: Distribution;
  pokemonPerShape: Distribution;
}

@Injectable({ providedIn: 'root' })
export class PokemonDashboardService {
  private readonly baseUrl = 'https://pokeapi.co/api/v2';

  constructor(private http: HttpClient) {}

  getDashboardStats(): Observable<DashboardStats> {
    const totalPokemon$ = this.http
      .get<any>(`${this.baseUrl}/pokemon?limit=1`)
      .pipe(map((res) => res.count));

    const types$ = this.http.get<any>(`${this.baseUrl}/type`);
    const colors$ = this.http.get<any>(`${this.baseUrl}/pokemon-color`);
    const shapes$ = this.http.get<any>(`${this.baseUrl}/pokemon-shape`);

    return forkJoin({
      totalPokemon: totalPokemon$,
      types: types$,
      colors: colors$,
      shapes: shapes$,
    }).pipe(
      switchMap(({ totalPokemon, types, colors, shapes }) => {
        const typeDetail$ = forkJoin(
          types.results.map((t: any) => this.http.get<any>(t.url))
        );
        const colorDetail$ = forkJoin(
          colors.results.map((c: any) => this.http.get<any>(c.url))
        );
        const shapeDetail$ = forkJoin(
          shapes.results.map((s: any) => this.http.get<any>(s.url))
        );

        return forkJoin({
          totalPokemon: of(totalPokemon as number),
          totalTypes: of(types.count as number),
          typeDetail: typeDetail$,
          colorDetail: colorDetail$,
          shapeDetail: shapeDetail$,
        });
      }),
      map(({ totalPokemon, totalTypes, typeDetail, colorDetail, shapeDetail }) => {
        const typeArr = typeDetail as any[];
        const colorArr = colorDetail as any[];
        const shapeArr = shapeDetail as any[];

        return {
          totalPokemon,
          totalTypes,
          pokemonPerType: {
            labels: typeArr.map((t) => t.name),
            counts: typeArr.map((t) => t.pokemon.length),
          },
          pokemonPerColor: {
            labels: colorArr.map((c) => c.name),
            counts: colorArr.map((c) => c.pokemon_species.length),
          },
          pokemonPerShape: {
            labels: shapeArr.map((s) => s.name),
            counts: shapeArr.map((s) => s.pokemon_species.length),
          },
        } as DashboardStats;
      })
    );
  }
}
