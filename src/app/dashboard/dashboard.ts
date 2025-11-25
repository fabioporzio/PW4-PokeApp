import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ChartModule } from 'primeng/chart';
import {
  PokemonDashboardService,
  DashboardStats,
} from '../services/pokemon-dashboard-service';
import { DivGlass } from '../div-glass/div-glass';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, ChartModule, DivGlass],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css',
})
export class Dashboard implements OnInit {
  loading = true;

  totalPokemon = 0;
  totalTypes = 0;

  typeChartData: any;
  colorChartData: any;
  shapeChartData: any;

  barOptions: any;

  constructor(private dashboardService: PokemonDashboardService) {}

  ngOnInit(): void {
    this.initChartOptions();

    this.dashboardService.getDashboardStats().subscribe({
      next: (stats: DashboardStats) => {
        this.totalPokemon = stats.totalPokemon;
        this.totalTypes = stats.totalTypes;

        // BAR: POKÉMON PER TIPO
        const typeColors = stats.pokemonPerType.labels.map((name) =>
          this.getTypeColor(name)
        );

        this.typeChartData = {
          labels: stats.pokemonPerType.labels,
          datasets: [
            {
              data: stats.pokemonPerType.counts,
              backgroundColor: typeColors,
              borderWidth: 0,
              borderRadius: 6,
            },
          ],
        };

        // BAR: POKÉMON PER COLORE
        const colorColors = stats.pokemonPerColor.labels.map((name) =>
          this.getPokemonColorColor(name)
        );

        this.colorChartData = {
          labels: stats.pokemonPerColor.labels,
          datasets: [
            {
              data: stats.pokemonPerColor.counts,
              backgroundColor: colorColors,
              borderWidth: 0,
              borderRadius: 6,
            },
          ],
        };

        // BAR: POKÉMON PER FORMA
        const shapeColors = stats.pokemonPerShape.labels.map((name) =>
          this.getShapeColor(name)
        );

        this.shapeChartData = {
          labels: stats.pokemonPerShape.labels,
          datasets: [
            {
              data: stats.pokemonPerShape.counts,
              backgroundColor: shapeColors,
              borderWidth: 0,
              borderRadius: 6,
            },
          ],
        };

        this.loading = false;
      },
      error: (err) => {
        console.error('Errore nel caricamento della dashboard', err);
        this.loading = false;
      },
    });
  }
  private initChartOptions(): void {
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
  private getTypeColor(typeName: string): string {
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
      shadow: '#4B5563',
      unknown: '#9CA3AF',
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