import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { LucideArrowRight, LucideClock } from '@lucide/angular';

import { Button } from '../../shared/ui/button/button';
import { Card } from '../../shared/ui/card/card';
import { PageHeader } from '../../shared/ui/page-header/page-header';

@Component({
  selector: 'app-history',
  imports: [PageHeader, Card, Button, LucideClock, LucideArrowRight],
  templateUrl: './history.html',
  styleUrl: './history.css',
})
export class History {
  private readonly router = inject(Router);

  protected goToDashboard(): void {
    void this.router.navigate(['/dashboard']);
  }
}
