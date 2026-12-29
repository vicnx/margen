import { Component, inject } from '@angular/core';

import { version } from '../../../../package.json';
import { AppUpdateService } from '../../core/services/app-update.service';
import { Button } from '../../shared/ui/button/button';
import { Card } from '../../shared/ui/card/card';

declare const MARGEN_BUILD: string;

@Component({
  selector: 'app-settings-update',
  imports: [Button, Card],
  templateUrl: './settings-update.html',
  styleUrl: './settings-update.css',
})
export class SettingsUpdate {
  protected readonly updates = inject(AppUpdateService);
  protected readonly version =
    typeof MARGEN_BUILD === 'undefined' ? version : version + ' · ' + MARGEN_BUILD;

  protected readonly messages = {
    idle: '',
    checking: 'Buscando y preparando la actualización…',
    current: 'Ya tienes la última versión disponible.',
    offline: 'Conéctate a internet para buscar actualizaciones.',
    starting: 'La instalación está iniciándose. Inténtalo en unos instantes.',
    failed: 'No se pudo buscar una actualización. Inténtalo de nuevo.',
  };
}
