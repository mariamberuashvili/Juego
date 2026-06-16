import { Component, OnDestroy, ChangeDetectorRef, afterNextRender } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { WebsocketService } from '../../services/websocet/websocet';

type GameState = 'connecting' | 'waiting' | 'playing' | 'won' | 'draw' | 'opponent_left' | 'error';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [],
  templateUrl: './dashboard.html',
  styleUrls: ['./dashboard.css'],
})
export class Dashboard implements OnDestroy {
  readonly SIZE = 6;

  board: number[][] = Array.from({ length: 6 }, () => Array(6).fill(0));
  winMask: boolean[][] = Array.from({ length: 6 }, () => Array(6).fill(false));

  state: GameState = 'connecting';
  playerNum = 0;
  currentTurn = 1;
  winner = 0;
  roomId = '';
  mode: 'ai' | 'online' = 'online';
  lastMove: [number, number] | null = null;

  private sub?: Subscription;

  constructor(
    private ws: WebsocketService,
    private route: ActivatedRoute,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {
    // afterNextRender = garantizado solo en el browser, nunca en SSR
    afterNextRender(() => this.init());
  }

  private init() {
    this.roomId = this.route.snapshot.paramMap.get('roomId') ?? '';
    this.mode = (this.route.snapshot.queryParamMap.get('mode') as 'ai' | 'online') ?? 'online';

    // Suscribir ANTES de conectar para no perder ningún mensaje
    this.sub = this.ws.messages$.subscribe((msg) => {
      this.handleMessage(msg);
      this.cdr.detectChanges();
    });

    this.ws.connect(this.roomId, this.mode);
  }

  private handleMessage(msg: any) {
    switch (msg.type) {
      case 'joined':
        this.playerNum = msg.player;
        this.board = msg.board;
        this.state = this.mode === 'ai' ? 'connecting' : 'waiting';
        break;

      case 'start':
        this.board = msg.board;
        this.currentTurn = msg.turn ?? 1;
        this.state = 'playing';
        break;

      // compatibilidad con backend viejo
      case 'init':
        this.playerNum = msg.player ?? 1;
        this.board = msg.board;
        this.currentTurn = msg.turn ?? 1;
        this.state = 'playing';
        break;

      case 'update':
        this.detectLastMove(msg.board);
        this.board = msg.board;
        this.currentTurn = msg.turn;
        if (msg.winner != null) {
          this.winner = msg.winner;
          this.state = 'won';
        }
        break;

      case 'winner':
        this.detectLastMove(msg.board);
        this.board = msg.board;
        this.winner = msg.winner;
        this.applyWinMask(msg.cells ?? []);
        this.state = 'won';
        break;

      case 'draw':
        this.board = msg.board;
        this.state = 'draw';
        break;

      case 'opponent_left':
        this.state = 'opponent_left';
        break;

      case 'connection_error':
        // ignorar si ya hay un estado final de partida
        if (this.state !== 'won' && this.state !== 'draw' && this.state !== 'opponent_left') {
          this.state = 'error';
        }
        break;
    }
  }

  ngOnDestroy() {
    this.sub?.unsubscribe();
    this.ws.disconnect();
  }

  play(row: number, col: number) {
    if (this.state !== 'playing') return;
    if (this.currentTurn !== this.playerNum) return;
    if (this.board[row][col] !== 0) return;
    this.ws.send({ type: 'move', row, col, x: row, y: col, player: this.playerNum });
  }

  isMyTurn(): boolean {
    return this.state === 'playing' && this.currentTurn === this.playerNum;
  }

  canPlay(row: number, col: number): boolean {
    return this.isMyTurn() && this.board[row][col] === 0;
  }

  goHome() {
    this.router.navigate(['/']);
  }

  private detectLastMove(newBoard: number[][]) {
    for (let r = 0; r < this.SIZE; r++) {
      for (let c = 0; c < this.SIZE; c++) {
        if (newBoard[r][c] !== this.board[r][c]) {
          this.lastMove = [r, c];
          return;
        }
      }
    }
  }

  private applyWinMask(cells: [number, number][]) {
    this.winMask = Array.from({ length: this.SIZE }, () => Array(this.SIZE).fill(false));
    for (const [r, c] of cells) {
      this.winMask[r][c] = true;
    }
  }
}
