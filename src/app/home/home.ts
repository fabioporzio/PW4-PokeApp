import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NavBar } from "../nav-bar/nav-bar";
import { DivGlass } from "../div-glass/div-glass";
import { Dashboard } from "../dashboard/dashboard";
import { Footer } from '../footer/footer';
import { HamburgerMenu } from '../hamburger-menu/hamburger-menu';

@Component({
  selector: 'app-home',
  imports: [RouterLink, NavBar, DivGlass, Dashboard, Footer, HamburgerMenu],
  templateUrl: './home.html',
  styleUrl: './home.css',
})
export class Home {
}