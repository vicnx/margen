import { Component, computed, input, output, signal } from '@angular/core';
import { ReceivableGroup } from '../../core/models/receivable.model';
import { formatReceivableAmount, personKey } from '../../core/utils/receivable-groups';
import { Button } from '../../shared/ui/button/button';

@Component({
  selector: 'app-person-suggestions',
  imports: [Button],
  templateUrl: './person-suggestions.html',
  styleUrl: './person-suggestions.css',
})
export class PersonSuggestions {
  readonly people = input.required<readonly ReceivableGroup[]>();
  readonly query = input.required<string>();
  readonly chosen = output<string>();
  protected readonly formatAmount = formatReceivableAmount;
  protected readonly expanded = signal(false);
  protected readonly matches = computed(() => {
    const query = personKey(this.query());
    return this.people().filter((group) => group.key.includes(query));
  });
  protected readonly visible = computed(() =>
    this.expanded() ? this.matches() : this.matches().slice(0, 3),
  );
}
