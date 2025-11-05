import { Component, effect, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Api } from '../../../shared/api';
import { Site } from '../../../shared/model';

function isType(v: string): v is 'All' | 'Fibre' | '5G' {
  return v === 'All' || v === 'Fibre' || v === '5G';
}

@Component({
  selector: 'app-sites-page',
  imports: [CommonModule],
  templateUrl: './sites-page.html',
  styleUrl: './sites-page.scss',
})
export class SitesPage {

  private api = inject(Api);

  private _all = signal<Site[]>([]);
  loading = signal(false);
  region = signal<'All'|'North'|'South'|'East'|'West'>('All');
  type = signal<'All'|'Fibre'|'5G'>('All');

  list = computed(() => {
    const r = this.region(); const t = this.type();
    return this._all().filter(s =>
      (r === 'All' || s.region === r) &&
      (t === 'All' || s.type === t)
    );
  });

  constructor() { effect(() => { this.load(); }, { manualCleanup: true }); }

  async load() {
    this.loading.set(true);
    try {
      const data = await this.api.getSites().toPromise();
      this._all.set(data ?? []);
    } finally {
      this.loading.set(false);
    }
  }

    onTypeChange(v: string) {
    if (isType(v)) this.type.set(v);      // ✅ safely narrows to the union
  }

  onRegionChange(v: string) {
    if (v === 'All' || v === 'North' || v === 'South' || v === 'East' || v === 'West') {
      this.region.set(v as any);
    }
  }
}
