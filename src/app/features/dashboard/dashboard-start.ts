import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LucideChevronRight } from '@lucide/angular';

import { EmptyState } from '../../shared/ui/empty-state/empty-state';

@Component({
  selector: 'app-dashboard-start',
  imports: [RouterLink, LucideChevronRight, EmptyState],
  templateUrl: './dashboard-start.html',
  styleUrl: './dashboard-start.css',
})
export class DashboardStart {
  protected readonly firstCategories = [
    {
      type: 'monetary',
      icon: '🛒',
      label: 'Gastos en euros',
      example: 'Compra, transporte o alquiler',
    },
    {
      type: 'quantity',
      icon: '☕',
      label: 'Consumo en unidades',
      example: 'Cafés, agua o kilómetros',
    },
  ] as const;
}
