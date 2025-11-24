import { Component, EventEmitter, Input, Output, OnInit, OnDestroy, HostListener, SimpleChanges, inject } from '@angular/core';
import { DivGlass } from "../div-glass/div-glass";
import { MultiSelectModule } from "primeng/multiselect";
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Type } from '../models/type';
import { PokemonService } from '../services/pokemon-service';

@Component({
  selector: 'app-search-bar',
  imports: [CommonModule, DivGlass, MultiSelectModule, FormsModule],
  templateUrl: './search-bar.html',
  styleUrl: './search-bar.css',
})
export class SearchBar {
  private readonly pokemonService = inject(PokemonService);

  @Input() search: string = '';
  @Output() searchChange = new EventEmitter<string>();

  @Input() allTypes: Type[] = [];
  @Output() typeFilterChange = new EventEmitter<string[]>();
  @Output() abilityFilterChange = new EventEmitter<string>();
  
  searchTerm: string = '';
  selectedTypes: string[] = [];
  selectedAbility: string = '';
  isFilterOpen: boolean = false;

  activeFilterMode: 'types' | 'abilities' = 'types';
  allAbilities: { name: string; url: string }[] = [];
  groupedAbilities: { letter: string; abilities: { name: string; url: string }[] }[] = [];
  private lastScrollPosition: number = 0;

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent) {
    if (this.isFilterOpen) {
      this.isFilterOpen = false;
    }
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes["search"]) {
      this.searchTerm = this.search || "";
    }
  }

  onSearchChange() {
    this.searchChange.emit(this.searchTerm);
  }

  toggleFilterPanel() {
    this.isFilterOpen = !this.isFilterOpen;
    
    if (this.isFilterOpen && this.allAbilities.length === 0) {
      this.loadAbilities();
    }
    
    if (this.isFilterOpen && this.activeFilterMode === 'abilities') {
      setTimeout(() => {
        if (this.selectedAbility) {
          this.scrollToSelectedAbility();
        } else {
          this.restoreScrollPosition();
        }
      }, 100);
    } else if (!this.isFilterOpen && this.activeFilterMode === 'abilities') {
      this.saveScrollPosition();
    }
  }

  async loadAbilities() {
    this.allAbilities = await this.pokemonService.getAllAbilities();
    this.groupAbilitiesByLetter();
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
    this.activeFilterMode = mode;
  }

  isTypeSelected(typeName: string): boolean {
    return this.selectedTypes.includes(typeName);
  }

  toggleTypeSelection(typeName: string) {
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

    this.typeFilterChange.emit(this.selectedTypes);
  }

  clearTypeFilter() {
    this.selectedTypes = [];
    this.typeFilterChange.emit(this.selectedTypes);
  }

  capitalizeFirstLetter(name: string): string {
    if (!name) return '';
    return name.charAt(0).toUpperCase() + name.slice(1);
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

  selectAbility(abilityName: string) {
    this.selectedAbility = abilityName;
    this.abilityFilterChange.emit(abilityName);
  }

  isAbilitySelected(abilityName: string): boolean {
    return this.selectedAbility === abilityName;
  }

  clearAbilityFilter() {
    this.selectedAbility = '';
    this.abilityFilterChange.emit('');
  }

  private saveScrollPosition() {
    const container = document.querySelector('.abilities-list-container');
    if (container) {
      this.lastScrollPosition = container.scrollTop;
    }
  }

  private restoreScrollPosition() {
    const container = document.querySelector('.abilities-list-container');
    if (container) {
      container.scrollTop = this.lastScrollPosition;
    }
  }

  private scrollToSelectedAbility() {
    if (!this.selectedAbility) return;
    
    const firstLetter = this.selectedAbility.charAt(0).toUpperCase();
    const abilityElement = document.querySelector(`[data-ability-name="${this.selectedAbility}"]`);
    
    if (abilityElement) {
      const container = abilityElement.closest('.abilities-list-container');
      if (container) {
        const abilityTop = (abilityElement as HTMLElement).offsetTop;
        container.scrollTo({
          top: abilityTop - 100,
          behavior: 'smooth'
        });
      }
    } else {
      this.scrollToLetter(firstLetter);
    }
  }
}
