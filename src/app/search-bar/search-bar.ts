import { Component, EventEmitter, Output } from '@angular/core';
import { DivGlass } from "../div-glass/div-glass";
import { MultiSelectModule } from "primeng/multiselect";
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-search-bar',
  imports: [DivGlass, MultiSelectModule, FormsModule],
  templateUrl: './search-bar.html',
  styleUrl: './search-bar.css',
})
export class SearchBar {
  @Output() searchChange = new EventEmitter<string>();
  searchTerm: string = '';

  onSearchChange() {
    this.searchChange.emit(this.searchTerm);
  }
}
