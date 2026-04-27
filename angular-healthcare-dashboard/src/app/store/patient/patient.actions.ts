// patient.actions.ts
import { createAction, props } from '@ngrx/store';
import { Patient } from './patient.model';

export const loadPatients = createAction('[Patient] Load Patients');
export const loadPatientsSuccess = createAction('[Patient] Load Patients Success', props<{ patients: Patient[] }>());
export const loadPatientsFailure = createAction('[Patient] Load Patients Failure', props<{ error: string }>());
export const selectPatient = createAction('[Patient] Select Patient', props<{ id: string }>());
export const updatePatientStatus = createAction('[Patient] Update Status', props<{ id: string; status: string }>());
export const searchPatients = createAction('[Patient] Search', props<{ query: string }>());
