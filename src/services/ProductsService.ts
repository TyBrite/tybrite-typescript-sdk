/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { CustomFieldValue } from '../models/CustomFieldValue';
import type { Product } from '../models/Product';
import type { ProductCollection } from '../models/ProductCollection';
import type { CancelablePromise } from '../core/CancelablePromise';
import type { BaseHttpRequest } from '../core/BaseHttpRequest';
export class ProductsService {
    constructor(public readonly httpRequest: BaseHttpRequest) {}
    /**
     * List products with filtering and pagination
     * Retrieve a paginated list of products with support for filtering, search, and field selection.
     *
     * **Response Structure:**
     * Returns flat structure with default variant data only (no variants array). This keeps payloads
     * small for fast catalog browsing. Use the `has_variants` flag to determine if a detail fetch
     * is needed to show variant options.
     *
     * **Currency:** All prices returned in store's default currency. For multi-currency support with
     * geographic detection, use the `/v1/prices/products` endpoint instead.
     *
     * **Delivery kinds:** Every product and variant carries `fulfilment_kind` (`shipped`, `digital`,
     * `code`, `event_ticket` or `service`). A variant that is not shipped also carries a `fulfilment`
     * object with its public terms of sale; on an event ticket these include the sale window, the
     * entry window, `max_per_order` and `available`, the number of units that can still be bought
     * (`null` when unlimited). A listed product shows the default variant's kind and summary. A
     * response that carries a limited `available` figure is cached for seconds rather than minutes.
     *
     * **Prices:** Each variant carries an online price, and optionally an online sale price. A variant
     * without an online price sells at its in-store price. `price` is the variant's online price.
     * `sale_price` is its online sale price and is present only when it is greater than zero and below
     * `price`; a client strikes `price` exactly when `sale_price` is present. A listed product shows the
     * `price` and `sale_price` of its lowest-priced variant, where a variant's price is its `sale_price`
     * when present and its `price` otherwise. The in-store price is not returned.
     *
     * **Marketplace:** When called with a marketplace operator key, this returns products aggregated
     * across all merchants in the marketplace rather than a single store's catalog. With a marketplace
     * operator key, pass `?store_id=<merchant>` to narrow results to a single merchant. Responses are
     * cursor-paginated; pass the returned `next_cursor` as `?cursor=` for the next page.
     *
     * **Filtering, sorting and totals:** `min_price` and `max_price` bound the price, `spec[<field>]`
     * filters on specification values, `sort` orders the list by price or recency, and `include_total=true`
     * adds the exact number of matching products to `pagination`. Every filter combines with `search`,
     * `brand`, `category_id` and `subcategory_id` and with the single `cursor`. Use
     * `GET /v1/products/facets` to list the values a shopper can filter by, with a count for each.
     * With a marketplace operator key, `min_price`, `max_price`, `sort` and `include_total` apply to the
     * marketplace's combined catalogue, priced at each product's default variant (its sale price when one is set);
     * `brand` and `spec[...]` are not available there and return `400` (`GET /v1/brands` and
     * `GET /v1/products/facets` list the marketplace's brands and filter values). None of these parameters combine
     * with `personalize` or `b2b`; those requests return `400`.
     *
     * **Variant options.** On a marketplace listing each product carries `variant_options`: every attribute its
     * variants differ by (for example size or colour) with the values on offer, so a grid can show swatches without
     * a call per product. A colour attribute lists `{ value, hex }` pairs.
     *
     * **Performance:**
     * - Default variant data included at root level (price, stock, sku)
     * - No variants array (50-70% smaller than detail endpoints)
     * - Perfect for product listing pages and search results
     *
     *
     * @returns any Successfully retrieved products with pagination metadata.
     *
     * **Response Structure:**
     * - `products`: Array of product objects (filtered by requested fields if specified)
     * - `pagination`: Pagination metadata with cursor information
     *
     * **Pagination Metadata:**
     * - `limit`: Number of products requested per page
     * - `next_cursor`: Cursor for the next page (null if no more pages)
     * - `has_more`: Boolean indicating if more products are available
     *
     * **SDK Usage:**
     *
     * @throws ApiError
     */
    public listProducts({
        search,
        brand,
        categoryId,
        subcategoryId,
        minPrice,
        maxPrice,
        sort,
        includeTotal,
        spec,
        limit = 50,
        cursor,
        fields,
        full,
        storeId,
        personalize,
        b2B,
        xAuthToken,
        xExternalAuth,
        xIdpToken,
    }: {
        /**
         * Search products by name or SKU using case-insensitive partial matching.
         *
         * **Search Behavior:**
         * - Searches both product name and SKU fields
         * - Case-insensitive matching
         * - Partial matches supported (e.g., "iphone" matches "iPhone 15 Pro")
         * - When no name or SKU contains the text (and no `sort`, price or specification filter is set), the
         * text is read the way the store's search reads it (`searchProducts`, Understanding): words that carry
         * no product meaning are set aside, the rest are matched against names, brands, categories,
         * subcategories, SKUs and tags with the store's synonyms, and the products of a collection the text
         * names are included. `search=best products for summer` lists the summer range.
         *
         * **Examples:**
         * - `search=macbook` - Matches "MacBook Pro", "MacBook Air", "macbook-case"
         * - `search=APP-MBP` - Matches SKU "APP-MBP-13", "APP-MBP-14"
         * - `search=watch` - Matches "Apple Watch", "Smart Watch", "Watch Band"
         *
         * **SDK Usage:**
         *
         */
        search?: string,
        /**
         * Filter products to a single brand (case-insensitive exact match). Use this to build a
         * brand landing page — pair it with `GET /v1/brands` to render a "shop by brand" row, then
         * pass the chosen brand here to list that brand's products. Not supported with a marketplace
         * operator key: the request is refused with `400 invalid_request`.
         *
         */
        brand?: string,
        /**
         * Filter products by category UUID. Use this to build category-specific product pages.
         *
         * **Covers descendants.** A category matches products filed directly against it AND
         * products filed under any of its subcategories, at any depth, so a category page shows
         * everything beneath it rather than only what was filed at the top level.
         *
         * **Accepts several ids.** Repeat the parameter (`category_id=a&category_id=b`), bracket
         * it (`category_id[]=a&category_id[]=b`), or comma-separate it (`category_id=a,b`).
         * Passing several ids in one request keeps a single pagination cursor valid across the
         * whole set; issuing one request per category gives separate cursors that cannot be
         * combined into a coherent page 2.
         *
         * **Validation:**
         * - Each value must be a valid UUID
         * - An id that matches nothing returns an empty result rather than an error
         *
         * **Combine with subcategory_id** to narrow further — both filters must match.
         *
         * **Related:** Use `GET /v1/categories` to retrieve available categories.
         *
         */
        categoryId?: string,
        /**
         * Filter products by subcategory UUID for more granular filtering.
         *
         * **Covers descendants.** A subcategory matches products filed against it and against
         * every nested subcategory beneath it, so browsing a parent surfaces its children's
         * products too.
         *
         * **Accepts several ids**, in the same three forms as `category_id`.
         *
         * **Validation:**
         * - Each value must be a valid UUID
         * - An id that matches nothing returns an empty result rather than an error
         *
         * **Hierarchical Filtering:**
         * - Can be used alone or combined with category_id
         * - When combined, both filters must match
         *
         * **Related:** Use `GET /v1/subcategories?category_id=...` to retrieve the subcategories of a category.
         *
         */
        subcategoryId?: string,
        /**
         * Lowest price to include, as a decimal in the store's currency (for example `19.99`).
         *
         * A product's price for this filter is the price of its lowest-priced active variant: the
         * variant's online sale price when one applies, otherwise its online price. This is the same
         * price the list shows, sorts by and reports in the facets range. A product with no price is
         * excluded whenever `min_price` or `max_price` is set.
         *
         * Must be a non-negative number with at most four decimal places, and no greater than
         * `max_price`; anything else returns `400`.
         *
         */
        minPrice?: string,
        /**
         * Highest price to include, as a decimal in the store's currency. Priced the same way as
         * `min_price`. Must be a non-negative number with at most four decimal places.
         *
         */
        maxPrice?: string,
        /**
         * Order of the list.
         *
         * - `featured` (default): the store's standard order.
         * - `price_asc`: lowest price first, by the product's lowest-priced variant.
         * - `price_desc`: highest price first, by the product's lowest-priced variant.
         * - `newest`: most recently created first.
         *
         * Products without a price come last in both price orders, and ties are broken by product id,
         * so a product appears exactly once across pages. A `cursor` is valid only with the `sort` and
         * filters of the request that returned it.
         *
         */
        sort?: 'featured' | 'price_asc' | 'price_desc' | 'newest',
        /**
         * When `true`, `pagination.total` carries the exact number of products that match the current
         * filters, independent of the page and the cursor. It is omitted otherwise.
         *
         */
        includeTotal?: boolean,
        /**
         * Filter by specification value with `spec[<field>]=<value>`, for example
         * `spec[color]=Black&spec[material]=Cotton`.
         *
         * - Repeat a field to accept several values: `spec[color]=Black&spec[color]=Navy` matches
         * products whose `color` is Black or Navy.
         * - Different fields must all match.
         * - Matching is case-insensitive and exact. A product matches when any of its published
         * specifications holds the value, including as one entry of a multi-value field.
         *
         * At most 10 fields, 10 values per field and 100 characters per value. A field name is 1 to 100
         * letters, digits, underscores or hyphens. Field names and values are listed by
         * `GET /v1/products/facets`.
         *
         */
        spec?: Record<string, Array<string>>,
        /**
         * Maximum number of products to return per page.
         *
         * **Validation:**
         * - Minimum: 1
         * - Maximum: 200
         * - Default: 50
         *
         * **Pagination Strategy:**
         * - Use with `cursor` for cursor-based pagination
         * - Smaller limits (10-20) for mobile apps
         * - Larger limits (50-100) for desktop web
         *
         * **Performance Impact:**
         * - Larger limits increase response size and serialization time
         * - Field filtering recommended for limits >50
         *
         * **Examples:**
         * - `limit=20` - Mobile app product grid (4x5)
         * - `limit=24` - Desktop product grid (4x6)
         * - `limit=100` - Bulk data sync
         *
         * **SDK Usage:**
         *
         */
        limit?: number,
        /**
         * Cursor for pagination. Use the `next_cursor` value from the previous response to fetch the next page.
         *
         * **Cursor-Based Pagination:**
         * - Consistent results even when data changes between requests
         * - Ideal for infinite scroll and real-time data
         *
         * **Example Pagination:**
         *
         * **Cursor Format:**
         * - Opaque string (do not parse or modify)
         * - Valid only for the `sort` and filters of the request that returned it; a cursor used with
         * a different sort or different filters returns `400`
         *
         */
        cursor?: string,
        /**
         * Comma-separated list of fields to include in the response. This is a powerful bandwidth optimization feature that can reduce response size by 50-90%.
         *
         * **Allowed Fields:**
         * - **Core:** `id` (alias of `product_id`), `product_id`, `variant_id`, `name`, `sku`, `description`
         * - **Pricing:** `price`, `sale_price`, `display_currency`, `currency_symbol`
         * - **Inventory:** `stock`, `last_restocked` (`last_restocked` is not in the default response — request it explicitly)
         * - **Media:** `media`, `thumbnail_url`
         * - **SEO:** `product_slug`, `seo_title`, `seo_description`, `seo_keywords`
         * - **Taxonomy:** `category_id`, `category_name`, `subcategory_id`, `subcategory_name`
         * - **Metadata:** `brand`, `featured`, `featured_order`, `tags`, `is_active`
         * - **Nested:** `attributes.*`, `shipping_info.*`, `variant_attributes.*`
         * - **Timestamps:** `created_at`, `updated_at`
         * - **Flags:** `has_variants`
         * - **Delivery:** `fulfilment_kind`, `fulfilment`, `fulfilment.*`, `preorder_ship_date`
         * - **Reviews:** `average_rating`, `review_count` (list only)
         *
         * **Bandwidth Savings:**
         * - Full product: ~2-5KB per product
         * - Filtered (name,price,stock): ~200-500 bytes per product
         * - **Reduction: 50-90% bandwidth savings**
         *
         * **Examples:**
         * - `fields=name,price,stock` - Minimal product card
         * - `fields=product_id,name,sku,price,category_name` - Product grid
         * - `fields=name,description,price,media,attributes.*` - Product detail page
         *
         * **Nested Fields:**
         *
         * **Validation:**
         * - Invalid field names return 400 error with helpful message
         * - Wildcard syntax (`attributes.*`) allows any nested field
         *
         * **Performance Impact:**
         * - Reduces JSON serialization time
         * - Reduces network transfer time
         * - Reduces client-side parsing time
         * - **Recommended for mobile apps and high-traffic endpoints**
         *
         */
        fields?: string,
        /**
         * By default the product **list** returns a lean payload optimized for catalog grids —
         * identity, price, thumbnail, taxonomy, flags and the review rating — and omits heavy fields that a list view
         * rarely needs: the long-form `description`, the SEO block (`seo_title`/`seo_description`/`seo_keywords`),
         * raw `attributes`/`shipping_info`, and the full `media` arrays. Those are always available on the
         * single-product detail endpoints (`GET /v1/products/{id}`, `GET /v1/products/by-slug/{slug}`),
         * or you can request exactly the fields you want with `fields=` (which overrides this trimming).
         *
         * Set `full=true` to return the complete product object for every row in the list (the
         * pre-trim shape). Use it only when you genuinely need the heavy fields in a list context;
         * it materially increases the response size.
         *
         */
        full?: boolean,
        /**
         * Marketplace operator key only. Narrow the aggregated marketplace catalog to a single
         * merchant's products — the "shop page" for one merchant. Ignored when using a single-store key.
         *
         */
        storeId?: string,
        /**
         * When `true` and the request is made on behalf of a signed-in customer (identify the
         * shopper with any of `x-auth-token`, `x-external-auth`, or `x-idp-token`), the returned page is ordered by how
         * closely each product matches that shopper's preferences, with the default name order
         * as the tiebreak. Without a customer session, or for a shopper with no preference
         * signal yet, the order is unchanged.
         *
         */
        personalize?: boolean,
        /**
         * When `true` and the request is made on behalf of a signed-in wholesale buyer (identify
         * them with any of `x-auth-token`, `x-external-auth`, or `x-idp-token`), each product is
         * priced against that buyer's own agreement rather than at the shelf price, and the page is
         * narrowed to the range they are allowed to order from.
         *
         * Each priced item carries `price`, `currency`, `moq` (the minimum quantity that may be
         * ordered), `pack_size`, and `price_source` — which of the buyer's arrangements set the
         * price: `assigned` (a list assigned to them), `group` (their customer tier), `default`
         * (the store's standard wholesale list), or `retail_fallback` (nothing wholesale was agreed
         * for that line, so the shelf price applies).
         *
         * A request without a buyer credential, or from a customer who is not a wholesale buyer on
         * this store, returns the store's standard listing — list prices and the full range,
         * unnarrowed. The request is not refused.
         *
         * Responses on this path are not cached, because they are specific to one buyer. Ordinary
         * retail reads are unaffected.
         *
         */
        b2B?: boolean,
        /**
         * Galactic Core customer session access_token, used with `personalize=true` or `b2b=true` to identify the shopper. Provide at most one of `x-auth-token`, `x-external-auth` or `x-idp-token`. Without a valid credential the list is returned unpersonalised.
         */
        xAuthToken?: string,
        /**
         * Bring-your-own-auth assertion identifying the shopper for `personalize=true` or `b2b=true`. Provide at most one of `x-auth-token`, `x-external-auth` or `x-idp-token`. Without a valid credential the list is returned unpersonalised.
         */
        xExternalAuth?: string,
        /**
         * A raw token from the store's own identity provider, verified by the store's configured Auth verifier, identifying the shopper for `personalize=true` or `b2b=true`. Provide at most one of `x-auth-token`, `x-external-auth` or `x-idp-token`. Without a valid credential the list is returned unpersonalised.
         */
        xIdpToken?: string,
    }): CancelablePromise<{
        products?: Array<Product>;
        pagination?: {
            /**
             * Number of products per page
             */
            limit?: number;
            /**
             * Cursor for the next page (null if no more pages)
             */
            next_cursor?: string | null;
            /**
             * Whether more products are available
             */
            has_more?: boolean;
            /**
             * Exact number of products matching the current filters. Present only when
             * `include_total=true`.
             *
             */
            total?: number;
        };
    }> {
        return this.httpRequest.request({
            method: 'GET',
            url: '/v1/products',
            headers: {
                'x-auth-token': xAuthToken,
                'x-external-auth': xExternalAuth,
                'x-idp-token': xIdpToken,
            },
            query: {
                'search': search,
                'brand': brand,
                'category_id': categoryId,
                'subcategory_id': subcategoryId,
                'min_price': minPrice,
                'max_price': maxPrice,
                'sort': sort,
                'include_total': includeTotal,
                'spec': spec,
                'limit': limit,
                'cursor': cursor,
                'fields': fields,
                'full': full,
                'store_id': storeId,
                'personalize': personalize,
                'b2b': b2B,
            },
            errors: {
                400: `\`invalid_request\` when a \`category_id\` or \`subcategory_id\` value is not a UUID (a typo is refused rather than answered with an empty list), or when a price, \`sort\`, \`include_total\` or \`spec[...]\` value is not valid, or a listing filter is combined with a marketplace operator key, \`personalize\` or \`b2b\`.`,
                401: `Authentication failed - invalid or missing API key`,
                402: `The store's subscription is not active, or the store is deactivated. Every API-keyed request for that store answers \`402\` with \`subscription_expired\` until the subscription is renewed.`,
                403: `Insufficient permissions for this key. A GC Connect key that was not granted the operation's scope (for example \`agent:read\` or \`orders:write\`) receives \`insufficient_scope\`, and the message names the scope. A request that needs a secret key (a publishable key on a write, whatever scopes it holds), or a marketplace operator key calling a single-store operation, receives \`forbidden\`. A store whose plan does not include the feature the route belongs to receives \`feature_not_available\`, whatever the key. A publishable key limited to the products that carry any of its tags receives \`out_of_scope\` for a product, variant, promotion, review or quote line outside its slice, and \`endpoint_not_allowed\` on a route that has no slice behaviour. A request that identifies a customer (\`x-auth-token\`, \`x-external-auth\` or \`x-idp-token\`) whose account has been closed receives \`account_closed\`.`,
                429: `Too many requests. Three distinct \`429\` codes: \`rate_limited\` (an abuse throttle — too many requests too fast; carries an \`X-RateLimit-Scope: abuse\` header and is NOT counted against your monthly quota), \`guest_limit_reached\` (the same per-address throttle, answered to a guest, a request with no shopper credential, whose per-address hourly budget at this store is lower than a signed-in shopper's) and \`quota_exceeded\` (your plan's monthly request allowance is reached).
                \`guest_limit_reached\` carries \`details\`: \`scope\` is \`guest\`, \`bucket\` is \`browse\`, \`limit\` is the guest budget, \`window_seconds\` is \`3600\`, \`remaining\` is \`0\`, \`reset\` and \`retry_after\` say when the hour ends, \`signed_in_limit\` is the signed-in shopper's budget and \`sign_in_raises_limit\` is \`true\`. A storefront shows its sign-in prompt for this code. A signed-in shopper, and a guest whose budget is not lower than the signed-in one, get \`rate_limited\`.
                On a throttle refusal (\`rate_limited\`, \`guest_limit_reached\`) \`X-RateLimit-Limit\`, \`X-RateLimit-Remaining\` and \`X-RateLimit-Reset\` describe the window that refused the request (the hour, the day or the per-address hour) and \`Retry-After\` is the time until it ends. On \`quota_exceeded\` they describe the monthly allowance.`,
                500: `Internal server error. A 5xx response never carries \`details\`.`,
            },
        });
    }
    /**
     * List brands
     * Return the distinct brands in the catalog, each with the number of products under it,
     * sorted by product count (most products first). Use this to build brand navigation — for
     * example a "featured brands" row after the hero — then pass a chosen brand to
     * `GET /v1/products?brand=<brand>` to list that brand's products.
     *
     * Brands come from each product's `brand` field; products with no brand are omitted. On a
     * marketplace operator key the brands are aggregated across all active merchants (pass
     * `store_id` to scope to one merchant).
     *
     * @returns any The store's distinct brands with product counts.
     * @throws ApiError
     */
    public listBrands({
        storeId,
    }: {
        /**
         * Operator scope only — narrow the brand list to a single merchant's catalog.
         */
        storeId?: string,
    }): CancelablePromise<{
        brands?: Array<{
            brand?: string;
            product_count?: number;
        }>;
        total?: number;
    }> {
        return this.httpRequest.request({
            method: 'GET',
            url: '/v1/brands',
            query: {
                'store_id': storeId,
            },
            errors: {
                401: `Authentication failed - invalid or missing API key`,
                402: `The store's subscription is not active, or the store is deactivated. Every API-keyed request for that store answers \`402\` with \`subscription_expired\` until the subscription is renewed.`,
                403: `Insufficient permissions for this key. A GC Connect key that was not granted the operation's scope (for example \`agent:read\` or \`orders:write\`) receives \`insufficient_scope\`, and the message names the scope. A request that needs a secret key (a publishable key on a write, whatever scopes it holds), or a marketplace operator key calling a single-store operation, receives \`forbidden\`. A store whose plan does not include the feature the route belongs to receives \`feature_not_available\`, whatever the key. A publishable key limited to the products that carry any of its tags receives \`out_of_scope\` for a product, variant, promotion, review or quote line outside its slice, and \`endpoint_not_allowed\` on a route that has no slice behaviour.`,
                429: `Too many requests. Three distinct \`429\` codes: \`rate_limited\` (an abuse throttle — too many requests too fast; carries an \`X-RateLimit-Scope: abuse\` header and is NOT counted against your monthly quota), \`guest_limit_reached\` (the same per-address throttle, answered to a guest, a request with no shopper credential, whose per-address hourly budget at this store is lower than a signed-in shopper's) and \`quota_exceeded\` (your plan's monthly request allowance is reached).
                \`guest_limit_reached\` carries \`details\`: \`scope\` is \`guest\`, \`bucket\` is \`browse\`, \`limit\` is the guest budget, \`window_seconds\` is \`3600\`, \`remaining\` is \`0\`, \`reset\` and \`retry_after\` say when the hour ends, \`signed_in_limit\` is the signed-in shopper's budget and \`sign_in_raises_limit\` is \`true\`. A storefront shows its sign-in prompt for this code. A signed-in shopper, and a guest whose budget is not lower than the signed-in one, get \`rate_limited\`.
                On a throttle refusal (\`rate_limited\`, \`guest_limit_reached\`) \`X-RateLimit-Limit\`, \`X-RateLimit-Remaining\` and \`X-RateLimit-Reset\` describe the window that refused the request (the hour, the day or the per-address hour) and \`Retry-After\` is the time until it ends. On \`quota_exceeded\` they describe the monthly allowance.`,
                500: `Internal server error. A 5xx response never carries \`details\`.`,
            },
        });
    }
    /**
     * List the values a product list can be filtered by
     * Return, for the products the given filters match, how many products carry each brand, category,
     * subcategory and specification value, together with the lowest and highest price. Use it to build
     * the filter panel beside a product list: each value can be passed back to `GET /v1/products`
     * (`brand`, `category_id`, `subcategory_id`, `spec[<field>]`).
     *
     * Accepts the filters of `GET /v1/products` (`search`, `brand`, `category_id`, `subcategory_id`,
     * `min_price`, `max_price`, `spec[<field>]`) and counts the products that match all of them. It has no
     * cursor, sort or page size; those parameters are ignored.
     *
     * **Limits.** Each list holds at most 20 values, ordered by count (highest first) then name;
     * `truncated` is `true` when more values exist than are returned. At most 20 specification fields are
     * returned.
     *
     * **Specification fields.** A field is listed when one of the store's specification templates defines
     * it as a text, select, multiselect or boolean field and a matching product has a value for it. A text
     * field with more than 50 distinct values is treated as an identifier and is not listed.
     *
     * **Price.** `price.min` and `price.max` are the lowest and highest product prices, in the store's
     * currency (`display_currency`); both are `null` when nothing matches. A product's price is that of its
     * lowest-priced variant, sale included, the same price `min_price`, `max_price` and `sort` use.
     *
     * **Marketplace.** With a marketplace operator key the counts cover the marketplace's combined catalogue, with
     * the same `search`, `category_id`, `subcategory_id` and `store_id` filters as its listing, and the response adds
     * `merchants` (each merchant with its count) and `attributes` (the values of each variant attribute, such as size
     * or colour, counted per product); `specs` is empty, and `brand`, `min_price`, `max_price`, `sort`,
     * `include_total` and `spec[...]` return `400`. A product's price is its default variant's (sale included).
     *
     * @returns any Value counts for the products the filters match.
     * @throws ApiError
     */
    public listProductFacets({
        search,
        brand,
        storeId,
        categoryId,
        subcategoryId,
        minPrice,
        maxPrice,
        spec,
    }: {
        /**
         * Count only products whose name or SKU contains this text (case-insensitive).
         */
        search?: string,
        /**
         * Count only products of one brand (case-insensitive exact match).
         */
        brand?: string,
        /**
         * Marketplace operator key only. Counts only the products of this merchant.
         */
        storeId?: string,
        /**
         * Count only products in this category or any of its subcategories. Accepts several ids, in the
         * same forms as `GET /v1/products`.
         *
         */
        categoryId?: string,
        /**
         * Count only products in this subcategory or any nested subcategory. Accepts several ids, in the
         * same forms as `GET /v1/products`.
         *
         */
        subcategoryId?: string,
        /**
         * Lowest price to include, as a decimal in the store's currency. Same rules as `GET /v1/products`.
         */
        minPrice?: string,
        /**
         * Highest price to include, as a decimal in the store's currency. Same rules as `GET /v1/products`.
         */
        maxPrice?: string,
        /**
         * Specification filter, `spec[<field>]=<value>`; repeat a field for alternatives. Same rules as
         * `GET /v1/products`.
         *
         */
        spec?: Record<string, Array<string>>,
    }): CancelablePromise<{
        /**
         * Number of products the filters match.
         */
        total: number;
        price: {
            /**
             * Lowest product price among the matching products.
             */
            min: number | null;
            /**
             * Highest product price among the matching products.
             */
            max: number | null;
        };
        brands: {
            values: Array<{
                value: string;
                /**
                 * Matching products with this brand.
                 */
                count: number;
            }>;
            /**
             * Whether more values exist than are listed.
             */
            truncated: boolean;
        };
        categories: {
            values: Array<{
                id: string;
                name: string;
                count: number;
            }>;
            truncated: boolean;
        };
        subcategories: {
            values: Array<{
                id: string;
                name: string;
                count: number;
            }>;
            truncated: boolean;
        };
        /**
         * Marketplace operator key only. Each merchant with the number of matching products it sells.
         */
        merchants?: {
            values?: Array<{
                id?: string;
                name?: string;
                count?: number;
            }>;
            truncated?: boolean;
        };
        /**
         * Marketplace operator key only. The variant attributes (such as size or colour) the matching products carry, each value with the number of products offering it; at most 10 attributes.
         */
        attributes?: Array<{
            name?: string;
            values?: Array<{
                value?: string;
                count?: number;
            }>;
            truncated?: boolean;
        }>;
        /**
         * Specification fields with the values the matching products carry, at most 20 fields.
         */
        specs: Array<{
            /**
             * The name to pass as `spec[<field>]`.
             */
            field: string;
            label: string;
            type: 'text' | 'select' | 'multiselect' | 'boolean';
            values: Array<{
                value: string;
                /**
                 * Matching products with this value.
                 */
                count: number;
            }>;
            truncated: boolean;
        }>;
        display_currency: string;
        currency_symbol: string;
    }> {
        return this.httpRequest.request({
            method: 'GET',
            url: '/v1/products/facets',
            query: {
                'search': search,
                'brand': brand,
                'store_id': storeId,
                'category_id': categoryId,
                'subcategory_id': subcategoryId,
                'min_price': minPrice,
                'max_price': maxPrice,
                'spec': spec,
            },
            errors: {
                400: `\`invalid_request\` when a \`category_id\` or \`subcategory_id\` value is not a UUID, or when a listing parameter is not valid.`,
                401: `Authentication failed - invalid or missing API key`,
                402: `The store's subscription is not active, or the store is deactivated. Every API-keyed request for that store answers \`402\` with \`subscription_expired\` until the subscription is renewed.`,
                403: `Insufficient permissions for this key. A GC Connect key that was not granted the operation's scope (for example \`agent:read\` or \`orders:write\`) receives \`insufficient_scope\`, and the message names the scope. A request that needs a secret key (a publishable key on a write, whatever scopes it holds), or a marketplace operator key calling a single-store operation, receives \`forbidden\`. A store whose plan does not include the feature the route belongs to receives \`feature_not_available\`, whatever the key. A publishable key limited to the products that carry any of its tags receives \`out_of_scope\` for a product, variant, promotion, review or quote line outside its slice, and \`endpoint_not_allowed\` on a route that has no slice behaviour.`,
                429: `Too many requests. Three distinct \`429\` codes: \`rate_limited\` (an abuse throttle — too many requests too fast; carries an \`X-RateLimit-Scope: abuse\` header and is NOT counted against your monthly quota), \`guest_limit_reached\` (the same per-address throttle, answered to a guest, a request with no shopper credential, whose per-address hourly budget at this store is lower than a signed-in shopper's) and \`quota_exceeded\` (your plan's monthly request allowance is reached).
                \`guest_limit_reached\` carries \`details\`: \`scope\` is \`guest\`, \`bucket\` is \`browse\`, \`limit\` is the guest budget, \`window_seconds\` is \`3600\`, \`remaining\` is \`0\`, \`reset\` and \`retry_after\` say when the hour ends, \`signed_in_limit\` is the signed-in shopper's budget and \`sign_in_raises_limit\` is \`true\`. A storefront shows its sign-in prompt for this code. A signed-in shopper, and a guest whose budget is not lower than the signed-in one, get \`rate_limited\`.
                On a throttle refusal (\`rate_limited\`, \`guest_limit_reached\`) \`X-RateLimit-Limit\`, \`X-RateLimit-Remaining\` and \`X-RateLimit-Reset\` describe the window that refused the request (the hour, the day or the per-address hour) and \`Retry-After\` is the time until it ends. On \`quota_exceeded\` they describe the monthly allowance.`,
                500: `Internal server error. A 5xx response never carries \`details\`.`,
            },
        });
    }
    /**
     * Get product by ID or variant ID
     * Retrieve complete details for a single product using either its product ID or variant ID.
     *
     * **Prices:** each variant's `price` is its online price (its in-store price when no online price is
     * set) and `sale_price` is its online sale price, present only when it is greater than zero and below
     * `price`; a client strikes `price` exactly when `sale_price` is present. `price_range` is the lowest
     * and highest price a shopper pays across the variants, where a variant's price is its `sale_price`
     * when present and its `price` otherwise. The in-store price is not returned.
     *
     * **Response Structure:**
     * - **Simple products (no variants):** Flat structure with all data at root level
     * - **Multi-variant products:** Hierarchical structure with:
     * - Product-level data at root (name, description, brand, media, etc.)
     * - Aggregate data (total_stock, price_range from each variant's effective price)
     * - Clean variants array with only variant-specific fields (no redundancy)
     *
     * **Field Filtering:**
     * Supports both root-level and nested variant filtering:
     * - Root filtering: ~ 38% bandwidth reduction
     * - Nested filtering: ~ 52% bandwidth reduction
     * - Example: `fields=name,price_range,variants.sku,variants.price,variants.stock`
     *
     * **Delivery kinds:** `fulfilment_kind` states how the product is delivered. Each variant also
     * carries its own `fulfilment_kind`, and a variant that is not shipped carries a `fulfilment`
     * object with its public terms of sale. On an event ticket these are the sale window
     * (`sale_starts_at`, `sale_ends_at`), the entry window (`valid_from`, `valid_until`),
     * `admits_per_unit`, `group_mode`, `max_per_order`, `entry_label`, `check_in` and `available`,
     * the number of units that can still be bought (`null` when unlimited; omitted when it could not
     * be read). A response that carries a limited `available` figure is cached for seconds rather
     * than minutes, and checkout re-checks the figure.
     *
     * **Currency:** Prices returned in store's default currency. For multi-currency support with
     * geographic detection, use the `/v1/prices/products/{id}` endpoint instead.
     *
     *
     * @returns Product Successfully retrieved product with complete details.
     *
     * **Response Structure:**
     *
     * **For Simple Products (has_variants=false):**
     * Returns flat structure with all data at root level:
     * - All product fields (name, description, brand, media, etc.)
     * - All variant fields (variant_id, sku, price, stock, etc.)
     * - No variants array
     *
     * **For Multi-Variant Products (has_variants=true):**
     * Returns hierarchical structure:
     * - Product-level fields at root (name, description, brand, media, etc.)
     * - Aggregate data: total_stock, price_range (the lowest and highest variant price, sale included)
     * - Flags: has_variants=true, variant_count
     * - Clean variants array with only variant-specific fields:
     * - variant_id, sku, price, sale_price
     * - stock (last_restocked available via fields=variants.last_restocked)
     * - variant_attributes (color + color_hex, size, etc.)
     * - variant_name, is_default
     *
     * **Field Filtering:**
     * - Root-level: Exclude unnecessary fields (~ 38% reduction)
     * - Nested: Filter variant fields using dot notation (~ 52% reduction)
     * - Example: `fields=name,price_range,variants.sku,variants.price,variants.stock`
     *
     * **SDK Usage:**
     *
     * @throws ApiError
     */
    public getProduct({
        id = '715b8c10-eb11-4289-8c0e-2966e78cf9a5',
        fields,
    }: {
        /**
         * Product ID or Variant ID. This endpoint accepts both types of IDs, providing flexible product retrieval.
         *
         * **Accepted ID Types:**
         * - **Product ID**: The main product identifier (e.g., `715b8c10-eb11-4289-8c0e-2966e78cf9a5`)
         * - **Variant ID**: A specific variant identifier (e.g., `15ca5a86-4b1b-47c3-8762-a1aa43941565`)
         *
         * **Why This Matters:**
         * - Simplifies API usage - no need to know if you have a product or variant ID
         * - Useful for barcode scanning where you might have variant IDs
         * - Consistent behavior regardless of ID type
         *
         * **Validation:**
         * - Must be a valid UUID format
         * - Must exist in your store's product catalog
         * - Returns 404 if product/variant not found
         *
         * **SDK Usage:**
         *
         */
        id?: string,
        /**
         * Comma-separated list of fields to include in the response. Supports both root-level and nested variant filtering for maximum bandwidth optimization.
         *
         * **Root-Level Fields:**
         * - **Core:** `product_id`, `variant_id`, `name`, `sku`, `description`
         * - **Pricing:** `price`, `sale_price`, `price_range`, `display_currency`, `currency_symbol`
         * - **Inventory:** `stock`, `total_stock`, `last_restocked` (`last_restocked` is not in the default response — request it explicitly)
         * - **Media:** `media`, `thumbnail_url`
         * - **Metadata:** `brand`, `category_name`, `subcategory_name`, `attributes.*`
         * - **Flags:** `has_variants`, `variant_count`
         * - **Delivery:** `fulfilment_kind`, `fulfilment`, `fulfilment.*`, `preorder_ship_date`
         * - **Variants:** `variants` (includes all variant fields)
         *
         * **Nested Variant Filtering (52% bandwidth reduction):**
         * Use dot notation to filter specific fields within the variants array:
         * - `variants.variant_id` - Variant identifier
         * - `variants.sku` - Variant SKU
         * - `variants.price` - The variant's online price
         * - `variants.sale_price` - The variant's online sale price, present when a sale applies
         * - `variants.stock` - Stock quantity
         * - `variants.variant_attributes` - Variant attributes (color, size, etc.). Where a colour is
         * set, `color` is its name and `color_hex` the matching `#RRGGBB` value, so a storefront can
         * render a swatch rather than infer one from the name. Either may be absent.
         * - `variants.variant_name` - Variant display name
         * - `variants.is_default` - Default variant flag
         * - `variants.fulfilment_kind` - How the variant is delivered
         * - `variants.fulfilment` - The variant's delivery summary, with `available` places for event tickets
         * - `variants.*` - All variant fields (same as just `variants`)
         *
         * **Bandwidth Savings:**
         * - Full product: ~1720 bytes (baseline)
         * - Root filtering: ~1060 bytes (~ 38% reduction)
         * - Nested filtering: ~830 bytes (~ 52% reduction)
         *
         * **Examples:**
         *
         * Root-level filtering (~ 38% reduction):
         * ```
         * fields=product_id,name,brand,total_stock,price_range,variants
         * ```
         *
         * Nested variant filtering (~ 52% reduction):
         * ```
         * fields=product_id,name,brand,total_stock,price_range,
         * variants.variant_id,variants.sku,variants.price,
         * variants.stock,variants.variant_attributes
         * ```
         *
         * Minimal cart validation:
         * ```
         * fields=product_id,total_stock,variants.variant_id,variants.stock
         * ```
         *
         * **SDK Usage:**
         *
         * **Performance Impact:**
         * - Nested filtering excludes non-default fields like last_restocked
         * - Perfect for mobile apps and bandwidth-constrained environments
         * - Recommended for product cards and listing pages
         *
         */
        fields?: string,
    }): CancelablePromise<Product> {
        return this.httpRequest.request({
            method: 'GET',
            url: '/v1/products/{id}',
            path: {
                'id': id,
            },
            query: {
                'fields': fields,
            },
            errors: {
                400: `Invalid request - malformed data or missing required fields`,
                401: `Authentication failed - invalid or missing API key`,
                402: `The store's subscription is not active, or the store is deactivated. Every API-keyed request for that store answers \`402\` with \`subscription_expired\` until the subscription is renewed.`,
                403: `Insufficient permissions for this key. A GC Connect key that was not granted the operation's scope (for example \`agent:read\` or \`orders:write\`) receives \`insufficient_scope\`, and the message names the scope. A request that needs a secret key (a publishable key on a write, whatever scopes it holds), or a marketplace operator key calling a single-store operation, receives \`forbidden\`. A store whose plan does not include the feature the route belongs to receives \`feature_not_available\`, whatever the key. A publishable key limited to the products that carry any of its tags receives \`out_of_scope\` for a product, variant, promotion, review or quote line outside its slice, and \`endpoint_not_allowed\` on a route that has no slice behaviour.`,
                404: `Product or variant not found for the given ID.

                 **Common Causes:**
                - Invalid product/variant ID
                - Product belongs to a different store
                - Product has been deleted

                 **SDK Error Handling:**
                `,
                429: `Too many requests. Three distinct \`429\` codes: \`rate_limited\` (an abuse throttle — too many requests too fast; carries an \`X-RateLimit-Scope: abuse\` header and is NOT counted against your monthly quota), \`guest_limit_reached\` (the same per-address throttle, answered to a guest, a request with no shopper credential, whose per-address hourly budget at this store is lower than a signed-in shopper's) and \`quota_exceeded\` (your plan's monthly request allowance is reached).
                \`guest_limit_reached\` carries \`details\`: \`scope\` is \`guest\`, \`bucket\` is \`browse\`, \`limit\` is the guest budget, \`window_seconds\` is \`3600\`, \`remaining\` is \`0\`, \`reset\` and \`retry_after\` say when the hour ends, \`signed_in_limit\` is the signed-in shopper's budget and \`sign_in_raises_limit\` is \`true\`. A storefront shows its sign-in prompt for this code. A signed-in shopper, and a guest whose budget is not lower than the signed-in one, get \`rate_limited\`.
                On a throttle refusal (\`rate_limited\`, \`guest_limit_reached\`) \`X-RateLimit-Limit\`, \`X-RateLimit-Remaining\` and \`X-RateLimit-Reset\` describe the window that refused the request (the hour, the day or the per-address hour) and \`Retry-After\` is the time until it ends. On \`quota_exceeded\` they describe the monthly allowance.`,
                500: `Internal server error. A 5xx response never carries \`details\`.`,
            },
        });
    }
    /**
     * Get product by SEO-friendly slug
     * Retrieve product information using a human-readable, SEO-friendly slug.
     *
     * **Response Structure:**
     * Same as GET /v1/products/{id}:
     * - **Simple products:** Flat structure with all data at root
     * - **Multi-variant products:** Hierarchical structure with product-level data + variants array
     *
     * **Field Filtering:**
     * Supports root-level and nested variant filtering for bandwidth optimization.
     *
     * **Delivery kinds:** `fulfilment_kind` states how the product is delivered. Each variant also
     * carries its own `fulfilment_kind`, and a variant that is not shipped carries a `fulfilment`
     * object with its public terms of sale. On an event ticket these are the sale window
     * (`sale_starts_at`, `sale_ends_at`), the entry window (`valid_from`, `valid_until`),
     * `admits_per_unit`, `group_mode`, `max_per_order`, `entry_label`, `check_in` and `available`,
     * the number of units that can still be bought (`null` when unlimited; omitted when it could not
     * be read). A response that carries a limited `available` figure is cached for seconds rather
     * than minutes, and checkout re-checks the figure.
     *
     * **Currency:** Prices returned in store's default currency. For multi-currency support with
     * geographic detection, use the `/v1/prices/products/{id}` endpoint instead.
     *
     *
     * @returns Product Successfully retrieved product by slug with complete details including SEO metadata.
     *
     * **Response Structure:**
     * Same as GET /v1/products/{id}:
     *
     * **For Simple Products:**
     * Flat structure with all data at root level including SEO fields.
     *
     * **For Multi-Variant Products:**
     * Hierarchical structure with:
     * - Product-level data at root (including SEO fields)
     * - Aggregate data (total_stock, price_range)
     * - Clean variants array with only variant-specific fields
     *
     * **SEO Fields Included:**
     * - `product_slug`: The SEO-friendly slug used in the request
     * - `seo_title`: Optimized title for search engines
     * - `seo_description`: Optimized description for search engines
     * - `seo_keywords`: Keywords for SEO
     * - `featured`: Whether product is featured
     * - `featured_order`: Display order for featured products
     *
     * **SDK Usage:**
     *
     * @throws ApiError
     */
    public getProductBySlug({
        slug = 'apple-macbook-pro-9b2bb-715b8c10',
        fields,
    }: {
        /**
         * SEO-friendly product slug in the format `{product-name}-{short-id}`.
         *
         * **Slug Format:**
         * - Lowercase product name with hyphens
         * - Short unique identifier appended
         * - Example: `apple-macbook-pro-9b2bb-715b8c10`
         *
         * **Where to Get Slugs:**
         * - From `product_slug` field in product list responses
         * - From product URLs in your e-commerce site
         * - Generated automatically when products are created
         *
         * **Validation:**
         * - Must match an existing product slug
         * - Case-sensitive (use lowercase)
         * - Returns 404 if slug not found
         *
         * **SDK Usage:**
         *
         * **SEO Benefits:**
         * - Readable URLs: `/products/apple-macbook-pro-9b2bb-715b8c10` vs `/products/715b8c10-eb11-4289-8c0e-2966e78cf9a5`
         * - Better click-through rates in search results
         * - Improved social media sharing
         * - Enhanced user trust and memorability
         *
         */
        slug?: string,
        /**
         * Comma-separated list of fields to include in the response. Supports both root-level and nested variant filtering.
         *
         * **Recommended Fields for PDPs:**
         * - SEO: `seo_title`, `seo_description`, `seo_keywords`, `product_slug`
         * - Core: `product_id`, `name`, `description`
         * - Pricing: `price`, `sale_price`, `price_range` (for multi-variant)
         * - Media: `media`, `thumbnail_url`
         * - Metadata: `brand`, `category_name`, `attributes`, `tags`
         * - Inventory: `stock`, `total_stock` (for multi-variant)
         * - Variants: `variants` or nested filtering (e.g., `variants.sku,variants.price`)
         *
         * **Nested Variant Filtering:**
         * For multi-variant products, use dot notation to filter variant fields:
         * ```
         * fields=product_id,name,description,price_range,
         * variants.variant_id,variants.sku,variants.price,
         * variants.stock,variants.variant_attributes
         * ```
         *
         * **Example:**
         *
         */
        fields?: string,
    }): CancelablePromise<Product> {
        return this.httpRequest.request({
            method: 'GET',
            url: '/v1/products/by-slug/{slug}',
            path: {
                'slug': slug,
            },
            query: {
                'fields': fields,
            },
            errors: {
                400: `Invalid request - malformed data or missing required fields`,
                401: `Authentication failed - invalid or missing API key`,
                402: `The store's subscription is not active, or the store is deactivated. Every API-keyed request for that store answers \`402\` with \`subscription_expired\` until the subscription is renewed.`,
                403: `Insufficient permissions for this key. A GC Connect key that was not granted the operation's scope (for example \`agent:read\` or \`orders:write\`) receives \`insufficient_scope\`, and the message names the scope. A request that needs a secret key (a publishable key on a write, whatever scopes it holds), or a marketplace operator key calling a single-store operation, receives \`forbidden\`. A store whose plan does not include the feature the route belongs to receives \`feature_not_available\`, whatever the key. A publishable key limited to the products that carry any of its tags receives \`out_of_scope\` for a product, variant, promotion, review or quote line outside its slice, and \`endpoint_not_allowed\` on a route that has no slice behaviour.`,
                404: `Product not found for the given slug.

                 **Common Causes:**
                - Invalid or non-existent slug
                - Product belongs to a different store
                - Product has been deleted or deactivated
                - Slug format is incorrect (check for typos)

                 **SDK Error Handling:**

                 **Debugging Tips:**
                - Verify slug format matches \`{name}-{short-id}\` pattern
                - Check that slug is lowercase
                - Ensure product exists in your store
                - Try listing products to see available slugs
                `,
                429: `Too many requests. Three distinct \`429\` codes: \`rate_limited\` (an abuse throttle — too many requests too fast; carries an \`X-RateLimit-Scope: abuse\` header and is NOT counted against your monthly quota), \`guest_limit_reached\` (the same per-address throttle, answered to a guest, a request with no shopper credential, whose per-address hourly budget at this store is lower than a signed-in shopper's) and \`quota_exceeded\` (your plan's monthly request allowance is reached).
                \`guest_limit_reached\` carries \`details\`: \`scope\` is \`guest\`, \`bucket\` is \`browse\`, \`limit\` is the guest budget, \`window_seconds\` is \`3600\`, \`remaining\` is \`0\`, \`reset\` and \`retry_after\` say when the hour ends, \`signed_in_limit\` is the signed-in shopper's budget and \`sign_in_raises_limit\` is \`true\`. A storefront shows its sign-in prompt for this code. A signed-in shopper, and a guest whose budget is not lower than the signed-in one, get \`rate_limited\`.
                On a throttle refusal (\`rate_limited\`, \`guest_limit_reached\`) \`X-RateLimit-Limit\`, \`X-RateLimit-Remaining\` and \`X-RateLimit-Reset\` describe the window that refused the request (the hour, the day or the per-address hour) and \`Retry-After\` is the time until it ends. On \`quota_exceeded\` they describe the monthly allowance.`,
                500: `Internal server error. A 5xx response never carries \`details\`.`,
            },
        });
    }
    /**
     * Get a variant's specifications
     * Returns the latest published specification version for a single product **variant**.
     *
     * **Important — this endpoint is keyed by VARIANT id, not product id.** Specifications are
     * stored per variant, so the `{id}` path segment must be a **variant** UUID (e.g. the
     * `variant_id` from a product detail, or an `id` from `GET /v1/product-specifications`).
     * A product or variant that exists in the store but has no published specifications answers
     * `200` with the same fields and an empty `specification_data` (`{}`); `id`, `template_id`,
     * `status`, `version` and the timestamps are `null`. Only an id that matches no product or
     * variant in the store returns `404 not_found`. To browse all specifications across the
     * catalog, use `GET /v1/product-specifications` (which lists them with their `variant_id`).
     *
     * Read access — works with a publishable or secret key.
     *
     * @returns any The latest published specification, or empty `specification_data` when none is published
     * @throws ApiError
     */
    public getProductSpecifications({
        id,
    }: {
        /**
         * The **variant** UUID whose specifications to fetch. Specifications are variant-keyed, so a
         * product id carries none and answers `200` with empty `specification_data`.
         *
         */
        id: string,
    }): CancelablePromise<{
        id?: string | null;
        variant_id?: string;
        template_id?: string | null;
        /**
         * Empty when the product has no published specifications.
         */
        specification_data?: Record<string, any>;
        status?: string | null;
        version?: number | null;
        created_at?: string | null;
        updated_at?: string | null;
    }> {
        return this.httpRequest.request({
            method: 'GET',
            url: '/v1/products/{id}/specifications',
            path: {
                'id': id,
            },
            errors: {
                400: `Invalid request - malformed data or missing required fields`,
                401: `Authentication failed - invalid or missing API key`,
                402: `The store's subscription is not active, or the store is deactivated. Every API-keyed request for that store answers \`402\` with \`subscription_expired\` until the subscription is renewed.`,
                403: `Insufficient permissions for this key. A GC Connect key that was not granted the operation's scope (for example \`agent:read\` or \`orders:write\`) receives \`insufficient_scope\`, and the message names the scope. A request that needs a secret key (a publishable key on a write, whatever scopes it holds), or a marketplace operator key calling a single-store operation, receives \`forbidden\`. A store whose plan does not include the feature the route belongs to receives \`feature_not_available\`, whatever the key. A publishable key limited to the products that carry any of its tags receives \`out_of_scope\` for a product, variant, promotion, review or quote line outside its slice, and \`endpoint_not_allowed\` on a route that has no slice behaviour.`,
                404: `No product or variant with this id in the store`,
                429: `Too many requests. Three distinct \`429\` codes: \`rate_limited\` (an abuse throttle — too many requests too fast; carries an \`X-RateLimit-Scope: abuse\` header and is NOT counted against your monthly quota), \`guest_limit_reached\` (the same per-address throttle, answered to a guest, a request with no shopper credential, whose per-address hourly budget at this store is lower than a signed-in shopper's) and \`quota_exceeded\` (your plan's monthly request allowance is reached).
                \`guest_limit_reached\` carries \`details\`: \`scope\` is \`guest\`, \`bucket\` is \`browse\`, \`limit\` is the guest budget, \`window_seconds\` is \`3600\`, \`remaining\` is \`0\`, \`reset\` and \`retry_after\` say when the hour ends, \`signed_in_limit\` is the signed-in shopper's budget and \`sign_in_raises_limit\` is \`true\`. A storefront shows its sign-in prompt for this code. A signed-in shopper, and a guest whose budget is not lower than the signed-in one, get \`rate_limited\`.
                On a throttle refusal (\`rate_limited\`, \`guest_limit_reached\`) \`X-RateLimit-Limit\`, \`X-RateLimit-Remaining\` and \`X-RateLimit-Reset\` describe the window that refused the request (the hour, the day or the per-address hour) and \`Retry-After\` is the time until it ends. On \`quota_exceeded\` they describe the monthly allowance.`,
                500: `Internal server error. A 5xx response never carries \`details\`.`,
            },
        });
    }
    /**
     * Get a product's custom fields
     * Returns the merchant's own custom fields for a single product, with their values.
     *
     * A merchant can define fields that Galactic Core does not have — a care instruction, a country of
     * origin, a fabric composition — and fill them per product. Each definition carries a type, so a
     * number arrives as a number and a multi-select as an array rather than as text.
     *
     * **Only fields the merchant published are returned.** A custom field can hold a cost, a margin note
     * or an internal reference, so a field is private unless the merchant marks it public; private fields
     * are absent from this response rather than empty. A product with no published fields returns an empty
     * array, which is not an error.
     *
     * Because the merchant controls both the field names and how many exist, treat the array as data to
     * render rather than a fixed shape: read `field_label` for a heading and `field_type` to decide how to
     * display `value`.
     *
     * Read access — works with a publishable or secret key.
     *
     * @returns any Successfully retrieved the product's published custom fields
     * @throws ApiError
     */
    public getProductCustomFields({
        id,
    }: {
        /**
         * The product UUID whose custom fields to fetch.
         */
        id: string,
    }): CancelablePromise<{
        custom_fields?: Array<CustomFieldValue>;
    }> {
        return this.httpRequest.request({
            method: 'GET',
            url: '/v1/products/{id}/custom-fields',
            path: {
                'id': id,
            },
            errors: {
                400: `Invalid request - malformed data or missing required fields`,
                401: `Authentication failed - invalid or missing API key`,
                402: `The store's subscription is not active, or the store is deactivated. Every API-keyed request for that store answers \`402\` with \`subscription_expired\` until the subscription is renewed.`,
                403: `Insufficient permissions for this key. A GC Connect key that was not granted the operation's scope (for example \`agent:read\` or \`orders:write\`) receives \`insufficient_scope\`, and the message names the scope. A request that needs a secret key (a publishable key on a write, whatever scopes it holds), or a marketplace operator key calling a single-store operation, receives \`forbidden\`. A store whose plan does not include the feature the route belongs to receives \`feature_not_available\`, whatever the key. A publishable key limited to the products that carry any of its tags receives \`out_of_scope\` for a product, variant, promotion, review or quote line outside its slice, and \`endpoint_not_allowed\` on a route that has no slice behaviour.`,
                404: `Resource not found`,
                429: `Too many requests. Three distinct \`429\` codes: \`rate_limited\` (an abuse throttle — too many requests too fast; carries an \`X-RateLimit-Scope: abuse\` header and is NOT counted against your monthly quota), \`guest_limit_reached\` (the same per-address throttle, answered to a guest, a request with no shopper credential, whose per-address hourly budget at this store is lower than a signed-in shopper's) and \`quota_exceeded\` (your plan's monthly request allowance is reached).
                \`guest_limit_reached\` carries \`details\`: \`scope\` is \`guest\`, \`bucket\` is \`browse\`, \`limit\` is the guest budget, \`window_seconds\` is \`3600\`, \`remaining\` is \`0\`, \`reset\` and \`retry_after\` say when the hour ends, \`signed_in_limit\` is the signed-in shopper's budget and \`sign_in_raises_limit\` is \`true\`. A storefront shows its sign-in prompt for this code. A signed-in shopper, and a guest whose budget is not lower than the signed-in one, get \`rate_limited\`.
                On a throttle refusal (\`rate_limited\`, \`guest_limit_reached\`) \`X-RateLimit-Limit\`, \`X-RateLimit-Remaining\` and \`X-RateLimit-Reset\` describe the window that refused the request (the hour, the day or the per-address hour) and \`Retry-After\` is the time until it ends. On \`quota_exceeded\` they describe the monthly allowance.`,
                500: `Internal server error. A 5xx response never carries \`details\`.`,
            },
        });
    }
    /**
     * List product specifications
     * Returns a paginated list of product specifications for the authenticated store,
     * ordered by most recently updated. Each row carries the `variant_id` it belongs to
     * (specifications are stored per variant). Supports filtering by `product_id` (which
     * matches on `variant_id` — pass a variant UUID) and `status`.
     *
     * Read access — works with a publishable or secret key.
     *
     * @returns any Success
     * @throws ApiError
     */
    public listProductSpecifications({
        productId,
        status,
        limit = 50,
        cursor,
    }: {
        /**
         * Filter to a single variant's specifications. Despite the name, this matches on
         * `variant_id` — pass a **variant** UUID.
         *
         */
        productId?: string,
        /**
         * Filter by specification status (e.g. `draft`, `published`)
         */
        status?: string,
        /**
         * Maximum number of specifications per page
         */
        limit?: number,
        /**
         * Cursor for pagination (base64-encoded)
         */
        cursor?: string,
    }): CancelablePromise<{
        specifications?: Array<{
            id?: string;
            variant_id?: string;
            template_id?: string | null;
            specification_data?: Record<string, any>;
            status?: string;
            version?: number;
            created_at?: string;
            updated_at?: string;
        }>;
        pagination?: {
            limit?: number;
            next_cursor?: string | null;
            has_more?: boolean;
        };
    }> {
        return this.httpRequest.request({
            method: 'GET',
            url: '/v1/product-specifications',
            query: {
                'product_id': productId,
                'status': status,
                'limit': limit,
                'cursor': cursor,
            },
            errors: {
                400: `Invalid request - malformed data or missing required fields`,
                401: `Authentication failed - invalid or missing API key`,
                402: `The store's subscription is not active, or the store is deactivated. Every API-keyed request for that store answers \`402\` with \`subscription_expired\` until the subscription is renewed.`,
                403: `Insufficient permissions for this key. A GC Connect key that was not granted the operation's scope (for example \`agent:read\` or \`orders:write\`) receives \`insufficient_scope\`, and the message names the scope. A request that needs a secret key (a publishable key on a write, whatever scopes it holds), or a marketplace operator key calling a single-store operation, receives \`forbidden\`. A store whose plan does not include the feature the route belongs to receives \`feature_not_available\`, whatever the key. A publishable key limited to the products that carry any of its tags receives \`out_of_scope\` for a product, variant, promotion, review or quote line outside its slice, and \`endpoint_not_allowed\` on a route that has no slice behaviour.`,
                429: `Too many requests. Three distinct \`429\` codes: \`rate_limited\` (an abuse throttle — too many requests too fast; carries an \`X-RateLimit-Scope: abuse\` header and is NOT counted against your monthly quota), \`guest_limit_reached\` (the same per-address throttle, answered to a guest, a request with no shopper credential, whose per-address hourly budget at this store is lower than a signed-in shopper's) and \`quota_exceeded\` (your plan's monthly request allowance is reached).
                \`guest_limit_reached\` carries \`details\`: \`scope\` is \`guest\`, \`bucket\` is \`browse\`, \`limit\` is the guest budget, \`window_seconds\` is \`3600\`, \`remaining\` is \`0\`, \`reset\` and \`retry_after\` say when the hour ends, \`signed_in_limit\` is the signed-in shopper's budget and \`sign_in_raises_limit\` is \`true\`. A storefront shows its sign-in prompt for this code. A signed-in shopper, and a guest whose budget is not lower than the signed-in one, get \`rate_limited\`.
                On a throttle refusal (\`rate_limited\`, \`guest_limit_reached\`) \`X-RateLimit-Limit\`, \`X-RateLimit-Remaining\` and \`X-RateLimit-Reset\` describe the window that refused the request (the hour, the day or the per-address hour) and \`Retry-After\` is the time until it ends. On \`quota_exceeded\` they describe the monthly allowance.`,
                500: `Internal server error. A 5xx response never carries \`details\`.`,
            },
        });
    }
    /**
     * List product collections
     * **Limited publishable keys.** Only collections inside the key's part of the catalogue are returned:
     * those carrying one of its tags, those holding its products, and those the merchant included, less
     * those excluded for the key.
     * @returns any Success
     * @throws ApiError
     */
    public listProductCollections({
        type,
        showOnHomepage,
        limit = 50,
        cursor,
    }: {
        type?: string,
        /**
         * Filter by homepage visibility (accepts string 'true' or 'false')
         */
        showOnHomepage?: 'true' | 'false',
        limit?: number,
        /**
         * Cursor for pagination (base64-encoded)
         */
        cursor?: string,
    }): CancelablePromise<{
        collections?: Array<ProductCollection>;
        pagination?: {
            limit?: number;
            next_cursor?: string | null;
            has_more?: boolean;
        };
    }> {
        return this.httpRequest.request({
            method: 'GET',
            url: '/v1/product-collections',
            query: {
                'type': type,
                'show_on_homepage': showOnHomepage,
                'limit': limit,
                'cursor': cursor,
            },
            errors: {
                400: `Invalid request - malformed data or missing required fields`,
                401: `Authentication failed - invalid or missing API key`,
                402: `The store's subscription is not active, or the store is deactivated. Every API-keyed request for that store answers \`402\` with \`subscription_expired\` until the subscription is renewed.`,
                403: `Insufficient permissions for this key. A GC Connect key that was not granted the operation's scope (for example \`agent:read\` or \`orders:write\`) receives \`insufficient_scope\`, and the message names the scope. A request that needs a secret key (a publishable key on a write, whatever scopes it holds), or a marketplace operator key calling a single-store operation, receives \`forbidden\`. A store whose plan does not include the feature the route belongs to receives \`feature_not_available\`, whatever the key. A publishable key limited to the products that carry any of its tags receives \`out_of_scope\` for a product, variant, promotion, review or quote line outside its slice, and \`endpoint_not_allowed\` on a route that has no slice behaviour.`,
                429: `Too many requests. Three distinct \`429\` codes: \`rate_limited\` (an abuse throttle — too many requests too fast; carries an \`X-RateLimit-Scope: abuse\` header and is NOT counted against your monthly quota), \`guest_limit_reached\` (the same per-address throttle, answered to a guest, a request with no shopper credential, whose per-address hourly budget at this store is lower than a signed-in shopper's) and \`quota_exceeded\` (your plan's monthly request allowance is reached).
                \`guest_limit_reached\` carries \`details\`: \`scope\` is \`guest\`, \`bucket\` is \`browse\`, \`limit\` is the guest budget, \`window_seconds\` is \`3600\`, \`remaining\` is \`0\`, \`reset\` and \`retry_after\` say when the hour ends, \`signed_in_limit\` is the signed-in shopper's budget and \`sign_in_raises_limit\` is \`true\`. A storefront shows its sign-in prompt for this code. A signed-in shopper, and a guest whose budget is not lower than the signed-in one, get \`rate_limited\`.
                On a throttle refusal (\`rate_limited\`, \`guest_limit_reached\`) \`X-RateLimit-Limit\`, \`X-RateLimit-Remaining\` and \`X-RateLimit-Reset\` describe the window that refused the request (the hour, the day or the per-address hour) and \`Retry-After\` is the time until it ends. On \`quota_exceeded\` they describe the monthly allowance.`,
                500: `Internal server error. A 5xx response never carries \`details\`.`,
            },
        });
    }
    /**
     * Get product collection by ID
     * **Limited publishable keys.** A collection outside the key's part of the catalogue answers `404`.
     * @returns any Success
     * @throws ApiError
     */
    public getProductCollection({
        id,
    }: {
        /**
         * Product collection UUID
         */
        id: string,
    }): CancelablePromise<(ProductCollection & {
        /**
         * Smart/automated collection rules (when collection_type is automated or smart)
         */
        rules?: any | null;
    })> {
        return this.httpRequest.request({
            method: 'GET',
            url: '/v1/product-collections/{id}',
            path: {
                'id': id,
            },
            errors: {
                400: `Invalid request - malformed data or missing required fields`,
                401: `Authentication failed - invalid or missing API key`,
                402: `The store's subscription is not active, or the store is deactivated. Every API-keyed request for that store answers \`402\` with \`subscription_expired\` until the subscription is renewed.`,
                403: `Insufficient permissions for this key. A GC Connect key that was not granted the operation's scope (for example \`agent:read\` or \`orders:write\`) receives \`insufficient_scope\`, and the message names the scope. A request that needs a secret key (a publishable key on a write, whatever scopes it holds), or a marketplace operator key calling a single-store operation, receives \`forbidden\`. A store whose plan does not include the feature the route belongs to receives \`feature_not_available\`, whatever the key. A publishable key limited to the products that carry any of its tags receives \`out_of_scope\` for a product, variant, promotion, review or quote line outside its slice, and \`endpoint_not_allowed\` on a route that has no slice behaviour.`,
                404: `Resource not found`,
                429: `Too many requests. Three distinct \`429\` codes: \`rate_limited\` (an abuse throttle — too many requests too fast; carries an \`X-RateLimit-Scope: abuse\` header and is NOT counted against your monthly quota), \`guest_limit_reached\` (the same per-address throttle, answered to a guest, a request with no shopper credential, whose per-address hourly budget at this store is lower than a signed-in shopper's) and \`quota_exceeded\` (your plan's monthly request allowance is reached).
                \`guest_limit_reached\` carries \`details\`: \`scope\` is \`guest\`, \`bucket\` is \`browse\`, \`limit\` is the guest budget, \`window_seconds\` is \`3600\`, \`remaining\` is \`0\`, \`reset\` and \`retry_after\` say when the hour ends, \`signed_in_limit\` is the signed-in shopper's budget and \`sign_in_raises_limit\` is \`true\`. A storefront shows its sign-in prompt for this code. A signed-in shopper, and a guest whose budget is not lower than the signed-in one, get \`rate_limited\`.
                On a throttle refusal (\`rate_limited\`, \`guest_limit_reached\`) \`X-RateLimit-Limit\`, \`X-RateLimit-Remaining\` and \`X-RateLimit-Reset\` describe the window that refused the request (the hour, the day or the per-address hour) and \`Retry-After\` is the time until it ends. On \`quota_exceeded\` they describe the monthly allowance.`,
                500: `Internal server error. A 5xx response never carries \`details\`.`,
            },
        });
    }
    /**
     * Get items in a product collection
     * Returns the live members of a product collection, ordered by `sort_order`. Only active
     * products sold online are listed. Each item contains the linked product row along with its
     * sort position.
     *
     * A manual collection returns the products the merchant placed in it. An automatic collection
     * (for example New Arrivals or Best Sellers) returns the products its rule selects at the time
     * of the request, ranked in the rule's order, so its list changes as the catalogue and orders
     * change. A collection with no members returns an empty array. A collection that does not
     * exist, is inactive or has been deleted answers `404`.
     *
     * **Limited publishable keys.** Only products inside the key's part of the catalogue are listed.
     *
     * @returns any Success
     * @throws ApiError
     */
    public getProductCollectionItems({
        id,
    }: {
        /**
         * Product collection UUID
         */
        id: string,
    }): CancelablePromise<{
        items?: Array<{
            /**
             * Product UUID
             */
            product_id?: string | null;
            sort_order?: number | null;
            /**
             * Core product fields for the collection member.
             */
            product?: any | null;
        }>;
    }> {
        return this.httpRequest.request({
            method: 'GET',
            url: '/v1/product-collections/{id}/items',
            path: {
                'id': id,
            },
            errors: {
                400: `Invalid request - malformed data or missing required fields`,
                401: `Authentication failed - invalid or missing API key`,
                402: `The store's subscription is not active, or the store is deactivated. Every API-keyed request for that store answers \`402\` with \`subscription_expired\` until the subscription is renewed.`,
                403: `Insufficient permissions for this key. A GC Connect key that was not granted the operation's scope (for example \`agent:read\` or \`orders:write\`) receives \`insufficient_scope\`, and the message names the scope. A request that needs a secret key (a publishable key on a write, whatever scopes it holds), or a marketplace operator key calling a single-store operation, receives \`forbidden\`. A store whose plan does not include the feature the route belongs to receives \`feature_not_available\`, whatever the key. A publishable key limited to the products that carry any of its tags receives \`out_of_scope\` for a product, variant, promotion, review or quote line outside its slice, and \`endpoint_not_allowed\` on a route that has no slice behaviour.`,
                404: `Resource not found`,
                429: `Too many requests. Three distinct \`429\` codes: \`rate_limited\` (an abuse throttle — too many requests too fast; carries an \`X-RateLimit-Scope: abuse\` header and is NOT counted against your monthly quota), \`guest_limit_reached\` (the same per-address throttle, answered to a guest, a request with no shopper credential, whose per-address hourly budget at this store is lower than a signed-in shopper's) and \`quota_exceeded\` (your plan's monthly request allowance is reached).
                \`guest_limit_reached\` carries \`details\`: \`scope\` is \`guest\`, \`bucket\` is \`browse\`, \`limit\` is the guest budget, \`window_seconds\` is \`3600\`, \`remaining\` is \`0\`, \`reset\` and \`retry_after\` say when the hour ends, \`signed_in_limit\` is the signed-in shopper's budget and \`sign_in_raises_limit\` is \`true\`. A storefront shows its sign-in prompt for this code. A signed-in shopper, and a guest whose budget is not lower than the signed-in one, get \`rate_limited\`.
                On a throttle refusal (\`rate_limited\`, \`guest_limit_reached\`) \`X-RateLimit-Limit\`, \`X-RateLimit-Remaining\` and \`X-RateLimit-Reset\` describe the window that refused the request (the hour, the day or the per-address hour) and \`Retry-After\` is the time until it ends. On \`quota_exceeded\` they describe the monthly allowance.`,
                500: `Internal server error. A 5xx response never carries \`details\`.`,
            },
        });
    }
}
