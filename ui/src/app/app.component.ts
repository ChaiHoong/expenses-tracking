import { Component, OnInit, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { ApiService } from './core/services/api.service';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent implements OnInit {
  title = 'expenses-tracking-app';
  private api = inject(ApiService);

  // Temporary check that the backend is reachable; see the browser console
  ngOnInit(): void {
    this.api.getWeatherForecast().subscribe({
      next: data => console.log('Backend connected:', data),
      error: err => console.error('Backend not reachable:', err)
    });
  }
}
