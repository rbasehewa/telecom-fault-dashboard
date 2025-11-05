import { Component, inject } from '@angular/core';
import { FaultsStore } from '../faults.store';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

function isSeverity(v: string): v is 'All' | 'Low' | 'Major' | 'Critical' {
  return v === 'All' || v === 'Low' || v === 'Major' || v === 'Critical';
}


@Component({
  selector: 'app-faults-page',
  imports: [CommonModule, RouterLink],  
  templateUrl: './faults-page.html',
  styleUrl: './faults-page.scss',
})
export class FaultsPage {
  store = inject(FaultsStore);

  onSeverityChange(v: string) {
    if (isSeverity(v)) this.store.setSeverity(v);
  }
}
