import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { of } from 'rxjs';
import { catchError, map, switchMap, debounceTime, distinctUntilChanged } from 'rxjs/operators';
import { PatientService } from '../../core/services/patient.service';
import * as PatientActions from './patient.actions';

@Injectable()
export class PatientEffects {
  loadPatients$ = createEffect(() =>
    this.actions$.pipe(
      ofType(PatientActions.loadPatients),
      switchMap(() =>
        this.patientService.getAll().pipe(
          map(patients => PatientActions.loadPatientsSuccess({ patients })),
          catchError(error => of(PatientActions.loadPatientsFailure({ error: error.message })))
        )
      )
    )
  );

  searchPatients$ = createEffect(() =>
    this.actions$.pipe(
      ofType(PatientActions.searchPatients),
      debounceTime(300),
      distinctUntilChanged((a, b) => a.query === b.query),
      switchMap(({ query }) =>
        this.patientService.search(query).pipe(
          map(patients => PatientActions.loadPatientsSuccess({ patients })),
          catchError(error => of(PatientActions.loadPatientsFailure({ error: error.message })))
        )
      )
    )
  );

  constructor(private actions$: Actions, private patientService: PatientService) {}
}
