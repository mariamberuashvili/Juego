import { Component } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-home',
  standalone: true,
  templateUrl: './home.html',
  styleUrls: ['./home.css'],
})
export class Home {
  constructor(private router: Router) {}

  playVsAI() {
    const id = Math.random().toString(36).slice(2, 10);
    this.router.navigate(['/game', id], { queryParams: { mode: 'ai' } });
  }

  playOnline() {
    this.router.navigate(['/room']);
  }
}
