import { Component } from '@angular/core';
import { DivGlass } from "../div-glass/div-glass";
import { MultiSelectModule } from "primeng/multiselect";

@Component({
  selector: 'app-search-bar',
  imports: [DivGlass, MultiSelectModule],
  templateUrl: './search-bar.html',
  styleUrl: './search-bar.css',
})
export class SearchBar {

}
