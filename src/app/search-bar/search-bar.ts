import {
  Component,
  EventEmitter,
  Input,
  Output,
  OnInit,
  OnDestroy,
  OnChanges,
  HostListener,
  SimpleChanges,
  inject
} from '@angular/core';
import { DivGlass } from "../div-glass/div-glass";
import { MultiSelectModule } from "primeng/multiselect";
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Type } from '../models/type';
import { PokemonService } from '../services/pokemon-service';
import { FilterStateService, FilterState } from '../services/filter-state-service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-search-bar',
  imports: [CommonModule, DivGlass, MultiSelectModule, FormsModule],
  templateUrl: './search-bar.html',
  styleUrl: './search-bar.css',
})
export class SearchBar implements OnInit, OnDestroy, OnChanges {
  private readonly pokemonService = inject(PokemonService);
  private readonly filterStateService = inject(FilterStateService);
  private filterStateSubscription?: Subscription;

  @Input() search: string = '';
  @Input() disableFilters: boolean = false;
  @Input() placeholder: string = 'Search Pokemon by name or number...';
  @Output() searchChange = new EventEmitter<string>();
  @Input() allTypes: Type[] = [];
  @Output() typeFilterChange = new EventEmitter<string[]>();
  @Output() abilityFilterChange = new EventEmitter<string[]>();
  @Output() clearFiltersClick = new EventEmitter<void>();

  searchTerm: string = '';
  selectedTypes: string[] = [];
  selectedAbilities: string[] = [];
  isFilterOpen: boolean = false;
  maxAbilities: number = 6;
  isLoadingAbilities: boolean = false;

