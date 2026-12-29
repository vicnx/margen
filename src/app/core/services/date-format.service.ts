import { Injectable, computed, signal } from '@angular/core';

export const DATE_FORMATS = ['dd/MM/yyyy', 'MM/dd/yyyy', 'yyyy-MM-dd'] as const;

const storageKey = 'margen.dateFormat';

@Injectable({ providedIn: 'root' })
export class DateFormatService {
  private readonly preference = signal<(typeof DATE_FORMATS)[number]>(DATE_FORMATS[0]);
  readonly day = this.preference.asReadonly();
  readonly month = computed(() => (this.day() === 'yyyy-MM-dd' ? 'yyyy-MM' : 'MM/yyyy'));
  readonly timestamp = computed(() => this.day() + ' HH:mm');

  constructor() {
    try {
      const saved = localStorage.getItem(storageKey);
      const format = DATE_FORMATS.find((option) => option === saved);
      if (format) this.preference.set(format);
    } catch {
      // El almacenamiento puede estar bloqueado por el navegador.
    }
  }

  setFormat(pattern: string): boolean {
    const format = DATE_FORMATS.find((option) => option === pattern);
    if (!format) return false;
    this.preference.set(format);
    try {
      localStorage.setItem(storageKey, format);
      return true;
    } catch {
      return false;
    }
  }
}
