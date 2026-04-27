import { createEntityAdapter, EntityAdapter, EntityState } from '@ngrx/entity';
import { createReducer, on } from '@ngrx/store';
import { Patient } from './patient.model';
import * as PatientActions from './patient.actions';

export interface PatientState extends EntityState<Patient> {
  selectedId: string | null;
  loading: boolean;
  error: string | null;
  searchQuery: string;
}

export const adapter: EntityAdapter<Patient> = createEntityAdapter<Patient>({
  selectId: (p) => p.id,
  sortComparer: (a, b) => a.name.localeCompare(b.name),
});

export const initialState: PatientState = adapter.getInitialState({
  selectedId: null,
  loading: false,
  error: null,
  searchQuery: '',
});

export const patientReducer = createReducer(
  initialState,
  on(PatientActions.loadPatients, (state) => ({ ...state, loading: true, error: null })),
  on(PatientActions.loadPatientsSuccess, (state, { patients }) =>
    adapter.setAll(patients, { ...state, loading: false })
  ),
  on(PatientActions.loadPatientsFailure, (state, { error }) => ({ ...state, loading: false, error })),
  on(PatientActions.selectPatient, (state, { id }) => ({ ...state, selectedId: id })),
  on(PatientActions.updatePatientStatus, (state, { id, status }) =>
    adapter.updateOne({ id, changes: { status } }, state)
  ),
  on(PatientActions.searchPatients, (state, { query }) => ({ ...state, searchQuery: query }))
);

export const { selectAll, selectEntities, selectIds, selectTotal } = adapter.getSelectors();
