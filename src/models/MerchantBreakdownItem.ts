/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
/**
 * Commission, shipping and payout breakdown for a single merchant within a unified order. The operator's terms (`commission_amount`, `net_amount`, `commission_rule_id`, `shipping_amount`, `shipping_retained` and `shipping_commission`) are returned to a secret operator key only; a publishable key receives the other fields.
 */
export type MerchantBreakdownItem = {
    merchant_store_id?: string;
    /**
     * Total of this merchant's items before any discount, at the prices the shopper pays (including any `marketplace_uplift`).
     */
    gross_amount?: number;
    /**
     * Total discount applied to this merchant's portion of the basket (the merchant's own promotion and/or gift card). Reduces this merchant's subtotal.
     */
    discount_amount?: number;
    /**
     * Total of this merchant's items after their own discount, at the prices the shopper pays. Commission is charged on this amount less `marketplace_uplift`.
     */
    merchant_gross?: number;
    /**
     * Discount on this merchant's portion funded by the marketplace operator. Lowers what the shopper pays, not what the merchant is paid.
     */
    operator_funded_discount?: number;
    /**
     * Who ships this merchant's items: the merchant, or the marketplace operator on their behalf. Decided at checkout, and decides who receives the shipping.
     */
    fulfillment_mode?: MerchantBreakdownItem.fulfillment_mode;
    /**
     * What the shopper pays for delivering this merchant's items.
     */
    shipping_charged?: number;
    /**
     * The part of `shipping_charged` the merchant receives — all of it when the merchant ships, none when the marketplace does. Secret operator key only.
     */
    shipping_amount?: number;
    /**
     * The part of `shipping_charged` the marketplace keeps because it ships these items. Secret operator key only.
     */
    shipping_retained?: number;
    /**
     * Commission taken on the merchant's shipping, when the marketplace charges commission on shipping. Included in `commission_amount`. Secret operator key only.
     */
    shipping_commission?: number;
    /**
     * How the shipping was priced: the merchant's own delivery rates, the marketplace operator's rates, a carrier option the shopper chose, the marketplace's flat rate, or free under the marketplace's free-shipping threshold.
     */
    shipping_pricing?: MerchantBreakdownItem.shipping_pricing;
    /**
     * Commission deducted from this merchant's share, including any `shipping_commission`. Secret operator key only.
     */
    commission_amount?: number;
    /**
     * Amount this merchant receives: `merchant_gross` less `marketplace_uplift`, plus `shipping_amount`, less `commission_amount`, plus any tax the merchant collects on top of its prices. Secret operator key only.
     */
    net_amount?: number;
    /**
     * The marketplace's own markup inside this merchant's item prices, set by the marketplace's pricing rules. The marketplace keeps it; it is not part of what the merchant receives and is never shown to the shopper as a separate charge. Zero when no pricing rule applies. Secret operator key only.
     */
    marketplace_uplift?: number;
    /**
     * Tax on this merchant's items and delivery. Zero when no tax applies.
     */
    tax_amount?: number;
    /**
     * True when `tax_amount` is already part of the prices (it is not added to the total); false when it is added on top.
     */
    tax_included?: boolean;
    /**
     * Identifier of the commission rule applied to this merchant, or null if none matched. Secret operator key only.
     */
    commission_rule_id?: string | null;
    /**
     * The currency this seller prices in (ISO 4217, upper case).
     */
    seller_currency?: string;
    /**
     * Rate used to convert the seller's prices into the cart currency.
     */
    currency_rate?: number;
    /**
     * This merchant's items before any discount at its own prices (without `marketplace_uplift`), in the seller's currency.
     */
    gross_seller_amount?: number;
    /**
     * This merchant's items after its own discount at its own prices (without `marketplace_uplift`), in the seller's currency.
     */
    merchant_gross_seller?: number;
    /**
     * Human label of the shipping applied, for example `Flat rate`.
     */
    shipping_description?: string | null;
    /**
     * The carrier option chosen; null unless `shipping_pricing` is `carrier_rate`.
     */
    shipping_rate?: any | null;
    /**
     * Gift card value applied to this merchant's share, in the cart currency.
     */
    gift_card_amount?: number;
    /**
     * The same gift card amount in the seller's currency.
     */
    gift_card_amount_seller?: number;
};
export namespace MerchantBreakdownItem {
    /**
     * Who ships this merchant's items: the merchant, or the marketplace operator on their behalf. Decided at checkout, and decides who receives the shipping.
     */
    export enum fulfillment_mode {
        MERCHANT = 'merchant',
        OPERATOR = 'operator',
    }
    /**
     * How the shipping was priced: the merchant's own delivery rates, the marketplace operator's rates, a carrier option the shopper chose, the marketplace's flat rate, or free under the marketplace's free-shipping threshold.
     */
    export enum shipping_pricing {
        SELLER_RATE = 'seller_rate',
        OPERATOR_RATE = 'operator_rate',
        CARRIER_RATE = 'carrier_rate',
        FLAT = 'flat',
        FREE = 'free',
    }
}

