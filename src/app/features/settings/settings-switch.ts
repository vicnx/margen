import { Component, input, output } from '@angular/core';

@Component({
  selector: 'app-settings-switch',
  templateUrl: './settings-switch.html',
  styleUrl: './settings-switch.css',
})
export class SettingsSwitch {
  readonly label = input.required<string>();
  readonly checked = input.required<boolean>();
  readonly changed = output<boolean>();
}
