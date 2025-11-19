import { Component, OnInit, OnDestroy } from '@angular/core';
import { interval, Subscription } from 'rxjs';
import { Router } from '@angular/router';
import { ChangeDetectorRef } from '@angular/core';

@Component({
  selector: 'app-session-expired',
  templateUrl: './session-expired.component.html',
  styleUrls: ['./session-expired.component.css'],
})
export class SessionExpiredComponent implements OnInit, OnDestroy {
  timeLeft: number = 0;
  private timerSubscription: Subscription | null = null;
  showTimeLeft: boolean = false;  // Variable para mostrar u ocultar el tiempo restante

  constructor(private router: Router, private cdr: ChangeDetectorRef) {}

  ngOnInit(): void {
    this.updateTimeLeft();
    this.timerSubscription = interval(1000).subscribe(() => {
      this.updateTimeLeft();
      this.cdr.detectChanges();  // Forza la detección de cambios
    });
  }

  private updateTimeLeft(): void {
    const expirationTime = localStorage.getItem('tokenExpiration');
    if (expirationTime) {
      const timeLeft = Math.floor((+expirationTime - Date.now()) / 1000);
      this.timeLeft = timeLeft > 0 ? timeLeft : 0;
    }
  }

  ngOnDestroy(): void {
    this.timerSubscription?.unsubscribe();
  }

  // Función para alternar la visibilidad del tiempo restante
  toggleTimeLeft(): void {
    this.showTimeLeft = !this.showTimeLeft;  // Cambia el valor de showTimeLeft
  }
}
