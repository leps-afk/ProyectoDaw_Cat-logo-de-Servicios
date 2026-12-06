import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import {EmpresaCrud} from './components/empresa/empresa-crud/empresa-crud';
import { RouterModule, RouterLink, RouterLinkActive } from '@angular/router';
@Component({
  selector: 'app-root',
  imports: [ RouterOutlet,EmpresaCrud, RouterModule, RouterLink, RouterLinkActive],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  protected readonly title = signal('EVENTIA');
}
