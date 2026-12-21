/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { ProductFulfilment } from './ProductFulfilment';
/**
 * Represents a single product variant with only variant-specific fields.
 * Product-level attributes (name, description, brand, etc.) are NOT duplicated here.
 *
 * **Field Filtering:**
 * Use dot notation to filter variant fields: variants.sku,variants.price,variants.stock
 * This can reduce payload size by excluding non-default fields like last_restocked.
 *
 */
export type ProductVariant = {
    /**
     * Unique variant identifier
     */
    variant_id?: string;
    /**
     * Stock Keeping Unit for this variant
     */
    sku?: string;
    /**
     * The variant's online price in major currency units (369.99 = $369.99), never a whole-number count of cents. It is the in-store price when no online price is set.
     */
    price?: number;
    /**
     * The variant's online sale price in major currency units (349.99 = $349.99). Present only when the sale price is greater than zero and below `price`; null otherwise. A client strikes `price` exactly when `sale_price` is present.
     */
    sale_price?: number | null;
    /**
     * Available stock quantity for this variant
     */
    stock?: number;
    /**
     * Last restock date. Not included by default — request it explicitly with `fields=variants.last_restocked`.
     */
    last_restocked?: string | null;
    /**
     * Variant-specific attributes (e.g., color, size, material)
     */
    variant_attributes?: any | null;
    /**
     * Display name for this variant
     */
    variant_name?: string | null;
    /**
     * Whether this is the default variant
     */
    is_default?: boolean;
    /**
     * The fewest units of this variant one order may hold; null means no minimum. It is the variant's own limit, or the product's when the variant sets none. A cart or order below it is refused with `400 quantity_below_minimum`.
     */
    min_per_order?: number | null;
    /**
     * The most units of this variant one order may hold; null means no maximum. It is the variant's own limit, or the product's when the variant sets none. A cart or order above it is refused with `400 quantity_above_maximum`.
     */
    max_per_order?: number | null;
    /**
     * How this variant is delivered. A variant can differ from its product, for example an event ticket sold beside a shipped souvenir.
     */
    fulfilment_kind?: ProductVariant.fulfilment_kind;
    /**
     * Delivery summary of this variant. Absent when `fulfilment_kind` is `shipped`.
     */
    fulfilment?: ProductFulfilment;
    /**
     * Array of media objects specific to this variant
     */
    media?: Array<{
        id?: string;
        url?: string;
        type?: string;
        position?: number;
        alt_text?: string | null;
        is_primary?: boolean;
    }>;
};
export namespace ProductVariant {
    /**
     * How this variant is delivered. A variant can differ from its product, for example an event ticket sold beside a shipped souvenir.
     */
    export enum fulfilment_kind {
        SHIPPED = 'shipped',
        DIGITAL = 'digital',
        CODE = 'code',
        EVENT_TICKET = 'event_ticket',
        SERVICE = 'service',
    }
}

