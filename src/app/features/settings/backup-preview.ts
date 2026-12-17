import { DatePipe } from '@angular/common';
import {
  Component,
  ElementRef,
  afterNextRender,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { MargenBackup } from '../../core/models/backup.model';
import { Button } from '../../shared/ui/button/button';

@Component({
  selector: 'app-backup-preview',
  imports: [Button, DatePipe],
  templateUrl: './backup-preview.html',
  styleUrl: './backup-preview.css',
})
export class BackupPreview {
  readonly busy = input.required<boolean>();
  readonly backup = input.required<MargenBackup>();
  readonly restoring = input.required<boolean>();
  readonly restore = output<boolean>();
  readonly cancel = output<void>();
  protected readonly restoreAppearance = signal(true);
  private readonly heading = viewChild<ElementRef<HTMLHeadingElement>>('previewHeading');
  constructor() {
    afterNextRender(() => this.heading()?.nativeElement.focus());
  }
}
