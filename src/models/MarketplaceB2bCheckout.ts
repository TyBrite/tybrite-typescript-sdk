/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
export type MarketplaceB2bCheckout = {
    group_id?: string;
    group_number?: string;
    currency?: string;
    /**
     * What is charged now, for the suppliers that take payment at order.
     */
    amount_due_now?: number;
    replayed?: boolean;
    /**
     * Present when something is due now.
     */
    payment_intent_id?: string | null;
    /**
     * Confirms the charge in the browser; present when something is due now.
     */
    client_secret?: string | null;
    sub_orders?: Array<{
        store_id?: string;
        store_name?: string | null;
        purchase_order_id?: string | null;
        po_number?: string | null;
        settlement?: 'pay_now' | 'terms' | 'upfront_then_terms' | 'approval_pending';
        order_id?: string | null;
        invoice_id?: string | null;
        amount?: number;
        tax_amount?: number;
        currency?: string;
        due_date?: string | null;
        approval_id?: string | null;
    }>;
};

