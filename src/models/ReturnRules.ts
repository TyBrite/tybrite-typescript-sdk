/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
/**
 * What a store asks for on a return.
 */
export type ReturnRules = {
    /**
     * The reasons this store offers, in its own words. Send the `code` as `reason_code`.
     */
    reasons: Array<{
        code: string;
        label: string;
    }>;
    /**
     * What the customer can ask for.
     */
    outcomes: Array<'refund' | 'store_credit' | 'exchange'>;
    /**
     * Whether a damaged or defective item needs at least one photo in `media`.
     */
    photos_required_when_damaged: boolean;
    postage_paid_by: ReturnRules.postage_paid_by;
    /**
     * Whether the store prefers store credit to be offered before a refund.
     */
    store_credit_first: boolean;
    /**
     * The extra credit given to a customer who chooses store credit, as a percentage. 0 when there is none.
     */
    store_credit_bonus_percent: number;
};
export namespace ReturnRules {
    export enum postage_paid_by {
        CUSTOMER = 'customer',
        STORE = 'store',
    }
}

