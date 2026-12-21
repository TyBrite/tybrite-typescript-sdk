/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
/**
 * A product push above 12 products, accepted for background processing.
 */
export type IngestAccepted = {
    status: IngestAccepted.status;
    /**
     * Read the outcome from `GET /v1/ingest/jobs/{id}`.
     */
    job_id: string;
    format?: IngestAccepted.format;
    strategy?: IngestAccepted.strategy;
    /**
     * Products in the request.
     */
    rows_total?: number;
    /**
     * The path that returns the job.
     */
    status_url?: string;
};
export namespace IngestAccepted {
    export enum status {
        ACCEPTED = 'accepted',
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

