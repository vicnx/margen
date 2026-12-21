import { Component, OnChanges, SimpleChanges, computed, input, signal } from '@angular/core';
import { MASCOTS, MascotId, MascotMood, MascotReaction } from '../../core/models/mascot.model';

@Component({
  selector: 'app-mascot-character',
  templateUrl: './mascot-character.html',
  styleUrl: './mascot-character.css',
})
export class MascotCharacter implements OnChanges {
  readonly mascot = input.required<MascotId>();
  readonly mood = input.required<MascotMood>();
  readonly animated = input.required<boolean>();
  readonly reaction = input.required<MascotReaction | null>();
  protected readonly name = computed(() => MASCOTS[this.mascot()].name);
  protected readonly greeting = signal(false);
  protected readonly action = signal<'bounce' | 'nod' | 'surprise' | null>(null);

  ngOnChanges(changes: SimpleChanges): void {
    if (!this.animated()) {
      this.action.set(null);
      return;
    }
    const moodChanged = changes['mood'] && !changes['mood'].firstChange;
    if (moodChanged && this.mood() === 'attentive') {
      this.action.set('surprise');
      return;
    }
    if (changes['reaction'] && !changes['reaction'].firstChange && this.reaction()) {
      this.action.set(this.reaction()?.kind === 'undone' ? 'bounce' : 'nod');
    }
  }

  protected greet(): void {
    this.greeting.update((value) => !value);
    if (this.animated()) this.action.set('bounce');
  }
}
