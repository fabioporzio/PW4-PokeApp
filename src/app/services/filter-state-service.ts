import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

export interface FilterState {
  searchTerm: string;
  selectedTypes: string[];
  selectedAbilities: string[];
}

@Injectable({
  providedIn: 'root'
})
export class FilterStateService {
  private readonly STORAGE_KEY = 'pokedex_filter_state';
  private filterStateSubject: BehaviorSubject<FilterState>;
  public filterState$: Observable<FilterState>;

  constructor() {
    const initialState = this.loadPersistedState();
    this.filterStateSubject = new BehaviorSubject<FilterState>(initialState);
    this.filterState$ = this.filterStateSubject.asObservable();
  }

  private loadPersistedState(): FilterState {
    try {
      const stored = localStorage.getItem(this.STORAGE_KEY);
      if (stored) {
        return JSON.parse(stored) as FilterState;
      }
    } catch (error) {
      console.error('❌ [FilterStateService] Error loading persisted state:', error);
    }

    return {
      searchTerm: '',
      selectedTypes: [],
      selectedAbilities: []
    };
  }

  private persistState(state: FilterState): void {
    try {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(state));
    } catch (error) {
      console.error('❌ [FilterStateService] Error persisting state:', error);
    }
  }

  getFilterState(): FilterState {
    return this.filterStateSubject.value;
  }

  updateFilterState(newState: Partial<FilterState>): void {
    const currentState = this.filterStateSubject.value;
    const updatedState: FilterState = {
      ...currentState,
      ...newState
    };

    this.filterStateSubject.next(updatedState);
    this.persistState(updatedState);
  }

  updateSearchTerm(searchTerm: string): void {
    this.updateFilterState({ searchTerm });
  }

  updateSelectedTypes(selectedTypes: string[]): void {
    this.updateFilterState({ selectedTypes });
  }

  updateSelectedAbilities(selectedAbilities: string[]): void {
    this.updateFilterState({ selectedAbilities });
  }

  restoreStateFromParams(searchTerm: string, selectedTypes: string[], selectedAbilities: string[]): void {
    const restoredState: FilterState = {
      searchTerm,
      selectedTypes,
      selectedAbilities
    };

    this.filterStateSubject.next(restoredState);
    this.persistState(restoredState);
  }

  clearAllFilters(): void {
    const clearedState: FilterState = {
      searchTerm: '',
      selectedTypes: [],
      selectedAbilities: []
    };

    this.filterStateSubject.next(clearedState);
    this.persistState(clearedState);
  }

  hasActiveFilters(): boolean {
    const state = this.filterStateSubject.value;
    return state.searchTerm !== '' || 
           state.selectedTypes.length > 0 || 
           state.selectedAbilities.length > 0;
  }

  clearPersistedState(): void {
    localStorage.removeItem(this.STORAGE_KEY);
  }
}
