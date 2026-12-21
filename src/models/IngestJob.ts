/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { IngestJobSummary } from './IngestJobSummary';
import type { IngestRowError } from './IngestRowError';
/**
 * The progress and result of an accepted product push.
 */
export type IngestJob = {
    job_id: string;
    /**
     * `accepted` (queued), `running`, then the final `success` (no failures), `partial` (some rows failed, the rest
     * applied) or `failed` (every row failed).
     *
     */
    status: IngestJob.status;
    format?: IngestJob.format;
    strategy?: IngestJob.strategy;
    created_at?: string;
    started_at?: string | null;
    completed_at?: string | null;
    summary: IngestJobSummary;
    /**
     * Rejected rows, up to 200.
     */
    errors?: Array<IngestRowError>;
    /**
     * `true` when more than 200 rows were rejected.
     */
    errors_truncated?: boolean;
    /**
     * Rows that were written but are not offered for sale yet, each with the reason. Up to 200.
     */
    warnings?: Array<IngestRowError>;
};
export namespace IngestJob {
    /**
     * `accepted` (queued), `running`, then the final `success` (no failures), `partial` (some rows failed, the rest
     * applied) or `failed` (every row failed).
     *
     */
    export enum status {
        ACCEPTED = 'accepted',
        RUNNING = 'running',
        SUCCESS = 'success',
        PARTIAL = 'partial',
        FAILED = 'failed',
    }
    export enum format {
        JSON = 'json',
        XML = 'xml',
        CSV = 'csv',
    }
    export enum strategy {
        UPSERT_BY_SKU = 'upsert_by_sku',
        CREATE_ONLY = 'create_only',
    }
}

