import { DatePipe } from '@angular/common';
import { Component, input, output } from '@angular/core';
import { LucideDynamicIcon } from '@lucide/angular';

import { icons } from '../../core/models/icons';
import { shiftCalendarDate } from '../../core/utils/period';
import { Button } from '../../shared/ui/button/button';

@Component({
  selector: 'app-month-selector',
  imports: [Button, DatePipe, LucideDynamicIcon],
  templateUrl: './month-selector.html',
  styleUrl: './month-selector.css',
})
export class MonthSelector {
  protected readonly icons = icons;
  readonly month = input.required<string>();
  readonly disabled = input(false);
  readonly monthChange = output<string>();

  protected move(direction: -1 | 1): void {
    this.monthChange.emit(shiftCalendarDate(this.month(), 'monthly', direction));
  }
}
