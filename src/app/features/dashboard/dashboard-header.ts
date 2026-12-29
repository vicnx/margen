import { DatePipe } from '@angular/common';
import { Component, inject, input, model } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LucideDynamicIcon } from '@lucide/angular';

import { DateFormatService } from '../../core/services/date-format.service';
import { icons } from '../../core/models/icons';

@Component({
  selector: 'app-dashboard-header',
  imports: [DatePipe, RouterLink, LucideDynamicIcon],
  templateUrl: './dashboard-header.html',
  styleUrl: './dashboard-header.css',
})
export class DashboardHeader {
  protected readonly dates = inject(DateFormatService);
  protected readonly icons = icons;

  readonly day = input.required<string>();
  readonly total = input.required<number>();
  readonly alerts = input.required<number>();
  readonly disabled = input(false);
  readonly alertsOnly = model(false);
}
