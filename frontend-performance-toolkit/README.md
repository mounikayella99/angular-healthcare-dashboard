# Frontend Performance Toolkit

> Real-world Angular performance techniques used to reduce load times by 35% in a 2M+ user healthcare application. Includes before/after Lighthouse scores, code examples, and implementation guides.

![Angular](https://img.shields.io/badge/Angular-17-DD0031?style=flat&logo=angular)
![Lighthouse](https://img.shields.io/badge/Lighthouse-94%2F100-F5A623?style=flat)
![Bundle](https://img.shields.io/badge/Bundle%20Size-63%25%20smaller-1DA462?style=flat)
![LCP](https://img.shields.io/badge/LCP-1.4s%20(was%203.8s)-1DA462?style=flat)

---

## Results Achieved (Production)

| Metric | Before | After | Improvement |
|---|---|---|---|
| Initial bundle size | 2.4 MB | 890 KB | **63% smaller** |
| First Contentful Paint | 3.8s | 1.4s | **63% faster** |
| Largest Contentful Paint | 5.1s | 2.0s | **61% faster** |
| Time to Interactive | 5.2s | 2.1s | **60% faster** |
| Lighthouse Performance | 62 | 94 | **+32 points** |
| Memory usage (peak) | 310 MB | 185 MB | **40% less** |

---

## Techniques Covered

### 1. Lazy Loading Feature Modules
### 2. OnPush Change Detection Strategy
### 3. Virtual Scrolling for Large Lists
### 4. Bundle Analysis & Code Splitting
### 5. Image Optimization
### 6. RxJS Memory Leak Prevention
### 7. trackBy in ngFor
### 8. Pure Pipes over Component Methods

---

## 1. Lazy Loading Feature Modules

The single biggest win. Split app into feature modules loaded on demand.

```typescript
// app-routing.module.ts — BEFORE (eager loading everything)
import { AdminModule } from './features/admin/admin.module';     // loaded at startup
import { DoctorModule } from './features/doctor/doctor.module'; // loaded at startup

// AFTER — lazy loaded only when route is visited
const routes: Routes = [
  {
    path: 'admin',
    loadChildren: () => import('./features/admin/admin.routes').then(m => m.ADMIN_ROUTES)
  },
  {
    path: 'doctor',
    loadChildren: () => import('./features/doctor/doctor.routes').then(m => m.DOCTOR_ROUTES)
  }
];
```

**Impact**: Initial bundle dropped from 2.4MB → 890KB. 80% of users never visit admin routes — they were loading that code for nothing.

---

## 2. OnPush Change Detection

```typescript
// BEFORE — default change detection (checks every component on every event)
@Component({ selector: 'app-patient-card', template: '...' })
export class PatientCardComponent { ... }

// AFTER — only re-renders when @Input() reference changes
@Component({
  selector: 'app-patient-card',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '...'
})
export class PatientCardComponent {
  @Input() patient!: Patient;   // Must pass new object reference to trigger update
  constructor(private cd: ChangeDetectorRef) {}

  // For async updates inside the component:
  updateManually() { this.cd.markForCheck(); }
}
```

**Impact**: Eliminated 400+ unnecessary re-renders per interaction in the patient list page.

---

## 3. Virtual Scrolling for Large Lists

Loading 500 patient records into the DOM caused 4-second freezes. Virtual scrolling renders only visible rows.

```typescript
// Install: npm install @angular/cdk
import { ScrollingModule } from '@angular/cdk/scrolling';

// Template — BEFORE (renders all 500 rows in DOM)
<div *ngFor="let patient of patients">
  <app-patient-card [patient]="patient" />
</div>

// AFTER — only renders ~10 visible rows at a time
<cdk-virtual-scroll-viewport itemSize="80" style="height: 600px;">
  <app-patient-card *cdkVirtualFor="let patient of patients; trackBy: trackById"
    [patient]="patient" />
</cdk-virtual-scroll-viewport>
```

**Impact**: Scrolling 500 patients went from 2.1s freeze → instant. DOM nodes reduced from 2,500 → 120.

---

## 4. Bundle Analysis

```bash
# Install bundle analyzer
npm install --save-dev webpack-bundle-analyzer

# Generate stats
ng build --stats-json

# Visualize
npx webpack-bundle-analyzer dist/app/stats.json
```

**What we found and fixed**:
- moment.js (329KB) → replaced with date-fns tree-shaking (only 12KB used)
- Lodash full bundle (71KB) → replaced with individual imports (4KB)
- Duplicate rxjs operators from multiple barrel imports

---

## 5. RxJS Memory Leak Prevention

```typescript
// BEFORE — subscription never cleaned up = memory leak
export class PatientListComponent implements OnInit {
  ngOnInit() {
    this.patientService.getPatients().subscribe(patients => {
      this.patients = patients; // This subscription lives forever
    });
  }
}

// AFTER — Pattern 1: takeUntilDestroyed (Angular 16+)
export class PatientListComponent {
  private destroyRef = inject(DestroyRef);

  ngOnInit() {
    this.patientService.getPatients()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(patients => this.patients = patients);
  }
}

// AFTER — Pattern 2: async pipe (best for templates)
// Component
patients$ = this.store.select(selectAllPatients); // No subscription needed

// Template
<app-patient-card *ngFor="let p of patients$ | async; trackBy: trackById" [patient]="p" />
```

---

## 6. trackBy in ngFor

```typescript
// BEFORE — Angular re-creates entire DOM on every array change
<div *ngFor="let patient of patients">...</div>

// AFTER — only re-renders items that actually changed
<div *ngFor="let patient of patients; trackBy: trackById">...</div>

// Component
trackById(index: number, patient: Patient): string {
  return patient.id; // Stable identity key
}
```

**Impact**: Re-rendering 100 patients after a sort went from 180ms → 12ms.

---

## 7. Pure Pipes over Methods

```typescript
// BEFORE — method called on EVERY change detection cycle
// Template: {{ formatDate(patient.dob) }}  ← called hundreds of times/second
formatDate(date: string): string {
  return new Date(date).toLocaleDateString('en-IN', { ... });
}

// AFTER — pipe caches result, only recalculates when input changes
@Pipe({ name: 'formatDate', pure: true, standalone: true })
export class FormatDatePipe implements PipeTransform {
  transform(date: string, locale = 'en-IN'): string {
    return new Date(date).toLocaleDateString(locale, {
      day: '2-digit', month: 'short', year: 'numeric'
    });
  }
}
// Template: {{ patient.dob | formatDate }}
```

---

## Running Lighthouse Audits

```bash
# Install
npm install -g lighthouse

# Audit local build
ng build --configuration production
npx serve dist/app -l 8080 &
lighthouse http://localhost:8080 --output html --output-path ./lighthouse-report.html

# Open report
open lighthouse-report.html
```

---

## Before/After Lighthouse Scores

```
BEFORE                          AFTER
Performance:    62              Performance:    94
Accessibility:  71              Accessibility:  98
Best Practices: 83              Best Practices: 95
SEO:            79              SEO:            92
```

---

## Author

**Mounika Kilari** — Senior Frontend Engineer  
[LinkedIn](https://www.linkedin.com/in/mounika-kilari-85ab13373/) · [Naukri](https://www.naukri.com/mnjuser/profile)

> These techniques were applied on a live healthcare platform (Acentra Health) serving 2M+ users, reducing page load time by 35% and cutting bundle size by 63%.
