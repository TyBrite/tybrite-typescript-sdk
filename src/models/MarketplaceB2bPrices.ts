/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
export type MarketplaceB2bPrices = {
    /**
     * The marketplace's currency.
     */
    currency?: string;
    prices_visible?: boolean;
    buyer_status?: MarketplaceB2bPrices.buyer_status;
    /**
     * The marketplace's minimum per supplier, before tax.
     */
    min_order_value?: number | null;
    lines?: Array<{
        variant_id?: string;
        quantity?: number;
        available?: boolean;
        store_id?: string | null;
        store_name?: string | null;
        unit_price?: number | null;
        line_total?: number | null;
        currency?: string | null;
        source?: 'assigned' | 'group' | 'default' | 'retail_fallback';
        moq?: number | null;
        pack_size?: number | null;
        purchasable?: boolean;
        reason?: 'variant_unavailable' | 'sign_in_to_see_prices' | 'buyer_not_approved' | 'not_priced' | 'currency_mismatch' | 'buyer_on_hold' | 'below_moq' | 'pack_size' | 'above_max_quantity';
    }>;
    suppliers?: Array<{
        store_id?: string;
        store_name?: string | null;
        subtotal?: number;
        below_min_order_value?: boolean;
    }>;
};
export namespace MarketplaceB2bPrices {
    export enum buyer_status {
        GUEST = 'guest',
        PENDING = 'pending',
        APPROVED = 'approved',
        REJECTED = 'rejected',
        SUSPENDED = 'suspended',
    }
}

