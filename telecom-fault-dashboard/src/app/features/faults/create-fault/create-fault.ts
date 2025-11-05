import { Component, signal, inject, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { Api } from '../../../shared/api';
import { Site } from '../../../shared/model';

/**
 * Create Fault (standalone, lazy, signals)
 * - No constructor: uses inject()
 * - Separate HTML/SCSS files
 * - Auth via HttpOnly cookie (no localStorage)
 */
@Component({
  selector: 'app-create-fault',
  imports: [CommonModule, RouterLink],
  templateUrl: './create-fault.html',
  styleUrl: './create-fault.scss',
})
export class CreateFault {
  private api = inject(Api);
  private router = inject(Router);

  // Form state
  siteId = signal<number | null>(null);
  severity = signal<'Critical' | 'Major' | 'Minor' | 'Low' | null>(null);
  desc = signal<string>('');

  // UI state
  sites = signal<Site[]>([]);
  loading = signal(false);
  saving = signal(false);
  error = signal<string | null>(null);

  constructor() {
    effect(
      () => {
        this.loadSites();
      },
      { manualCleanup: true }
    );
  }

  async loadSites() {
    this.loading.set(true);
    try {
      const data = await this.api.getSites().toPromise();
      this.sites.set(data ?? []);
      if (this.sites().length && this.siteId() == null) this.siteId.set(this.sites()[0].id);
      if (this.severity() == null) this.severity.set('Major');
    } catch {
      this.error.set('Failed to load sites.');
    } finally {
      this.loading.set(false);
    }
  }

  get valid() {
    return !!this.siteId() && !!this.severity() && this.desc().trim().length > 3;
  }

  // Add this method inside CreateFaultComponent
  onSeverityChange(v: string) {
    if (v === 'Critical' || v === 'Major' || v === 'Minor' || v === 'Low') {
      this.severity.set(v);
    }
  }

  async submit(e: Event) {
    e.preventDefault();
    if (!this.valid) {
      this.error.set('Please fill all fields.');
      return;
    }

    this.error.set(null);
    this.saving.set(true);
    try {
      await this.api
        .createFault({
          siteId: this.siteId()!,
          severity: this.severity()!,
          description: this.desc().trim(),
        })
        .toPromise();

      // go back to list
      this.router.navigateByUrl('/faults');
    } catch {
      this.error.set('Failed to create fault (are you logged in?).');
    } finally {
      this.saving.set(false);
    }
  }
}
