import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-room',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './room.html',
  styleUrls: ['./room.css'],
})
export class Room {
  view: 'menu' | 'create' | 'join' = 'menu';
  roomCode = '';
  joinCode = '';
  copied = false;

  constructor(private router: Router) {}

  createRoom() {
    this.roomCode = Math.random().toString(36).slice(2, 8).toUpperCase();
    this.view = 'create';
  }

  enterRoom() {
    this.router.navigate(['/game', this.roomCode], { queryParams: { mode: 'online' } });
  }

  joinRoom() {
    const code = this.joinCode.trim().toUpperCase();
    if (code) {
      this.router.navigate(['/game', code], { queryParams: { mode: 'online' } });
    }
  }

  copyCode() {
    navigator.clipboard.writeText(this.roomCode);
    this.copied = true;
    setTimeout(() => (this.copied = false), 2000);
  }

  goBack() {
    if (this.view === 'menu') {
      this.router.navigate(['/']);
    } else {
      this.view = 'menu';
      this.joinCode = '';
    }
  }
}
