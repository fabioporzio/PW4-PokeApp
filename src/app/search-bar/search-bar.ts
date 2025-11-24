import { Component, EventEmitter, Input, Output, OnInit, OnDestroy, HostListener, SimpleChanges } from '@angular/core';
import { DivGlass } from "../div-glass/div-glass";
import { MultiSelectModule } from "primeng/multiselect";
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Type } from '../models/type';

@Component({
  selector: 'app-search-bar',
  imports: [CommonModule, DivGlass, MultiSelectModule, FormsModule],
  templateUrl: './search-bar.html',
  styleUrl: './search-bar.css',
})
export class SearchBar {
  @Input() search: string = '';
  @Output() searchChange = new EventEmitter<string>();

  @Input() allTypes: Type[] = [];
  @Output() typeFilterChange = new EventEmitter<string[]>();
  
  searchTerm: string = '';
  selectedTypes: string[] = [];
  isFilterOpen: boolean = false;

  // Chiude il pannello quando si clicca fuori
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
}
