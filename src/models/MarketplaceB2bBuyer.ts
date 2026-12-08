/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
export type MarketplaceB2bBuyer = {
    id?: string;
    company_name?: string;
    tax_id?: string | null;
    country?: string | null;
    status?: MarketplaceB2bBuyer.status;
    applied_at?: string;
    decided_at?: string | null;
    /**
     * Why the application was declined or the business suspended.
     */
    reason?: string | null;
    suppliers?: Array<{
        store_id?: string;
        store_name?: string | null;
        payment_terms?: string;
        credit_limit?: number;
        credit_available?: number;
        on_hold?: boolean;
        checkout_policy?: 'pay_now' | 'terms' | 'upfront_then_terms';
    }>;
};
export namespace MarketplaceB2bBuyer {
    export enum status {
        PENDING = 'pending',
        APPROVED = 'approved',
        REJECTED = 'rejected',
        SUSPENDED = 'suspended',
    }
}

