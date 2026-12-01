import { Component, OnInit, inject, signal } from '@angular/core';
import { CurrencyPipe, DatePipe, DecimalPipe } from '@angular/common';

import { Entry } from '../../core/models/entry.model';
import { EntryDataService } from '../../core/services/entry-data.service';
import { getPeriodKey } from '../../core/utils/period';
import { Button } from '../../shared/ui/button/button';
import { Card } from '../../shared/ui/card/card';
import { PageHeader } from '../../shared/ui/page-header/page-header';
import { EntryForm } from '../entries/entry-form';

@Component({
  selector: 'app-history',
  imports: [PageHeader, Card, Button, CurrencyPipe, DatePipe, DecimalPipe, EntryForm],
  templateUrl: './history.html',
  styleUrl: './history.css',
})
export class History implements OnInit {
  private readonly entryData = inject(EntryDataService);
  protected readonly entries = signal<Entry[]>([]);
  protected readonly loading = signal(true);
  protected readonly error = signal('');
  protected readonly success = signal('');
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

  protected localDate(entry: Entry): string {
    return getPeriodKey(new Date(entry.occurredAt), 'daily', entry.timeZone);
  }

  protected startCorrection(entry: Entry): void {
    this.success.set('');
    this.editingId.set(entry.id);
  }

  protected async correctionSaved(): Promise<void> {
    this.editingId.set(null);
    this.success.set('Registro corregido.');
    await this.load();
  }
}
