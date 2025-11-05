import { Component, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FaultsStore } from '../../faults/faults.store';

@Component({
  selector: 'app-reports-page',
  imports: [CommonModule],
  templateUrl: './reports-page.html',
  styleUrl: './reports-page.scss',
})
export class ReportsPage {
  private faults = inject(FaultsStore);
  totalOpen = computed(() => this.faults['list']().filter(f => !f.closedOn).length);
  totalCritical = computed(() => this.faults['list']().filter(f => f.severity === 'Critical').length);
  mttr = computed(() => this.faults.mttrHours());
}
