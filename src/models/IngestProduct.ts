/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
/**
 * One product (or one variant of a product) in an ingestion feed. Variants of the same
 * product share a `product_group` and each carry their own `sku`.
 *
 */
export type IngestProduct = {
    /**
     * Your unique stock-keeping unit. The identity used for upsert.
     */
    sku: string;
    /**
     * Groups rows into one multi-variant product. Rows sharing a non-empty value become
     * variants of the same product. Omit for a standalone single-variant product.
     *
     */
    product_group?: string;
    /**
     * Product name.
     */
    name: string;
    /**
     * Label for this variant (e.g. a size/colour). Defaults to "Default".
     */
    variant_name?: string;
    description?: string;
    /**
     * **Required.** The category this product belongs to, by name (or its id). The category
     * must already exist in your catalog — categories are not created from a feed (an
     * inactive one is reactivated automatically). A row whose category does not exist is
     * rejected.
     *
     */
    category: string;
    /**
     * Optional subcategory under the category. Unlike categories, **subcategories are
     * created automatically** if they don't exist. Use ` > ` to nest, e.g.
     * `Audio > Headphones > Wireless`.
     *
     */
    subcategory?: string;
    brand?: string;
    /**
     * Public image URL.
     */
    image?: string;
    /**
     * In-store selling price of this variant. Must be greater than 0. It is also the online price when `online_price` is not set.
     */
    price: number;
    /**
     * Online price of this variant. Optional; the variant sells online at `price` when it is omitted. Each variant of a product carries its own online price.
     */
    online_price?: number;
    /**
     * Online sale price of this variant. Optional. It applies only when it is greater than 0 and below the variant's online price; a client strikes the online price exactly when a sale price is present.
     */
    online_sale_price?: number;
    /**
     * Unit cost. Optional.
     */
    cost_price?: number;
    /**
     * On-hand quantity. For a variant tracked by individual barcodes, `stock` is ignored
     * (barcode-tracked stock is derived from scanned units); `threshold` still applies.
     *
     */
    stock?: number;
    /**
     * Low-stock threshold.
     */
    threshold?: number;
    barcode?: string;
    /**
     * Barcode symbology. Common spellings are normalized (e.g. `UPC` → `UPC_A`). Unknown
     * values fall back to `CODE128`.
     *
     */
    barcode_type?: string;
    /**
     * How the product is delivered. Optional: a row that omits it takes the store's default, which is `shipped` unless the store does not offer shipped products, in which case it is the first type the store offers. A row that names a type the store does not offer is rejected for that row. On an update (`upsert_by_sku`) a stated type changes the existing product's type.
     */
    fulfilment_kind?: IngestProduct.fulfilment_kind;
    /**
     * The delivery settings of the product's type, as an object (in CSV or XML, a JSON string of one): a download's files (`asset_ids`, `download_limit`, `link_ttl_minutes`, `access_days`), a code's pool (`pool_id`, `codes_per_unit`), an event ticket's rules (`admits_per_unit`, `valid_from`, `valid_until`, `sale_starts_at`, `sale_ends_at`, `max_per_order`, `capacity_group_id`, `check_in`, `entry_label`) or a service's `confirmation_note`. A setting that does not apply to the type rejects the row. A download without a file, or a code without a pool, is saved but not offered for sale until its settings are complete; the row is listed in `warnings`.
     */
    fulfilment_config?: Record<string, any>;
    /**
     * Whether this variant is sold online. Optional: a new variant is sold online and an existing variant keeps its current setting when the field is omitted.
     */
    variant_sell_online?: boolean;
    /**
     * Whether this variant is sold in store (at the point of sale). Optional: a new variant is sold in store and an existing variant keeps its current setting when the field is omitted.
     */
    variant_sell_in_store?: boolean;
    /**
     * Fewest units of this variant a customer can buy in one order. Optional; must not exceed `max_per_order`. A row with an invalid limit is rejected.
     */
    min_per_order?: number;
    /**
     * Most units of this variant a customer can buy in one order. Optional; must be at least `min_per_order`. A row with an invalid limit is rejected.
     */
    max_per_order?: number;
    /**
     * Name of the variant's first option, for example `Size`. The option columns follow the Shopify CSV shape
     * (`option1_name`, `option1_value` to `option3_name`, `option3_value`) and are stored as the variant's named options.
     * A value with no name takes the name stated by the first row of its `product_group`; a value that still has no name
     * rejects the row.
     *
     */
    option1_name?: string;
    /**
     * Value of the variant's first option, for example `M`. When `variant_name` is omitted the variant is labelled from its option values, such as `M / Red`.
     */
    option1_value?: string;
    /**
     * Name of the variant's second option.
     */
    option2_name?: string;
    /**
     * Value of the variant's second option.
     */
    option2_value?: string;
    /**
     * Name of the variant's third option.
     */
    option3_name?: string;
    /**
     * Value of the variant's third option.
     */
    option3_value?: string;
    /**
     * Whether the product is online. Optional. For a `product_group` the product takes the value of the first row that states it; later rows of the group do not change it. Per-variant availability is set with `variant_sell_online`.
     */
    is_online_enabled?: boolean;
};
export namespace IngestProduct {
    /**
     * How the product is delivered. Optional: a row that omits it takes the store's default, which is `shipped` unless the store does not offer shipped products, in which case it is the first type the store offers. A row that names a type the store does not offer is rejected for that row. On an update (`upsert_by_sku`) a stated type changes the existing product's type.
     */
    export enum fulfilment_kind {
        SHIPPED = 'shipped',
        DIGITAL = 'digital',
        CODE = 'code',
        EVENT_TICKET = 'event_ticket',
        SERVICE = 'service',
    }
}

