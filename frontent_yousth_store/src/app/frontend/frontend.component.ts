import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { HeaderComponent } from './shared/header/header.component';

@Component({
  selector: 'app-frontend',
  standalone: true,
  imports: [RouterOutlet, HeaderComponent],
  templateUrl: './frontend.component.html'
})
export class FrontendComponent {}
