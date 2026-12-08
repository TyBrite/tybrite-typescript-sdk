/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
export type MarketplaceB2bOrder = {
    id?: string;
    group_number?: string;
    currency?: string;
    amount_due_now?: number;
    payment_status?: MarketplaceB2bOrder.payment_status;
    created_at?: string;
    purchase_orders?: Array<{
        id?: string;
        po_number?: string;
        store_id?: string;
        store_name?: string | null;
        status?: string;
        line_items?: Array<Record<string, any>>;
        currency?: string;
        subtotal?: number;
        tax_amount?: number;
        total?: number;
        payment_terms?: string | null;
        quote_id?: string | null;
        created_at?: string;
        updated_at?: string;
    }>;
};
export namespace MarketplaceB2bOrder {
    export enum payment_status {
        PENDING = 'pending',
        AUTHORIZED = 'authorized',
        PAID = 'paid',
        PARTIALLY_REFUNDED = 'partially_refunded',
        REFUNDED = 'refunded',
        FAILED = 'failed',
    }
}