  activeFilterMode: 'types' | 'abilities' = 'types';
  allAbilities: { name: string; url: string }[] = [];
  groupedAbilities: { letter: string; abilities: { name: string; url: string }[] }[] = [];
  private lastScrollPosition: number = 0;
  private abilityRefreshToken: number = 0;

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent) {
    if (this.isFilterOpen) {
      this.isFilterOpen = false;
    }
  }

  ngOnInit() {
    if (!this.disableFilters) {
      this.filterStateSubscription = this.filterStateService.filterState$.subscribe(
        (filterState: FilterState) => {
          const previousTypesKey = this.selectedTypes.join(',');
          this.searchTerm = filterState.searchTerm;
          this.selectedTypes = [...filterState.selectedTypes];
          this.selectedAbilities = [...filterState.selectedAbilities];

          const typesChanged = previousTypesKey !== this.selectedTypes.join(',');
          if (typesChanged && this.isFilterOpen && this.activeFilterMode === 'abilities') {
            void this.loadAbilities();
          }
        }
      );
    } else {
      this.searchTerm = this.search || '';
      this.selectedTypes = [];
      this.selectedAbilities = [];
    }
  }

  ngOnDestroy(): void {
    this.filterStateSubscription?.unsubscribe();
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes["search"]) {
      this.searchTerm = this.search || "";
    }
  }

  onSearchChange() {
    if (!this.disableFilters) {
      this.filterStateService.updateSearchTerm(this.searchTerm);
    }
    this.searchChange.emit(this.searchTerm);
  }

  hasActiveFilters(): boolean {
    if (this.disableFilters) return false;

    return this.filterStateService.hasActiveFilters();
  }

  clearAllFilters() {
    this.searchTerm = '';
    this.selectedTypes = [];
    this.selectedAbilities = [];

    if (!this.disableFilters) {
      this.filterStateService.clearAllFilters();
      this.clearFiltersClick.emit();
    } else {
      this.searchChange.emit('');
    }

    if (this.isFilterOpen && this.activeFilterMode === 'abilities') {
      void this.loadAbilities();
    }
  }

  removeTypeFilter(typeName: string) {
    if (this.disableFilters) return;

    const index = this.selectedTypes.indexOf(typeName);
    if (index > -1) {
      this.selectedTypes.splice(index, 1);
      this.filterStateService.updateSelectedTypes(this.selectedTypes);
      this.typeFilterChange.emit(this.selectedTypes);

      if (this.isFilterOpen && this.activeFilterMode === 'abilities') {
        void this.loadAbilities();
      }
    }
  }

  toggleTypeSelection(typeName: string) {
    if (this.disableFilters) return;

    const index = this.selectedTypes.indexOf(typeName);

    if (index > -1) {
      this.selectedTypes.splice(index, 1);
    } else {
      if (this.selectedTypes.length < 2) {
        this.selectedTypes.push(typeName);
      } else {
        this.selectedTypes[0] = this.selectedTypes[1];
        this.selectedTypes[1] = typeName;
      }
    }

    this.filterStateService.updateSelectedTypes(this.selectedTypes);
    this.typeFilterChange.emit(this.selectedTypes);

    if (this.isFilterOpen && this.activeFilterMode === 'abilities') {
      void this.loadAbilities();
    }
  }

  clearTypeFilter() {
    if (this.disableFilters) return;

    this.selectedTypes = [];
    this.filterStateService.updateSelectedTypes(this.selectedTypes);
    this.typeFilterChange.emit(this.selectedTypes);

    if (this.isFilterOpen && this.activeFilterMode === 'abilities') {
      void this.loadAbilities();
    }
  }

  isTypeSelected(typeName: string): boolean {
    return this.selectedTypes.includes(typeName);
  }

  removeAbilityFilter(abilityName: string) {
    if (this.disableFilters) return;

    const index = this.selectedAbilities.indexOf(abilityName);
    if (index > -1) {
      this.selectedAbilities.splice(index, 1);
      this.filterStateService.updateSelectedAbilities(this.selectedAbilities);
      this.abilityFilterChange.emit(this.selectedAbilities);
    }
  }

  async loadAbilities() {
    if (this.disableFilters) return;

    const token = ++this.abilityRefreshToken;
    this.isLoadingAbilities = true;

    try {
      const normalizedTypes = this.selectedTypes.map((type) => type.toLowerCase());
      const abilities = normalizedTypes.length > 0
        ? await this.pokemonService.getAbilitiesByTypes(normalizedTypes)
        : await this.pokemonService.getAllAbilities();

      if (token !== this.abilityRefreshToken) {
        return;
      }

      this.allAbilities = abilities;
      this.groupAbilitiesByLetter();

      const available = new Set(this.allAbilities.map((ability) => ability.name.toLowerCase()));
      const filteredSelected = this.selectedAbilities.filter((ability) =>
        available.has(ability.toLowerCase())
      );

      if (filteredSelected.length !== this.selectedAbilities.length) {
        this.selectedAbilities = filteredSelected;
        this.filterStateService.updateSelectedAbilities([...filteredSelected]);
        this.abilityFilterChange.emit([...filteredSelected]);
      }
    } catch (error) {
      console.error('Error loading abilities:', error);
    } finally {
      if (token === this.abilityRefreshToken) {
        this.isLoadingAbilities = false;
      }
    }
  }

  groupAbilitiesByLetter() {
    const grouped: { [key: string]: { name: string; url: string }[] } = {};

    this.allAbilities.forEach(ability => {
      const firstLetter = ability.name.charAt(0).toUpperCase();
      if (!grouped[firstLetter]) {
        grouped[firstLetter] = [];
      }
      grouped[firstLetter].push(ability);
    });

    this.groupedAbilities = Object.keys(grouped)
      .sort()
      .map(letter => ({
        letter,
        abilities: grouped[letter]
      }));
  }

  switchFilterMode(mode: 'types' | 'abilities') {
    if (this.disableFilters) return;
    this.activeFilterMode = mode;

    if (this.activeFilterMode === 'abilities') {
      void this.loadAbilities();
    }
  }

  selectAbility(abilityName: string) {
    if (this.disableFilters) return;

    const index = this.selectedAbilities.indexOf(abilityName);

    if (index > -1) {
      this.selectedAbilities.splice(index, 1);
    } else {
      if (this.selectedAbilities.length >= this.maxAbilities) {
        this.selectedAbilities.shift();
      }
      this.selectedAbilities.push(abilityName);
    }

    this.filterStateService.updateSelectedAbilities(this.selectedAbilities);
    this.abilityFilterChange.emit(this.selectedAbilities);
  }

  isAbilitySelected(abilityName: string): boolean {
    return this.selectedAbilities.includes(abilityName);
  }

  clearAbilityFilter() {
    if (this.disableFilters) return;

    this.selectedAbilities = [];
    this.filterStateService.updateSelectedAbilities([]);
    this.abilityFilterChange.emit([]);
  }

  scrollToLetter(letter: string) {
    const element = document.getElementById('letter-' + letter);
    const container = element?.closest('.abilities-list-container');
    if (element && container) {
      container.scrollTo({
        top: element.offsetTop - 10,
        behavior: 'smooth'
      });
    }
  }

  private saveScrollPosition() {
    const container = document.querySelector('.abilities-list-container');
    if (container) {
      this.lastScrollPosition = (container as HTMLElement).scrollTop;
    }
  }

  private restoreScrollPosition() {
    const container = document.querySelector('.abilities-list-container');
    if (container) {
      (container as HTMLElement).scrollTop = this.lastScrollPosition;
    }
  }

  private scrollToSelectedAbility() {
    if (this.selectedAbilities.length === 0) return;

    const firstSelected = this.selectedAbilities[0];
    const firstLetter = firstSelected.charAt(0).toUpperCase();
    const abilityElement = document.querySelector(
      `[data-ability-name="${firstSelected}"]`
    );

    if (abilityElement) {
      const container = abilityElement.closest('.abilities-list-container');
      if (container) {
        const abilityTop = (abilityElement as HTMLElement).offsetTop;
        (container as HTMLElement).scrollTo({
          top: abilityTop - 100,
          behavior: 'smooth'
        });
      }
    } else {
      this.scrollToLetter(firstLetter);
    }
  }

  toggleFilterPanel() {
    if (this.disableFilters) return;

    this.isFilterOpen = !this.isFilterOpen;

    if (this.isFilterOpen && this.activeFilterMode === 'abilities') {
      void this.loadAbilities();
      setTimeout(() => {
        if (this.selectedAbilities.length > 0) {
          this.scrollToSelectedAbility();
        } else {
          this.restoreScrollPosition();
        }
      }, 100);
    } else if (!this.isFilterOpen && this.activeFilterMode === 'abilities') {
      this.saveScrollPosition();
    }
  }

  toggleTypeFilterPanel() {
    if (this.disableFilters) return;
    this.isFilterOpen = !this.isFilterOpen;
  }

  capitalizeFirstLetter(name: string): string {
    if (!name) return '';
    return name.charAt(0).toUpperCase() + name.slice(1);
  }
}
