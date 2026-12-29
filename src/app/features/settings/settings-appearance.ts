import { Component, computed, inject } from '@angular/core';
import { LucideDynamicIcon } from '@lucide/angular';

import { icons as commonIcons } from '../../core/models/icons';
import { icons } from '../../core/models/settings-icons';
import { MASCOTS, isMascotId } from '../../core/models/mascot.model';
import { ACCENT_OPTIONS, THEME_OPTIONS } from '../../core/models/theme.model';
import { BackupService } from '../../core/services/backup.service';
import { MascotService } from '../../core/services/mascot.service';
import { ThemeService } from '../../core/services/theme.service';
import { Button } from '../../shared/ui/button/button';
import { Card } from '../../shared/ui/card/card';
import { LoadError } from '../../shared/ui/load-error/load-error';
import { MascotAvatar } from '../../shared/ui/mascot-avatar/mascot-avatar';
import { SettingsSwitch } from './settings-switch';
import { SettingsSection } from './settings-section';

@Component({
  selector: 'app-settings-appearance',
  imports: [
    SettingsSwitch,
    Button,
    Card,
    LoadError,
    MascotAvatar,
    SettingsSection,
    LucideDynamicIcon,
  ],
  templateUrl: './settings-appearance.html',
  styleUrl: './settings-appearance.css',
})
export class SettingsAppearance {
  protected readonly icons = icons;
  protected readonly checkIcon = commonIcons.check;

  protected readonly themeService = inject(ThemeService);
  protected readonly mascotService = inject(MascotService);
  protected readonly restoring = inject(BackupService).restoring;
  protected readonly busy = computed(() => this.restoring() || this.mascotService.saving());
  protected readonly themes = THEME_OPTIONS;
  protected readonly accents = ACCENT_OPTIONS;
  protected readonly themeLabel = computed(
    () => this.themes.find((option) => option.id === this.themeService.theme())?.label,
  );
  protected readonly accentLabel = computed(
    () => this.accents.find((option) => option.id === this.themeService.accent())?.label,
  );
  protected readonly mascotName = computed(() => MASCOTS[this.mascotService.mascot()].name);
  protected readonly mascots = Object.keys(MASCOTS)
    .filter(isMascotId)
    .map((id) => ({
      id,
      ...MASCOTS[id],
      accentLabel: this.accents.find(({ id: accent }) => accent === MASCOTS[id].accent)?.label,
    }));
}
