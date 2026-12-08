/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { B2bQuote } from './B2bQuote';
export type MarketplaceB2bRfq = {
    id?: string;
    rfq_number?: string;
    rfq_group_id?: string | null;
    store_id?: string;
    store_name?: string | null;
    status?: MarketplaceB2bRfq.status;
    line_items?: Array<Record<string, any>>;
    note?: string | null;
    expires_at?: string | null;
    created_at?: string;
    updated_at?: string;
    quotes?: Array<(B2bQuote & {
        store_id?: string;
        note?: string | null;
    })>;
};
export namespace MarketplaceB2bRfq {
    export enum status {
        OPEN = 'open',
        QUOTED = 'quoted',
        DECLINED = 'declined',
        EXPIRED = 'expired',
    }
}

