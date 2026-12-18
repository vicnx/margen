import { DatePipe } from '@angular/common';
import { Component, input, model } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LucideHandCoins } from '@lucide/angular';

@Component({
  selector: 'app-dashboard-header',
  imports: [DatePipe, RouterLink, LucideHandCoins],
  templateUrl: './dashboard-header.html',
  styleUrl: './dashboard-header.css',
})
export class DashboardHeader {
  readonly day = input.required<string>();
  readonly total = input.required<number>();
  readonly alerts = input.required<number>();
  readonly disabled = input(false);
  readonly alertsOnly = model(false);
}
