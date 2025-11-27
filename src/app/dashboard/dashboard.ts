import { ChangeDetectionStrategy, ChangeDetectorRef, Component, inject, NgZone } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ChartModule } from 'primeng/chart';
import { DivGlass } from '../div-glass/div-glass';
import { PokemonService } from '../services/pokemon-service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, ChartModule, DivGlass],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class Dashboard {
  private readonly pokemonService = inject(PokemonService)
  private readonly ngZone = inject(NgZone)
  private readonly cdr = inject(ChangeDetectorRef);
  loading = true;

  totalPokemon: number = 0;
  totalTypes: number = 0;

  typesStatistics: { [key: string]: number } = {};
  typesChartData: any;

  colorsStatistics: { [key: string]: number } = {};
  colorsChartData: any

  shapesStatistics: { [key: string]: number } = {};
  shapesChartData: any;

  barOptions: any;

  async ngOnInit() {
    this.loading = true;
    this.initChartOptions();

    await this.ngZone.runOutsideAngular(async () => {
      const [totalPokemon, totalTypes, typesStats, colorsStats, shapesStats] = await Promise.all([
        this.pokemonService.getPokemonCount(),
        this.pokemonService.getTypesCount(),
        this.pokemonService.getTypesStatistics(),
        this.pokemonService.getColorsStatitics(),
        this.pokemonService.getShapesStatistics()
      ]);

      // rientriamo in Angular per aggiornare il template
      requestAnimationFrame(() => {
        this.totalPokemon = totalPokemon;
        this.totalTypes = totalTypes;
        this.typesChartData = this.buildChartData(typesStats, (x) => this.getTypeColor(x));
        this.colorsChartData = this.buildChartData(colorsStats, (x) => this.getPokemonColorColor(x));
        this.shapesChartData = this.buildChartData(shapesStats, (x) => this.getShapeColor(x));

        this.cdr.markForCheck();  // <-- forza il refresh anche con OnPush
      });
    });
    this.loading = false;
  }

  private buildChartData(stats: any, colorFn: (s: string) => string) {
    const labels = Object.keys(stats);
    return {
      labels,
      datasets: [
        {
          data: Object.values(stats),
          backgroundColor: labels.map(colorFn),
          borderWidth: 0,
          borderRadius: 3.5,
        },
      ],
    };
  }

  initChartOptions(): void {
    const axisTickColor = '#d2dcecff';
    const gridColor = 'rgba(169, 186, 202, 0.06)';
    const labelColor = '#E5E7EB';

    this.barOptions = {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          display: false,
          labels: {
            color: labelColor,
          },
        },
        tooltip: {
          callbacks: {
            label: (ctx: any) => {
              const label = ctx.dataset.label || '';
              const value = ctx.parsed.y ?? ctx.raw;
              return label ? `${label}: ${value}` : `${value}`;
            },
          },
        },
      },
      scales: {
        x: {
          ticks: { color: axisTickColor },
          grid: { display: false },
        },
        y: {
          ticks: { color: axisTickColor },
          grid: { color: gridColor },
        },
      },
      elements: {
        bar: {
          borderRadius: 8,
          borderSkipped: false,
        },
      },
    };
  }

  // Colore ufficiale per ogni tipo
  getTypeColor(typeName: string): string {
    const map: Record<string, string> = {
      normal: '#A8A77A',
      fire: '#EE8130',
      water: '#6390F0',
      electric: '#F7D02C',
      grass: '#7AC74C',
      ice: '#96D9D6',
      fighting: '#C22E28',
      poison: '#A33EA1',
      ground: '#E2BF65',
      flying: '#A98FF3',
      psychic: '#F95587',
      bug: '#A6B91A',
      rock: '#B6A136',
      ghost: '#735797',
      dragon: '#6F35FC',
      dark: '#705746',
      steel: '#B7B7CE',
      fairy: '#D685AD',
    };

    return map[typeName.toLowerCase()] || '#6B7280';
  }

  // Colori per le categorie
  private getPokemonColorColor(colorName: string): string {
    const map: Record<string, string> = {
      black: '#111827',
      blue: '#3B82F6',
      brown: '#92400E',
      gray: '#6B7280',
      green: '#22C55E',
      pink: '#EC4899',
      purple: '#8B5CF6',
      red: '#EF4444',
      white: '#F9FAFB',
      yellow: '#FACC15',
    };

    return map[colorName.toLowerCase()] || '#6B7280';
  }

  private getShapeColor(shapeName: string): string {
    const map: Record<string, string> = {
      ball: '#22C55E',
      squiggle: '#EC4899',
      fish: '#0EA5E9',
      arms: '#F97316',
      blob: '#A855F7',
      upright: '#FACC15',
      legs: '#3B82F6',
      quadruped: '#22C55E',
      wings: '#38BDF8',
      tentacles: '#EC4899',
      heads: '#6366F1',
      humanoid: '#A855F7',
      'bug-wings': '#A3E635',
      armor: '#6D28D9',
    };

    return map[shapeName.toLowerCase()] || '#9CA3AF';
  }
}