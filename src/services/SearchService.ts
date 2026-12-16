/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { SearchResponse } from '../models/SearchResponse';
import type { CancelablePromise } from '../core/CancelablePromise';
import type { BaseHttpRequest } from '../core/BaseHttpRequest';
export class SearchService {
    constructor(public readonly httpRequest: BaseHttpRequest) {}
    /**
     * Simple text search
     * Fast text-based product search matching the query against product names. When no product name matches,
     * the query is retried by similarity against product names and brands (see Typo tolerance). Returns a ranked list of matches with a relevance
     * `score` and a human-readable `matchReason`.
     *
     * **Auth:** accepts both publishable (`tybrite_pk_*`) and secret (`tybrite_sk_*`) API keys, so
     * it is safe to call directly from client-side storefront code — no customer session required.
     *
     * **Plans:** keyword search is available on every plan.
     *
     * **When to use:** use this GET endpoint for fast type-ahead and keyword search where exact
     * term matching is enough. For natural-language intent ("wireless headphones with noise
     * cancellation"), use the semantic `POST /v1/search` (`semanticSearch`) instead, which scores
     * by meaning rather than literal terms.
     *
     * **Typo tolerance.** When exact matching finds nothing, the query is retried against a
     * similarity match over product names and brands, so a misspelling still reaches the product
     * — "snoboard" finds the snowboards. Those results carry a `matchReason` of `Similar name` or
     * `Similar brand` rather than `Text match`, so a storefront can label them ("showing results
     * for …") instead of presenting an approximate match as an exact one. Exact matches always
     * rank first: the fallback only runs when there were none, so a query that already worked is
     * unaffected.
     *
     *
     * **Merchandising.** A merchant can place results deliberately from their admin, for a query or a
     * family of queries: **pin** a product to the top, **bury** one to the bottom, or **boost** one so
     * it lifts past near neighbours without jumping the queue. Rules can run between dates, and a
     * higher-priority rule wins where two overlap.
     *
     * Rules apply **after** ranking and only reorder — they never introduce a product the query did not
     * match, and a pinned product that is deleted, offline or otherwise not sellable does not appear.
     * Pinned and boosted results carry a `matchReason` of `Featured by the store`, so a storefront can
     * label a deliberate placement rather than presenting it as an earned one. Nothing needs to be
     * requested or configured on the client: the ordering already reflects the rules, and a store with
     * none behaves exactly as before.
     *
     * **Synonyms.** A merchant can declare words that mean the same ("sofa", "couch", "settee") or a
     * one-way pairing ("trainers" also finds "sneakers", not the reverse). A query containing one of the
     * words is also searched with each alternative; matches for the words typed rank first, then the
     * matches each synonym adds.
     *
     * **Understanding.** When neither the words, their synonyms nor the spelling fallback match a product
     * name, the query is read for its meaning: words that carry none ("best", "products", "for") are set
     * aside and the rest are matched against product names, brands, categories, subcategories, SKUs and
     * tags, together with the products of a collection the query names. "best products for summer" finds
     * the summer range. These results carry a `matchReason` of `Related to your search` or
     * `In the <name> collection`. `GET /v1/products?search=` applies the same reading when its own name
     * and SKU match finds nothing, so a search page and a product list agree.
     *
     * **Redirects.** A merchant can send a query to one place: a page address, a collection, a category
     * or a product. The response carries `redirect` (null when there is none) beside the results, and the
     * storefront decides whether to navigate.
     *
     * **Ranking by popularity, promotions and stock.** A store can turn on a ranking that, after its
     * rules, lifts the products shoppers add to their carts most this week and those in a live
     * buy-one-get-one or bundle offer or on sale, nudges down a product at or below the store's low-stock
     * level, and places sold-out products after the rest. Pinned results stay first and buried results
     * stay last. The setting is the merchant's; nothing is requested on the client.
     *
     * **Marketplace:** when called with a marketplace operator key, searches products across all
     * merchants in the marketplace; pass `?store_id=<merchant>` to narrow results to a single
     * merchant. Synonyms, understanding, redirects and the ranking setting belong to a store's own search
     * and do not apply to marketplace searches.
     *
     * @returns SearchResponse Success
     * @throws ApiError
     */
    public searchProducts({
        storeId,
        q,
        query,
        limit = 20,
        b2B,
    }: {
        /**
         * Marketplace operator key only. Narrow the marketplace search to a single merchant's products. Ignored when using a single-store key.
         */
        storeId?: string,
        /**
         * Search query (alternative to 'query' parameter)
         */
        q?: string,
        /**
         * Search query (alternative to 'q' parameter)
         */
        query?: string,
        /**
         * Maximum number of results to return
         */
        limit?: number,
        /**
         * Marks the request as coming from a wholesale buyer (identify them with any of
         * `x-auth-token`, `x-external-auth`, or `x-idp-token`).
         *
         * A search result is a reference to a product — an id, a score and a match reason — and
         * carries no price, so this does **not** price results. What it does is keep the response out
         * of the caches, because a buyer's results can be narrowed to the range they may order from
         * and a narrowed set must not be served to anyone else. Fetch the priced page from
         * `GET /v1/products?b2b=true`, which prices against that buyer's own agreement.
         *
         */
        b2B?: boolean,
    }): CancelablePromise<SearchResponse> {
        return this.httpRequest.request({
            method: 'GET',
            url: '/v1/search',
            query: {
                'store_id': storeId,
                'q': q,
                'query': query,
                'limit': limit,
                'b2b': b2B,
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
     * Semantic search
     * Semantic (meaning-based) product search powered by AI embeddings. Understands natural-language
     * queries like "wireless headphones with noise cancellation" — matching shopper intent against
     * product meaning rather than literal keyword overlap. Results carry a similarity `score` and a
     * `matchReason`.
     *
     * **Plans:** semantic search is Smart Search, which belongs to the store's plan. A store whose plan does not include it
     * receives `403` `feature_not_available`; keyword search (`GET /v1/search`) and type-ahead (`GET /v1/search/autocomplete`)
     * answer on every plan, so a storefront can fall back to them.
     *
     * **Auth:** works with both publishable (`tybrite_pk_*`) and secret (`tybrite_sk_*`) API keys.
     * Despite using `POST` (to carry the structured request body), this is a **read-only** operation,
     * so publishable keys are allowed for client-side storefront search.
     *
     *
     * **Merchandising.** A merchant can place results deliberately from their admin, for a query or a
     * family of queries: **pin** a product to the top, **bury** one to the bottom, or **boost** one so
     * it lifts past near neighbours without jumping the queue. Rules can run between dates, and a
     * higher-priority rule wins where two overlap.
     *
     * Rules apply **after** ranking and only reorder — they never introduce a product the query did not
     * match, and a pinned product that is deleted, offline or otherwise not sellable does not appear.
     * Pinned and boosted results carry a `matchReason` of `Featured by the store`, so a storefront can
     * label a deliberate placement rather than presenting it as an earned one. Nothing needs to be
     * requested or configured on the client: the ordering already reflects the rules, and a store with
     * none behaves exactly as before.
     *
     * **Synonyms, redirects and ranking.** The store's synonyms apply here too: a query containing a synonym
     * word is embedded with its alternatives, so the meaning the merchant declared is part of the match.
     * When the query cannot be embedded, or nothing scores above `minScore`, the keyword search answers
     * with its synonyms and its understanding of the query (see `searchProducts`). The response carries
     * `redirect` exactly as `searchProducts` does, and the store's ranking by popularity, promotions and
     * stock applies after the rules.
     *
     * **When to use:** prefer this over the text `GET /v1/search` (`searchProducts`) when the query
     * is conversational or descriptive. Two tuning options:
     * - **`minScore`** (default `0.3`, range `0.0–1.0`) raises the similarity floor — increase it
     * (e.g. `0.5`) to return only strong matches and suppress loosely-related products.
     * - **`personalize`** (default `false`) nudges ranking toward a signed-in shopper's preferences
     * when you also identify that shopper with any of `x-auth-token`, `x-external-auth`, or
     * `x-idp-token`; relevance stays primary
     * (it is blended, not replaced). Without a customer session it has no effect.
     *
     * **Marketplace:** when called with a marketplace operator key, searches products across all
     * merchants in the marketplace.
     *
     * **Limited publishable keys.** Results are restricted to products inside the key's part of the
     * catalogue.
     *
     * @returns SearchResponse Success
     * @throws ApiError
     */
    public semanticSearch({
        requestBody,
        storeId,
        xAuthToken,
        xExternalAuth,
        xIdpToken,
    }: {
        requestBody: {
            /**
             * Natural language search query
             */
            query: string;
            /**
             * Maximum number of results to return
             */
            limit?: number;
            /**
             * Minimum similarity score threshold (0.0 to 1.0)
             */
            minScore?: number;
            /**
             * When `true` and the request is made on behalf of a signed-in customer (identify the
             * shopper with any of `x-auth-token`, `x-external-auth`, or `x-idp-token`), results are nudged toward the
             * shopper's preferences while keeping query relevance primary (relevance is
             * blended with preference, not replaced). Without a customer session, or for a
             * shopper with no preference signal yet, ranking is by query relevance only.
             *
             */
            personalize?: boolean;
        },
        /**
         * With a marketplace operator key, narrows the search to one merchant of the marketplace. Ignored for a store key. May also be sent as `store_id` in the body.
         */
        storeId?: string,
        /**
         * Session token of a customer signed in through Galactic Core. Only used when `personalize` is true, to rank results toward that shopper's preferences. Optional everywhere else, and an absent or invalid credential simply returns unpersonalized results rather than an error.
         */
        xAuthToken?: string,
        /**
         * Signed identity assertion for a customer authenticated with your own identity provider. Serves the same purpose as `x-auth-token`; send whichever matches how the shopper signed in.
         */
        xExternalAuth?: string,
        /**
         * A raw token from your own identity provider, which Galactic Core forwards to the store's configured Auth verifier. Serves the same purpose as `x-auth-token`.
         */
        xIdpToken?: string,
    }): CancelablePromise<SearchResponse> {
        return this.httpRequest.request({
            method: 'POST',
            url: '/v1/search',
            headers: {
                'x-auth-token': xAuthToken,
                'x-external-auth': xExternalAuth,
                'x-idp-token': xIdpToken,
            },
            query: {
                'store_id': storeId,
            },
            body: requestBody,
            mediaType: 'application/json',
            errors: {
                400: `Invalid request - malformed data or missing required fields`,
                401: `Authentication failed - invalid or missing API key`,
                402: `The store's subscription is not active, or the store is deactivated. Every API-keyed request for that store answers \`402\` with \`subscription_expired\` until the subscription is renewed.`,
                403: `Insufficient permissions for this key. A GC Connect key that was not granted the operation's scope (for example \`agent:read\` or \`orders:write\`) receives \`insufficient_scope\`, and the message names the scope. A request that needs a secret key (a publishable key on a write, whatever scopes it holds), or a marketplace operator key calling a single-store operation, receives \`forbidden\`. A store whose plan does not include the feature the route belongs to receives \`feature_not_available\`, whatever the key. A publishable key limited to the products that carry any of its tags receives \`out_of_scope\` for a product, variant, promotion, review or quote line outside its slice, and \`endpoint_not_allowed\` on a route that has no slice behaviour. A request that identifies a customer (\`x-auth-token\`, \`x-external-auth\` or \`x-idp-token\`) whose account has been closed receives \`account_closed\`.`,
                404: `Resource not found`,
                429: `Too many requests. Three distinct \`429\` codes: \`rate_limited\` (an abuse throttle — too many requests too fast; carries an \`X-RateLimit-Scope: abuse\` header and is NOT counted against your monthly quota), \`guest_limit_reached\` (the same per-address throttle, answered to a guest, a request with no shopper credential, whose per-address hourly budget at this store is lower than a signed-in shopper's) and \`quota_exceeded\` (your plan's monthly request allowance is reached).
                \`guest_limit_reached\` carries \`details\`: \`scope\` is \`guest\`, \`bucket\` is \`browse\`, \`limit\` is the guest budget, \`window_seconds\` is \`3600\`, \`remaining\` is \`0\`, \`reset\` and \`retry_after\` say when the hour ends, \`signed_in_limit\` is the signed-in shopper's budget and \`sign_in_raises_limit\` is \`true\`. A storefront shows its sign-in prompt for this code. A signed-in shopper, and a guest whose budget is not lower than the signed-in one, get \`rate_limited\`.
                On a throttle refusal (\`rate_limited\`, \`guest_limit_reached\`) \`X-RateLimit-Limit\`, \`X-RateLimit-Remaining\` and \`X-RateLimit-Reset\` describe the window that refused the request (the hour, the day or the per-address hour) and \`Retry-After\` is the time until it ends. On \`quota_exceeded\` they describe the monthly allowance.`,
                500: `Internal server error. A 5xx response never carries \`details\`.`,
            },
        });
    }
    /**
     * Type-ahead suggestions
     * Suggestions for a partial query, for a search box that completes as the shopper types.
     *
     * Suggestions are drawn from what the store actually sells — product names, brands, and the
     * merchant's own subcategories — so there is no keyword list to configure and nothing that can
     * drift from the catalogue. Each suggestion carries a `kind` (`product`, `brand`, or
     * `subcategory`) so a storefront can group or badge them, and a `score` for ordering.
     *
     * Prefixes match first, with similarity as a fallback, so a suggestion still appears when the
     * first characters are already mistyped.
     *
     * **Auth:** accepts a publishable (`tybrite_pk_*`) key, so it is safe to call from client-side
     * storefront code on every keystroke.
     *
     * **Marketplace.** With a marketplace operator key the suggestions span every active merchant: matching
     * merchants first, then categories, brands and products (a product whose name starts with the text before one
     * where it starts a later word, before a match inside a word). Merchant, category and product suggestions carry
     * the ids a storefront links to (`merchant_store_id`, `category_id`, `product_id`, `product_slug`) and products
     * add `merchant_store_name`, `thumbnail_url` and `price`.
     *
     * **Plans:** available on every plan.
     *
     * **Fewer than two characters** returns an empty `suggestions` array with a `200`, not an
     * error: a shopper mid-word has not done anything wrong.
     *
     * @returns any Suggestions for the partial query
     * @throws ApiError
     */
    public autocompleteSearch({
        q,
        prefix,
        limit = 8,
    }: {
        /**
         * The partial query typed so far. Either `q` or `prefix` is required.
         */
        q?: string,
        /**
         * Alternative spelling of `q`; use whichever reads better in your client.
         */
        prefix?: string,
        /**
         * Maximum suggestions to return.
         */
        limit?: number,
    }): CancelablePromise<{
        /**
         * The prefix that was searched.
         */
        query?: string;
        suggestions?: Array<{
            /**
             * The completed term to offer the shopper.
             */
            suggestion?: string;
            /**
             * What the suggestion refers to (`merchant` and `category` with a marketplace operator key).
             */
            kind?: 'product' | 'brand' | 'subcategory' | 'merchant' | 'category';
            /**
             * Marketplace operator key — the merchant (a `merchant` suggestion) or the product's merchant.
             */
            merchant_store_id?: string;
            merchant_store_name?: string;
            category_id?: string;
            product_id?: string;
            product_slug?: string;
            thumbnail_url?: string | null;
            price?: number | null;
            /**
             * Relevance, highest first.
             */
            score?: number;
        }>;
    }> {
        return this.httpRequest.request({
            method: 'GET',
            url: '/v1/search/autocomplete',
            query: {
                'q': q,
                'prefix': prefix,
                'limit': limit,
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
}
