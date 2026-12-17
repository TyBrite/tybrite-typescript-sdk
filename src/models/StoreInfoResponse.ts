/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { PickupLocation } from './PickupLocation';
import type { StoreBrand } from './StoreBrand';
import type { StoreProfileSummary } from './StoreProfileSummary';
export type StoreInfoResponse = {
    /**
     * Basic store information (always included)
     */
    store: {
        /**
         * Unique store identifier
         */
        store_id: string;
        /**
         * The agency that serves this store, or null if the store has none.
         * Returned only with the store's secret key or a connected app with store read access.
         * Publishable keys and marketplace lookups omit this field.
         *
         */
        agency_id?: string | null;
        /**
         * Store display name
         */
        name: string;
        /**
         * URL of the store's logo, or null if not set.
         */
        logo_url?: string | null;
        /**
         * The same brand in the forms a storefront needs, keyed by the placement each mark is drawn for. A full-colour lockup is unreadable at favicon size and a dark-ink wordmark disappears on a dark header, so rendering one file everywhere means recolouring or shrinking it. Every variant is optional: this is an empty object when the merchant has supplied none, so it can be indexed without a guard, and `logo_url` remains the primary mark either way. Fall back to `logo_url` for any placement that is absent.
         */
        logo_variants?: Record<string, {
            /**
             * URL of this mark.
             */
            url: string;
            /**
             * The merchant's own guidance for this mark — clear space, backgrounds to avoid — or null if they gave none.
             */
            usage_note?: string | null;
        }>;
        /**
         * The merchant's design system, as a storefront applies it to match the store's identity. Null when the store has no design system or has switched it off; it is never an empty object. Subscribe to the `store.design_system_updated` webhook event to learn when it changes.
         */
        brand?: (StoreBrand | null);
        /**
         * The merchant's shopping assistant: the name and logo a storefront or an assistant shopping the store presents it with, and the merchant's choices for the storefront assistant and its saved conversations (`/v1/agent/me/conversations`). Always present. `name` and `logo_url` are null when the merchant has not set them; the choices carry their defaults when the merchant has not changed them.
         */
        shopping_assistant?: {
            /**
             * The assistant's display name, or null if not set.
             */
            name: string | null;
            /**
             * URL of the assistant's logo, or null if not set.
             */
            logo_url: string | null;
            /**
             * The storefront assistant is switched on. Default false.
             */
            enabled: boolean;
            /**
             * Shoppers who are not signed in may use it, with conversations kept for their guest session. Default false.
             */
            guests: boolean;
            /**
             * Conversations are saved. Default true.
             */
            history: boolean;
            /**
             * Days a signed-in shopper's conversation is kept after its last turn. Default 90.
             */
            retention_days: number;
            /**
             * Days a guest conversation is kept when it is never moved to an account at sign-in. Default 7.
             */
            guest_retention_days: number;
        };
        /**
         * Short description of the store, or null if not set.
         */
        description?: string | null;
        /**
         * Store's public website URL, or null if not set.
         */
        website?: string | null;
        /**
         * Store contact phone number, or null if not set.
         */
        phone?: string | null;
        /**
         * Store contact email, or null if not set.
         */
        email?: string | null;
        /**
         * Store physical or business address, or null if not set.
         */
        address?: string | null;
        /**
         * Store's default currency code (ISO 4217)
         */
        default_currency: string;
        /**
         * List of active currency codes supported by the store
         */
        currencies: Array<string>;
        /**
         * Store timezone (IANA timezone identifier)
         */
        timezone: string;
        /**
         * Store creation timestamp
         */
        created_at: string;
        /**
         * How this store sells, so a storefront can build the right experience:
         * - `retail` — a standard consumer storefront: browse the catalog, add to cart, and pay now
         * at checkout.
         *
         * - `wholesale` — the store sells to business buyers, often on payment terms. A wholesale
         * storefront supports two buying flows: direct checkout, for an approved buyer reordering
         * routine items, and request-for-quote, for negotiated or bespoke orders. Placing a direct
         * order returns a `settlement` — `terms` (a terms invoice was issued and is paid against the
         * invoice) or `pay_now` (complete payment against the returned `order_id`, exactly like a
         * retail order). The server decides which from the buyer's own terms, so a wholesale
         * storefront builds both flows and branches on that response rather than on this field.
         */
        commerce_model: StoreInfoResponse.commerce_model;
        /**
         * Where a wholesale store sits in the supply chain, listed upstream to downstream. This is the store's position; `commerce_model` is how it sells.
         * - `supplier` — supplies raw materials, components, or unbranded goods to other producers.
         * - `manufacturer` — makes the finished products it sells.
         * - `distributor` — an authorised reseller for a brand or manufacturer, usually in set regions.
         * - `wholesaler` — buys in bulk and resells to other businesses.
         * `null` on a retail store, and on a wholesale store that has not stated a position. A buyer uses this to find the right tier of seller — buying direct from a manufacturer and buying from a wholesaler differ in price, minimum order quantity, and lead time.
         */
        vendor_type?: StoreInfoResponse.vendor_type;
        /**
         * How shoppers sign in to this store. A storefront renders its sign-in options from this object.
         */
        auth?: {
            /**
             * Whether a shopper can sign in with an emailed one-time code or link instead of a password. `true` unless the merchant has switched it off. When `false`, `POST /v1/auth/magic-link` and `POST /v1/auth/verify-otp` answer `403 passwordless_disabled`.
             */
            passwordless: boolean;
        };
    };
    /**
     * Catalog overview (optional, included when requested)
     */
    catalog?: {
        /**
         * The delivery kinds the store sells online, counted across its whole live catalogue. A store that sells one kind (most do) can build its checkout around it; `nothing_to_ship` means no product needs a delivery address, so checkout asks only for a billing country and postcode. A mixed catalogue decides per cart from each product's `fulfilment_kind`.
         */
        fulfilment?: {
            kinds?: Array<'shipped' | 'digital' | 'code' | 'event_ticket' | 'service'>;
            /**
             * Online products per delivery kind.
             */
            product_counts?: Record<string, number>;
            /**
             * At least one online product is shipped.
             */
            ships_physical?: boolean;
            /**
             * The store sells online products and none of them is shipped.
             */
            nothing_to_ship?: boolean;
        };
        products?: {
            total?: number;
            has_variants?: number;
            simple_products?: number;
            active?: number;
            inactive?: number;
            featured?: number;
            with_images?: number;
            low_stock?: number;
            /**
             * A small sample of products (at most 10) for context — useful for AI agents and overview screens. This is NOT the full catalog; use the products endpoint to browse all products.
             */
            sample?: Array<{
                id?: string;
                name?: string;
                category?: string | null;
                price?: number | null;
                image?: string | null;
                featured?: boolean;
            }>;
        };
        collections?: {
            total?: number;
            names?: Array<string>;
            /**
             * The store's active collections with their banner images. `image` is the desktop
             * banner (and the fallback for all viewports); `image_mobile` is an optional phone crop.
             *
             */
            list?: Array<{
                id?: string;
                name?: string;
                slug?: string;
                type?: string | null;
                show_on_homepage?: boolean;
                display_priority?: number;
                image?: string | null;
                /**
                 * Optional URL of a short video for this banner (MP4, H.264 with AAC audio). Null when none is set. `image` stays the poster and the fallback, so a storefront that shows only images keeps working unchanged.
                 */
                video?: string | null;
                image_mobile?: string | null;
                /**
                 * Number of active products sold online that belong to the collection, whether or not they are in stock: the same products `GET /v1/product-collections/{id}/items` returns, the rule's live members for an automatic collection. A storefront or assistant that links to collections skips any with a count of 0. Null when the count could not be read.
                 */
                product_count?: number | null;
            }>;
        };
        taxonomy?: {
            categories?: {
                total?: number;
                list?: Array<{
                    id?: string;
                    name?: string;
                    /**
                     * URL-safe identifier for the category, unique within the store.
                     */
                    slug?: string | null;
                    /**
                     * Category image URL, if the merchant set one.
                     */
                    image?: string | null;
                    /**
                     * The standard category this one behaves like. For a standard category it is the category's own name; for a category created for a particular marketplace or reseller it is the closest standard category, which is the reliable key for choosing a storefront style or product-detail layout.
                     */
                    base_category?: string;
                    /**
                     * Products filed DIRECTLY against this category. Excludes products filed under its subcategories, so a category whose products all sit in subcategories reads 0 here.
                     */
                    product_count?: number;
                    /**
                     * Products under this category at any depth, including those filed under its subcategories. This is the figure that matches what `GET /v1/products?category_id=...` returns.
                     */
                    product_count_including_descendants?: number;
                }>;
            };
            subcategories?: {
                total?: number;
                list?: Array<{
                    id?: string;
                    name?: string;
                    /**
                     * URL-safe identifier for the subcategory, unique among subcategories that share its parent.
                     */
                    slug?: string | null;
                    /**
                     * Subcategory image URL, if the merchant set one.
                     */
                    image?: string | null;
                    /**
                     * Name of the top-level category this subcategory belongs to.
                     */
                    category?: string;
                    category_id?: string | null;
                    /**
                     * The parent subcategory's id, or null for a top-level subcategory.
                     */
                    parent_id?: string | null;
                    /**
                     * The parent subcategory's name, or null for a top-level subcategory.
                     */
                    parent_name?: string | null;
                    /**
                     * Ids of this subcategory's direct (one-level-down) child subcategories.
                     */
                    children?: Array<string>;
                    /**
                     * Products filed DIRECTLY against this subcategory, excluding those under its nested children.
                     */
                    product_count?: number;
                    /**
                     * Products under this subcategory at any depth. This is the figure that matches what `GET /v1/products?subcategory_id=...` returns.
                     */
                    product_count_including_descendants?: number;
                }>;
            };
        };
        specifications?: {
            total?: number;
            types?: Array<string>;
        };
        brands?: {
            total?: number;
            list?: Array<string>;
        };
    };
    /**
     * Pricing configuration (optional, included when requested)
     */
    pricing?: {
        has_dynamic_pricing?: boolean;
        features?: {
            customer_tiers?: boolean;
            customer_segments?: boolean;
            volume_discounts?: boolean;
            location_based?: boolean;
            time_based?: boolean;
        };
        customer_tiers?: Array<string>;
        pricing_rules?: {
            total?: number;
            active?: number;
        };
    };
    /**
     * Promotions overview (optional, included when requested)
     */
    promotions?: {
        total?: number;
        active?: number;
        types?: {
            percentage_discount?: number;
            fixed_discount?: number;
            bogo?: number;
            bundle?: number;
            free_shipping?: number;
        };
    };
    /**
     * Payment configuration (optional, included when requested)
     */
    payments?: {
        providers?: Array<string>;
        methods?: Array<{
            name?: string;
            display_name?: string;
            type?: 'manual' | 'redirect' | 'popup' | 'stk_push';
        }>;
    };
    /**
     * How the store delivers and where it offers pickup (optional, included when requested). The flags summarise the rates below: a store with no zones, distance rates or "everywhere else" choice charges nothing for delivery through these rates, so it is `configured: false` and still `delivers`. Exact prices for an address come from `POST /v1/shipping/calculate`.
     */
    shipping?: {
        /**
         * True when the store has any delivery zone, distance rate, or "everywhere else" choice.
         */
        configured?: boolean;
        /**
         * True when the store delivers to at least some addresses.
         */
        delivers?: boolean;
        /**
         * True when an address outside every zone and distance rate is still delivered to — at the "everywhere else" rate, or for nothing when the store has no rates at all.
         */
        delivers_everywhere?: boolean;
        /**
         * True when at least one active location offers in-store pickup.
         */
        offers_pickup?: boolean;
        /**
         * The rate for any address outside the zones and distance rates. Null when the store has not set one. When `refuse` is true the store does not deliver outside its zones and distance rates, and both amounts are null.
         */
        everywhere_else?: any | null;
        /**
         * The store's locations that offer pickup, primary location first. Empty when the store does not offer pickup.
         */
        pickup_locations?: Array<PickupLocation>;
        zones?: {
            /**
             * Number of shipping rules — the combined count of custom delivery zones and distance-based pricing tiers (equals `list.length`).
             */
            total?: number;
            /**
             * The store's active delivery zones and distance-based pricing tiers, each tagged with its `type`.
             */
            list?: Array<{
                name?: string;
                /**
                 * `zone` = a delivery zone; `distance_tier` = a distance-based pricing tier.
                 */
                type?: 'zone' | 'distance_tier';
                /**
                 * `area` = a zone drawn on a map; `region` = a zone covering whole countries or postcode prefixes; `distance` = a distance tier.
                 */
                coverage?: 'area' | 'region' | 'distance';
                /**
                 * The ISO country codes a `region` zone covers. Empty for other entries.
                 */
                countries?: Array<string>;
                delivery_fee?: number;
                free_threshold?: number | null;
            }>;
        };
        /**
         * True when any zone, distance rate or the "everywhere else" rate is free above an order amount.
         */
        has_free_shipping_threshold?: boolean;
        /**
         * The weekdays the store delivers, as used for promised delivery dates.
         */
        delivery_days?: {
            /**
             * `inherit` follows the storefront's opening days and skips its closures; `custom` uses the store's own days.
             */
            mode?: StoreInfoResponse.mode;
            /**
             * The days in effect, 1 (Monday) to 7 (Sunday).
             */
            weekdays?: Array<number>;
        };
    };
    /**
     * CMS content overview (optional, included when requested)
     */
    cms?: {
        posts?: {
            total?: number;
            published?: number;
            draft?: number;
        };
        lookbooks?: {
            total?: number;
            published?: number;
        };
        /**
         * The lead forms a storefront can render. Each `slug` is accepted by `GET /v1/lead-forms/{slug}`, which returns the form's fields and consent text.
         */
        lead_forms?: {
            /**
             * Whether the store collects leads through forms. When false, `list` is empty and the form endpoints answer 404.
             */
            available: boolean;
            /**
             * Published forms in the key's environment, most recently updated first.
             */
            list: Array<{
                slug: string;
                title: string;
                description?: string | null;
                /**
                 * Increases whenever the form's fields or wording change.
                 */
                version: number;
                updated_at: string;
            }>;
        };
    };
    /**
     * Feature flags (optional, included when requested). Each flag is a boolean answering "should the storefront show this capability right now?" — use them to decide which UI to render.
     *
     * **What `true` / `false` mean.** A flag is `true` only when the capability is BOTH available to the store AND has data/config to surface. `false` is deliberately broad — it can mean any of: the store's plan doesn't include the feature, the plan includes it but it isn't set up/has no data yet, or both. A `false` flag therefore does NOT tell you *why* it's off; treat it simply as "don't render this yet."
     *
     * **Two kinds of flag:**
     * - **Plan-gated** — `ai_recommendations`, `semantic_search`, `dynamic_pricing`, `cms`,
     * `lookbooks`, `returns`. `true` requires the store's plan to include the feature AND it to
     * be configured. By plan: Starter includes none of these; Growth adds content
     * pages/lookbooks (`cms`, `lookbooks`) and `returns`; Premium adds smart
     * search & recommendations (`ai_recommendations`, `semantic_search`) and `dynamic_pricing`.
     *
     * - **Data-presence (every plan)** — `multi_currency`, `gift_cards`, `promotions`,
     * `messaging`, `specifications`, `collections`. Not plan-gated at all; `true` simply means
     * the store currently has at least one of that item (e.g. `gift_cards: true` = the store has issued
     * one or more gift cards). `false` means none exist yet, not that the feature is forbidden.
     *
     * - **Shopping assistants** — `agentic_commerce` and `agent_hosted_helpers` describe the Agent
     * API for assistants shopping the store. `agentic_commerce` is `true` on every store;
     * `agent_hosted_helpers` is `true` while the model-backed helper tools can be called.
     *
     *
     * Pass `cache=false` to read the flags as they are at this moment rather than as cached.
     */
    features?: {
        /**
         * Smart recommendations are available (plan-dependent and configured).
         */
        ai_recommendations?: boolean;
        /**
         * Smart search is available (plan-dependent and configured).
         */
        semantic_search?: boolean;
        /**
         * The store sells in more than one currency (it has a second active currency configured).
         */
        multi_currency?: boolean;
        /**
         * Automatic pricing rules are available (plan-dependent and configured).
         */
        dynamic_pricing?: boolean;
        /**
         * The store has issued at least one gift card (data-presence; every plan).
         */
        gift_cards?: boolean;
        /**
         * The store has at least one promotion (data-presence; every plan).
         */
        promotions?: boolean;
        /**
         * The store publishes content pages (plan-dependent and configured).
         */
        cms?: boolean;
        /**
         * The store publishes shoppable lookbooks (plan-dependent and configured).
         */
        lookbooks?: boolean;
        /**
         * The store accepts customer-lodged returns (Settings → General → Returns).
         */
        returns?: boolean;
        /**
         * How many days after delivery a shopper may start a return, counted from the delivery date where the store records one and from the order date otherwise (an in-store sale counts from the day of sale). **`null` means the merchant has stated no period** — say that returns are accepted without naming a window rather than assuming a common default, since no such default exists. Only meaningful while `returns` is true. The window is enforced when a return is lodged, not merely advertised: a request after it is rejected with the date the window closed, so a storefront can show this figure knowing the API agrees with it.
         */
        returns_window_days?: number | null;
        /**
         * The store has at least one customer conversation thread (data-presence; every plan).
         */
        messaging?: boolean;
        /**
         * The store has published product specifications (data-presence; every plan).
         */
        specifications?: boolean;
        /**
         * The store has product collections (storefront catalog groupings) to display.
         */
        collections?: boolean;
        /**
         * The Agent API is available for assistants shopping this store: discovery, quotes, cart drafts and checkout intents. `true` on every store.
         */
        agentic_commerce?: boolean;
        /**
         * The Agent API's hosted helper tools (natural-language interpretation and intent-based cart drafting) can be called right now. When `false`, its status is `unavailable` and the other Agent API tools still work.
         */
        agent_hosted_helpers?: boolean;
        /**
         * The REASON behind each flag above, keyed by the same feature name — so you can tell a feature that's off because the plan excludes it apart from one that's in the plan but has no data yet. Each value is one of: `available` (usable now — the boolean is `true`); `awaiting_data` (entitled/ungated but nothing to show yet — the boolean is `false`, but you can safely **pre-build the UI** and it will light up automatically once data exists); `not_in_plan` (a plan-gated feature the store's plan doesn't include — hide it, an upgrade is required); or `unavailable` (switched off or not ready at the moment; the reason is not disclosed, and the feature may become `available` without any change on the caller's side). Data-presence features (gift_cards, promotions, messaging, specifications, collections) are never `not_in_plan`. `agent_hosted_helpers` is either `available` or `unavailable`.
         */
        feature_status?: Record<string, 'available' | 'awaiting_data' | 'not_in_plan' | 'unavailable'>;
    };
    /**
     * The extra fields this merchant has added to their own records (optional, included when requested), grouped by the kind of record each one describes.
     *
     * **Why this is here rather than on the record.** Reading a product tells you nothing about which of its fields the merchant defined, and a field you have never seen a value for is invisible until some record happens to carry one. This is the shape of the merchant's records, so a storefront or an agent knows in advance what a product, a customer or an order may carry, and can label and format it correctly.
     *
     * **Grouped by entity, because a field is not a store-wide fact.** `fabric` describes a product; `buyer_po` describes an order. A flat list would leave you guessing which records a field applies to.
     *
     * **Public fields only.** A merchant may mark a field private, and private is the default — such a field can hold a cost, a margin or an internal note, so it is omitted entirely here, including its name.
     *
     * Definitions only. A field's VALUE belongs to a record and is returned with that record.
     */
    custom_fields?: {
        entities?: Array<{
            /**
             * The kind of record these fields describe, e.g. `products`, `product_variants`, `customers`, `online_orders`, `returns`, `expenses`.
             */
            entity?: string;
            fields?: Array<{
                /**
                 * The key a value is stored under.
                 */
                name?: string;
                /**
                 * What the merchant called it, for display.
                 */
                label?: string;
                /**
                 * One of `text`, `textarea`, `number`, `boolean`, `select`, `multiselect`, `date`, `json`, `dimensions`, `weight`.
                 */
                type?: string;
                /**
                 * The permitted values. Present on choice fields only.
                 */
                options?: Array<string>;
                /**
                 * The unit a measured field is expressed in. Present when one applies.
                 */
                unit?: string;
            }>;
        }>;
        /**
         * How many public fields the merchant has defined, across every entity.
         */
        total_fields?: number;
    };
    profile?: StoreProfileSummary;
    /**
     * Indicates whether this store is part of a marketplace, so a storefront can adapt its experience accordingly.
     */
    marketplace?: {
        /**
         * The deployment kind this store runs in — `standard` (a store on its own), `marketplace` (inside a marketplace), or `supplier` (a B2B/wholesale deployment).
         */
        mode?: StoreInfoResponse.mode;
        /**
         * Whether marketplace features are available.
         */
        marketplace_enabled?: boolean;
    };
};
export namespace StoreInfoResponse {
    /**
     * How this store sells, so a storefront can build the right experience:
     * - `retail` — a standard consumer storefront: browse the catalog, add to cart, and pay now
     * at checkout.
     *
     * - `wholesale` — the store sells to business buyers, often on payment terms. A wholesale
     * storefront supports two buying flows: direct checkout, for an approved buyer reordering
     * routine items, and request-for-quote, for negotiated or bespoke orders. Placing a direct
     * order returns a `settlement` — `terms` (a terms invoice was issued and is paid against the
     * invoice) or `pay_now` (complete payment against the returned `order_id`, exactly like a
     * retail order). The server decides which from the buyer's own terms, so a wholesale
     * storefront builds both flows and branches on that response rather than on this field.
     */
    export enum commerce_model {
        RETAIL = 'retail',
        WHOLESALE = 'wholesale',
    }
    /**
     * Where a wholesale store sits in the supply chain, listed upstream to downstream. This is the store's position; `commerce_model` is how it sells.
     * - `supplier` — supplies raw materials, components, or unbranded goods to other producers.
     * - `manufacturer` — makes the finished products it sells.
     * - `distributor` — an authorised reseller for a brand or manufacturer, usually in set regions.
     * - `wholesaler` — buys in bulk and resells to other businesses.
     * `null` on a retail store, and on a wholesale store that has not stated a position. A buyer uses this to find the right tier of seller — buying direct from a manufacturer and buying from a wholesaler differ in price, minimum order quantity, and lead time.
     */
    export enum vendor_type {
        SUPPLIER = 'supplier',
        MANUFACTURER = 'manufacturer',
        DISTRIBUTOR = 'distributor',
        WHOLESALER = 'wholesaler',
    }
    /**
     * `inherit` follows the storefront's opening days and skips its closures; `custom` uses the store's own days.
     */
    export enum mode {
        INHERIT = 'inherit',
        CUSTOM = 'custom',
    }
}

