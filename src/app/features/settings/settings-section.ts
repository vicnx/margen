import { Component, input } from '@angular/core';
import { LucideDynamicIcon } from '@lucide/angular';

import { icons } from '../../core/models/icons';

@Component({
  selector: 'app-settings-section',
  imports: [LucideDynamicIcon],
  templateUrl: './settings-section.html',
  styleUrl: './settings-section.css',
})
export class SettingsSection {
  protected readonly icons = icons;

  readonly title = input.required<string>();
  readonly value = input<string>();
}
