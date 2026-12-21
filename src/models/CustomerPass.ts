/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
export type CustomerPass = {
    id: string;
    /**
     * The pass product's name (and option).
     */
    name: string;
    product_id?: string | null;
    variant_id?: string | null;
    sessions_total: number;
    sessions_used: number;
    sessions_left: number;
    /**
     * `used`: no sessions left; `void`: ended by a refund or a return.
     */
    state: CustomerPass.state;
    /**
     * Null when the pass does not expire.
     */
    expires_at?: string | null;
    /**
     * What the pass was sold for, in major units.
     */
    price?: number | null;
    currency?: string | null;
    /**
     * Services the pass can be spent on (every option).
     */
    eligible_product_ids?: Array<string>;
    /**
     * Single options the pass can be spent on.
     */
    eligible_variant_ids?: Array<string>;
    order_id?: string | null;
    created_at?: string | null;
};
export namespace CustomerPass {
    /**
     * `used`: no sessions left; `void`: ended by a refund or a return.
     */
    export enum state {
        ACTIVE = 'active',
        USED = 'used',
        EXPIRED = 'expired',
        VOID = 'void',
    }
}

