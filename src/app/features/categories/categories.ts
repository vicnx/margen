import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { LucideArrowRight, LucideLayers } from '@lucide/angular';

import { Button } from '../../shared/ui/button/button';
import { Card } from '../../shared/ui/card/card';
import { PageHeader } from '../../shared/ui/page-header/page-header';

@Component({
  selector: 'app-categories',
  imports: [PageHeader, Card, Button, LucideLayers, LucideArrowRight],
  templateUrl: './categories.html',
  styleUrl: './categories.css',
})
export class Categories {
  private readonly router = inject(Router);

  protected goToDashboard(): void {
    void this.router.navigate(['/dashboard']);
  }
}
