import { Component, OnInit, inject, signal } from '@angular/core';

import { Entry } from '../../core/models/entry.model';
import { EntryDataService } from '../../core/services/entry-data.service';
import { Button } from '../../shared/ui/button/button';
import { Card } from '../../shared/ui/card/card';
import { EntryConfirmation } from '../../shared/ui/entry-confirmation/entry-confirmation';
import { PageHeader } from '../../shared/ui/page-header/page-header';
import { EntryForm } from '../entries/entry-form';
import { EntrySummary } from '../entries/entry-summary';

@Component({
  selector: 'app-history',
  imports: [PageHeader, Card, Button, EntryConfirmation, EntryForm, EntrySummary],
  templateUrl: './history.html',
  styleUrl: './history.css',
})
export class History implements OnInit {
  private readonly entryData = inject(EntryDataService);
  protected readonly entries = signal<Entry[]>([]);
  protected readonly loading = signal(true);
  protected readonly error = signal('');
  protected readonly correctedEntry = signal<Entry | null>(null);
  protected readonly editingId = signal<string | null>(null);

  ngOnInit(): void {
    void this.load();
  }

  protected async load(): Promise<void> {
    this.loading.set(true);
    this.error.set('');
    try {
      this.entries.set(await this.entryData.listAll());
    } catch {
      this.error.set('No se pudieron cargar los registros.');
    } finally {
      this.loading.set(false);
    }
  }

  protected startCorrection(entry: Entry): void {
    if (this.loading() || this.editingId() !== null) return;

    this.correctedEntry.set(null);
    this.editingId.set(entry.id);
  }

  protected async correctionSaved(entry: Entry): Promise<void> {
    this.entries.update((entries) => entries.map((current) => current.id === entry.id ? entry : current));
    this.editingId.set(null);
    this.correctedEntry.set(entry);
    await this.load();
  }
}
