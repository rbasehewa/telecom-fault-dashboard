import { Component, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { FaultsStore } from '../faults.store';

@Component({
  selector: 'app-faults-detail',
  imports: [CommonModule, RouterLink],
  templateUrl: './faults-detail.html',
  styleUrl: './faults-detail.scss',
})
export class FaultsDetail {
  private route = inject(ActivatedRoute);
  private store = inject(FaultsStore);

  id = computed(() => Number(this.route.snapshot.paramMap.get('id')));
  fault = computed(() => this.store.byId(this.id()));

  close() { if (this.fault()) this.store.close(this.fault()!.id); }
}