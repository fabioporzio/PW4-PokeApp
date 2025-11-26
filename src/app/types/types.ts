import { Component, OnInit, AfterViewInit, OnDestroy, inject, ViewChild, ElementRef, ChangeDetectionStrategy, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PokemonService } from '../services/pokemon-service';
import { Type } from '../models/type';
import { NavBar } from '../nav-bar/nav-bar';
import { SearchBar } from "../search-bar/search-bar";
import { Footer } from '../footer/footer';
import { HamburgerMenu } from '../hamburger-menu/hamburger-menu';

@Component({
  selector: 'app-types',
  standalone: true,
  imports: [NavBar, CommonModule, SearchBar, Footer,HamburgerMenu],
  templateUrl: './types.html',
  styleUrl: './types.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Types {
  private pokemonService = inject(PokemonService);

  types: Type[] = [];
  selectedType: Type | null = null;

  async ngOnInit() {
    try {
      this.types = await this.pokemonService.getTypes();
    } 
    catch (error) {
      console.error('Errore nel caricamento dei tipi', error);
    }
  }
  
}