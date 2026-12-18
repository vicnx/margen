import { Component, input } from '@angular/core';
import { LucideChevronDown } from '@lucide/angular';

@Component({
  selector: 'app-settings-section',
  imports: [LucideChevronDown],
  templateUrl: './settings-section.html',
  styleUrl: './settings-section.css',
})
export class SettingsSection {
  readonly title = input.required<string>();
  readonly value = input<string>();
}
