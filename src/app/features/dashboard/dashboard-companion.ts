import { Component, computed, inject, input } from '@angular/core';
import { MASCOTS, MascotLimit, MascotMood, MascotReaction } from '../../core/models/mascot.model';
import { MascotService } from '../../core/services/mascot.service';
import { summarizeLimits } from '../../core/utils/mascot-mood';
import { MascotCharacter } from './mascot-character';

const titles: Record<MascotMood, string> = {
  sleeping: 'Todo por empezar',
  excited: '¡Vas con margen!',
  happy: 'Todo bajo control',
  attentive: 'Cerca del límite',
  worried: 'Un límite alcanzado',
  sad: 'Varios límites alcanzados',
};

@Component({
  selector: 'app-dashboard-companion',
  imports: [MascotCharacter],
  templateUrl: './dashboard-companion.html',
  styleUrl: './dashboard-companion.css',
})
export class DashboardCompanion {
  readonly items = input.required<readonly MascotLimit[]>();
  readonly reaction = input.required<MascotReaction | null>();
  protected readonly preferences = inject(MascotService);
  protected readonly name = computed(() => MASCOTS[this.preferences.mascot()].name);
  protected readonly summary = computed(() => summarizeLimits(this.items()));
  protected readonly title = computed(() => {
    const { total, mood } = this.summary();
    return total ? titles[mood] : 'Sin límites definidos';
  });
}
