/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
export type MarketplaceB2bQuoteAcceptance = {
    quote_id?: string;
    status?: MarketplaceB2bQuoteAcceptance.status;
    purchase_order_id?: string | null;
    po_number?: string | null;
    group_id?: string | null;
    group_number?: string | null;
    settlement?: MarketplaceB2bQuoteAcceptance.settlement;
    approval_id?: string | null;
    replayed?: boolean;
};
export namespace MarketplaceB2bQuoteAcceptance {
    export enum status {
        ACCEPTED = 'accepted',
        APPROVAL_PENDING = 'approval_pending',
    }
    export enum settlement {
        INVOICE = 'invoice',
    }
}

