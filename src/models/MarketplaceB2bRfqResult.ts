/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
export type MarketplaceB2bRfqResult = {
    rfq_group_id?: string;
    replayed?: boolean;
    rfqs?: Array<{
        store_id?: string;
        store_name?: string | null;
        rfq_id?: string;
        rfq_number?: string;
        lines?: number;
    }>;
};

