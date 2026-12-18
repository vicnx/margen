import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LucideDynamicIcon } from '@lucide/angular';

import { icons } from '../../core/models/icons';
import { EmptyState } from '../../shared/ui/empty-state/empty-state';

@Component({
  selector: 'app-dashboard-start',
  imports: [RouterLink, LucideDynamicIcon, EmptyState],
  templateUrl: './dashboard-start.html',
  styleUrl: './dashboard-start.css',
})
export class DashboardStart {
  protected readonly icons = icons;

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
