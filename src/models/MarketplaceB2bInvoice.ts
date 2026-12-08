/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
export type MarketplaceB2bInvoice = {
    id?: string;
    invoice_number?: string;
    store_id?: string;
    store_name?: string | null;
    purchase_order_id?: string;
    status?: string;
    line_items?: Array<Record<string, any>>;
    currency?: string;
    amount?: number;
    amount_paid?: number;
    amount_due?: number;
    tax_amount?: number;
    due_date?: string | null;
    paid_through_marketplace?: boolean;
    created_at?: string;
    updated_at?: string;
};

