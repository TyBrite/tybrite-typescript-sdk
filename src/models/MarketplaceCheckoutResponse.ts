/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { MarketplaceShippingLine } from './MarketplaceShippingLine';
import type { MerchantBreakdownItem } from './MerchantBreakdownItem';
/**
 * A created multi-merchant order awaiting payment. Use `client_secret` to
 * complete the payment on the storefront; the order finalizes automatically
 * once payment succeeds.
 *
 */
export type MarketplaceCheckoutResponse = {
    /**
     * Identifier for the multi-merchant order.
     */
    order_group_id?: string;
    /**
     * Human-readable reference for the order.
     */
    group_number?: string;
    /**
     * Identifier of the payment to complete on the storefront.
     */
    payment_intent_id?: string;
    /**
     * Secret used by the storefront payment form to complete the charge.
     */
    client_secret?: string;
    /**
     * Who the shopper buys from. `operator`: the marketplace. `seller`: each merchant, shown as "Sold by" on the order and receipt, with refunds and tax following the marketplace's settings. The shopper makes one payment to the marketplace either way, so the card statement shows the marketplace, and the marketplace pays each merchant after fulfilment. Item prices are the same in both modes.
     */
    seller_of_record?: MarketplaceCheckoutResponse.seller_of_record;
    currency?: string;
    subtotal?: number;
    /**
     * The amount charged — the basket after every discount, plus shipping, plus `tax_total`, less `wallet_applied`.
     */
    total_amount?: number;
    /**
     * Shipping across every merchant, included in `total_amount`.
     */
    shipping_total?: number;
    /**
     * Tax added on top of prices across every merchant, included in `total_amount`.
     */
    tax_total?: number;
    /**
     * Who charges the tax. `operator`: the marketplace, through its automatic tax calculation for the shopper's address when it has one, otherwise at its own flat rate. `seller`: each merchant, at its own store tax settings; each merchant's order then carries its own tax. Tax is worked out on the price the shopper pays for each item.
     */
    tax_collector?: MarketplaceCheckoutResponse.tax_collector;
    /**
     * One shipping line per merchant.
     */
    shipping_breakdown?: Array<MarketplaceShippingLine>;
    /**
     * How much of the shopper's marketplace wallet this checkout spends. Held while payment is pending and returned if the payment fails. Funded by the marketplace operator, so each merchant's net is unchanged.
     */
    wallet_applied?: number;
    /**
     * Total discount applied across the whole basket — the sum of every merchant's own promotion and gift card discounts plus any marketplace-wide promotion run by the operator.
     */
    discount_total?: number;
    /**
     * The portion of `discount_total` funded by the marketplace operator (for example a marketplace-wide promotion). The remainder is funded by individual merchants.
     */
    operator_funded_discount?: number;
    /**
     * Per-merchant breakdown of how discounts were applied.
     */
    discount_breakdown?: Array<{
        merchant_store_id?: string;
        /**
         * Discount funded by this merchant's own promotion.
         */
        merchant_discount?: number;
        /**
         * Amount redeemed from a gift card against this merchant's portion.
         */
        gift_card_amount?: number;
        /**
         * Discount applied to this merchant's portion that the marketplace operator funded (for example a marketplace-wide promotion).
         */
        operator_funded_discount?: number;
    }>;
    /**
     * Per-merchant gross, discount, commission, and net amounts for this order.
     */
    merchant_breakdown?: Array<MerchantBreakdownItem>;
};
export namespace MarketplaceCheckoutResponse {
    /**
     * Who the shopper buys from. `operator`: the marketplace. `seller`: each merchant, shown as "Sold by" on the order and receipt, with refunds and tax following the marketplace's settings. The shopper makes one payment to the marketplace either way, so the card statement shows the marketplace, and the marketplace pays each merchant after fulfilment. Item prices are the same in both modes.
     */
    export enum seller_of_record {
        OPERATOR = 'operator',
        SELLER = 'seller',
    }
    /**
     * Who charges the tax. `operator`: the marketplace, through its automatic tax calculation for the shopper's address when it has one, otherwise at its own flat rate. `seller`: each merchant, at its own store tax settings; each merchant's order then carries its own tax. Tax is worked out on the price the shopper pays for each item.
     */
    export enum tax_collector {
        OPERATOR = 'operator',
        SELLER = 'seller',
    }
}

