/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { IngestSummary } from './IngestSummary';
/**
 * Counts for a push job. `rows_processed` is the number of rows finished so far (equal to `rows_total` once the job completes).
 */
export type IngestJobSummary = (IngestSummary & {
    rows_processed?: number;
});

