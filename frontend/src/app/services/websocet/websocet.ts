import { Injectable, PLATFORM_ID, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Subject } from 'rxjs';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class WebsocketService {
  private socket?: WebSocket;
  private isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  messages$ = new Subject<any>();

  connect(roomId: string, mode: 'ai' | 'online' = 'online') {
    if (!this.isBrowser) return;

    // ⚠️ DEBUG IMPORTANTE
    console.log("ROOM ID:", roomId);

    // Limpiar socket anterior
    if (this.socket) {
      this.socket.close();
    }

    // 🚀 URL CORRECTA
    const url = `${environment.wsUrl}/${roomId}?mode=${mode}`;

    console.log("WS URL FINAL:", url);

    this.socket = new WebSocket(url);

    const timeout = setTimeout(() => {
      if (this.socket?.readyState !== WebSocket.OPEN) {
        this.messages$.next({ type: 'connection_error' });
      }
    }, 5000);

    this.socket.onopen = () => {
      clearTimeout(timeout);
      console.log("WS CONNECTED");
    };

    this.socket.onmessage = (e) => {
      clearTimeout(timeout);
      this.messages$.next(JSON.parse(e.data));
    };

    this.socket.onerror = () => {
      clearTimeout(timeout);
      console.log("WS ERROR");
      this.messages$.next({ type: 'connection_error' });
    };

    this.socket.onclose = (e) => {
      clearTimeout(timeout);
      console.log("WS CLOSED", e);
      if (!e.wasClean) {
        this.messages$.next({ type: 'connection_error' });
      }
    };
  }

  send(data: unknown) {
    if (this.socket?.readyState === WebSocket.OPEN) {
      this.socket.send(JSON.stringify(data));
    }
  }

  disconnect() {
    if (this.socket) {
      this.socket.close();
      this.socket = undefined;
    }
  }
}