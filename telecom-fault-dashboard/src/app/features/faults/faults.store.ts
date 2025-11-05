// Signal-driven store for faults with filters & derived MTTR.
import { Injectable, inject, signal, computed, effect } from '@angular/core';
import { Api } from '../../shared/api';
import { Fault } from '../../shared/model';

@Injectable({ providedIn: 'root' })
export class FaultsStore {
  private api = inject(Api);
  private _all = signal<Fault[]>([]);
  private _loading = signal(false);
  private _severity = signal<'All'|'Low'|'Major'|'Critical'>('All');
  private _onlyOpen = signal<boolean>(true);

  readonly loading = this._loading.asReadonly();
  readonly severity = this._severity.asReadonly();
  readonly onlyOpen = this._onlyOpen.asReadonly();

  readonly list = computed(() => {
    const sev = this._severity(); const openOnly = this._onlyOpen();
    return this._all().filter(f =>
      (sev === 'All' || f.severity === sev) &&
      (!openOnly || !f.closedOn)
    );
  });

  readonly mttrHours = computed(() => {
    const items = this._all().filter(f => f.closedOn);
    if (!items.length) return 0;
    const hrs = items.map(f => (new Date(f.closedOn!).getTime() - new Date(f.openedOn).getTime()) / 36e5);
    return Math.round(hrs.reduce((a,b)=>a+b,0) / hrs.length);
  });

  constructor() { effect(() => { this.load(); }, { manualCleanup: true }); }

  async load() {
    this._loading.set(true);
    try { this._all.set((await this.api.getFaults().toPromise()) ?? []); }
    finally { this._loading.set(false); }
  }

  setSeverity(v: 'All'|'Low'|'Major'|'Critical') { this._severity.set(v); }
  setOnlyOpen(v: boolean) { this._onlyOpen.set(v); }
  byId(id: number) { return this._all().find(f => f.id === id); }

  async close(id: number) {
    const updated = await this.api.closeFault(id).toPromise();
    if (updated) this._all.update(list => list.map(x => x.id === id ? updated : x));
  }
}
