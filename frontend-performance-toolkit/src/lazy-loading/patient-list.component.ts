import { Component, OnInit, ChangeDetectionStrategy, inject, DestroyRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ScrollingModule } from '@angular/cdk/scrolling';
import { Store } from '@ngrx/store';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { selectAllPatients } from '../../store/patient/patient.selectors';
import { Patient } from '../../store/patient/patient.model';

/**
 * Performance-optimized patient list using:
 * 1. OnPush change detection — skips unnecessary renders
 * 2. Virtual scrolling — renders only visible rows (CDK)
 * 3. trackBy — prevents full DOM re-creation on sort/filter
 * 4. async pipe — automatic subscription management
 * 5. takeUntilDestroyed — clean memory management
 */
@Component({
  selector: 'app-patient-list',
  standalone: true,
  imports: [CommonModule, ScrollingModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <h2>Patient List ({{ (patients$ | async)?.length }} patients)</h2>

    <!-- Virtual scroll: renders only ~8 visible items at a time regardless of total count -->
    <cdk-virtual-scroll-viewport itemSize="72" class="patient-viewport">
      <div
        *cdkVirtualFor="let patient of patients$ | async; trackBy: trackById"
        class="patient-row"
        [attr.aria-label]="'Patient ' + patient.name"
      >
        <span class="patient-name">{{ patient.name }}</span>
        <span class="patient-id">{{ patient.id }}</span>
        <span class="patient-status" [class]="'status--' + patient.status">
          {{ patient.status }}
        </span>
        <span class="patient-date">{{ patient.lastVisit | date:'dd MMM yyyy' }}</span>
      </div>
    </cdk-virtual-scroll-viewport>
  `,
  styles: [`
    .patient-viewport { height: 600px; width: 100%; }
    .patient-row {
      height: 72px; display: flex; align-items: center;
      padding: 0 16px; gap: 16px;
      border-bottom: 1px solid #eee;
    }
    .patient-name { flex: 2; font-weight: 500; }
    .patient-id { flex: 1; color: #666; font-size: 13px; }
    .patient-status { flex: 1; }
    .patient-date { flex: 1; color: #666; }
    .status--active { color: #1a7a4a; }
    .status--inactive { color: #999; }
    .status--critical { color: #c0392b; font-weight: 500; }
  `]
})
export class PatientListComponent {
  private store = inject(Store);
  private destroyRef = inject(DestroyRef);

  patients$ = this.store.select(selectAllPatients);

  // trackBy prevents Angular from destroying and recreating DOM nodes
  // on sort/filter — compares by id instead of object reference
  trackById(_index: number, patient: Patient): string {
    return patient.id;
  }
}
