/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { LeadForm } from '../models/LeadForm';
import type { LeadFormSubmission } from '../models/LeadFormSubmission';
import type { LeadFormToken } from '../models/LeadFormToken';
import type { Lookbook } from '../models/Lookbook';
import type { Post } from '../models/Post';
import type { CancelablePromise } from '../core/CancelablePromise';
import type { BaseHttpRequest } from '../core/BaseHttpRequest';
export class CmsService {
    constructor(public readonly httpRequest: BaseHttpRequest) {}
    /**
     * List blog posts
     * Blog posts and lookbooks belong to the store's plan: when the plan does not include them this returns `403` `feature_not_available`. The content is kept, and is served again as it was when the plan includes it.
     *
     * List the store's published blog posts, newest first, with cursor-based pagination. Posts may
     * be commerce-aware (shoppable) and link to products in the catalog (`product_count` on each
     * item).
     *
     * **Auth:** read-only; accepts both publishable (`tybrite_pk_*`) and secret (`tybrite_sk_*`) API
     * keys, so it can be called directly from the storefront. No customer session required.
     *
     * **When to use:** render a blog index or editorial feed. Filter by category with `?category=`
     * (a category **slug**), cap page size with `limit` (default 20, max 100), and page through with
     * the `cursor` returned in `pagination.next_cursor` while `pagination.has_more` is `true`. Use
     * `getPost` to fetch a single post's full `content`.
     *
     * **Limited publishable keys.** Only posts inside the key's part of the catalogue are returned.
     *
     * @returns any Success
     * @throws ApiError
     */
    public listPosts({
        category,
        limit = 20,
        cursor,
        fields,
    }: {
        /**
         * Filter posts by category slug
         */
        category?: string,
        limit?: number,
        /**
         * Cursor for pagination (base64-encoded)
         */
        cursor?: string,
        /**
         * Comma-separated list of fields to include in the response.
         *
         * **Allowed Fields:**
         * - `id`, `title`, `slug`, `excerpt`, `featured_image`, `video`
         * - `category_id`, `category_name`, `category_slug`, `category_icon`
         * - `author_name`, `author_avatar`, `status`, `published_at`
         * - `view_count`, `product_count`, `seo_title`, `seo_description`
         * - `created_at`, `updated_at`
         *
         * The article body (`content`) and its embedded `products` and `lookbooks` are returned by
         * `GET /v1/posts/{slug}`, not here — requesting one of them on the listing is a `400`.
         *
         */
        fields?: string,
    }): CancelablePromise<{
        posts?: Array<Post>;
        pagination?: {
            limit?: number;
            next_cursor?: string | null;
            has_more?: boolean;
        };
    }> {
        return this.httpRequest.request({
            method: 'GET',
            url: '/v1/posts',
            query: {
                'category': category,
                'limit': limit,
                'cursor': cursor,
                'fields': fields,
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
     * Get blog post by slug
     * Blog posts and lookbooks belong to the store's plan: when the plan does not include them this returns `403` `feature_not_available`. The content is kept, and is served again as it was when the plan includes it. Retrieve a single published blog post by its URL slug, including full `content` and any linked products (for shoppable posts). `content` is an Editor.js document (`time`, `version`, `blocks`), or `null` for a post with no body; the block types and rendering rules are described on the `PostContent` schema. Read-only; accepts both publishable (`tybrite_pk_*`) and secret (`tybrite_sk_*`) API keys. Returns 404 if no published post matches the slug.
     * **Limited publishable keys.** A post outside the key's part of the catalogue answers `404`.
     * @returns Post Success
     * @throws ApiError
     */
    public getPost({
        slug,
        fields,
        visitorId,
        sessionId,
        xVisitorId,
        xSessionId,
    }: {
        slug: string,
        /**
         * Comma-separated list of fields to include in the response.
         *
         * **Allowed Fields:**
         * - `id`, `title`, `slug`, `excerpt`, `content`, `featured_image`, `video`
         * - `category_id`, `category_name`, `category_slug`, `category_icon`
         * - `author_name`, `author_avatar`, `status`, `published_at`
         * - `view_count`, `product_count`, `seo_title`, `seo_description`
         * - `created_at`, `updated_at`, `products`, `lookbooks`
         *
         */
        fields?: string,
        /**
         * Identifies the shopper viewing the post, so the view is attributed to them in
         * your content analytics. Send the same value you use for other storefront
         * analytics calls. When omitted, the view is attributed to a coarse fallback
         * derived from the request, so repeat views by one shopper may not group together.
         *
         * The `x-visitor-id` header carries the same value and takes precedence.
         *
         */
        visitorId?: string,
        /**
         * Groups this view into a browsing session. When omitted, a session is derived
         * from the visitor identity.
         *
         * The `x-session-id` header carries the same value and takes precedence.
         *
         */
        sessionId?: string,
        /**
         * Header form of `visitor_id`. Takes precedence over the query parameter when both are sent.
         */
        xVisitorId?: string,
        /**
         * Header form of `session_id`. Takes precedence over the query parameter when both are sent.
         */
        xSessionId?: string,
    }): CancelablePromise<Post> {
        return this.httpRequest.request({
            method: 'GET',
            url: '/v1/posts/{slug}',
            path: {
                'slug': slug,
            },
            headers: {
                'x-visitor-id': xVisitorId,
                'x-session-id': xSessionId,
            },
            query: {
                'fields': fields,
                'visitor_id': visitorId,
                'session_id': sessionId,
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
     * Most-read blog posts
     * Blog posts and lookbooks belong to the store's plan: when the plan does not include them this returns `403` `feature_not_available`. The content is kept, and is served again as it was when the plan includes it. The posts being read most, ranked by reads per day over a recent window. Read-only; accepts both publishable (`tybrite_pk_*`) and secret (`tybrite_sk_*`) API keys.
     *
     * The window widens — 7, then 21, 45 and 90 days — until enough posts qualify, and the one that was used is returned as `window_days`. A blog that publishes occasionally has quiet weeks, and a shelf that is empty half the time is worse than one that describes a longer period honestly. Render the period beside the list rather than claiming "this week" for all of them.
     *
     * `reads_per_day` is normalised by the window, so the figure stays comparable as the window widens. It ranks the list; it is not a view counter and is not intended to be shown as one.
     * @returns any Ranked posts, and the window they were ranked over.
     * @throws ApiError
     */
    public getTrendingPosts({
        limit = 6,
    }: {
        /**
         * How many posts to return.
         */
        limit?: number,
    }): CancelablePromise<{
        posts?: Array<{
            id?: string;
            title?: string;
            slug?: string;
            excerpt?: string | null;
            featured_image?: string | null;
            /**
             * Optional cover video; `featured_image` stays the poster and the fallback.
             */
            video?: string | null;
            published_at?: string | null;
            reads_per_day?: number;
        }>;
        /**
         * The window these rankings cover, in days.
         */
        window_days?: number;
    }> {
        return this.httpRequest.request({
            method: 'GET',
            url: '/v1/posts/trending',
            query: {
                'limit': limit,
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
     * Posts related to this one
     * Blog posts and lookbooks belong to the store's plan: when the plan does not include them this returns `403` `feature_not_available`. The content is kept, and is served again as it was when the plan includes it. Posts related to the given one, ranked server-side so a storefront does not compute similarity in the browser. Read-only; accepts both publishable (`tybrite_pk_*`) and secret (`tybrite_sk_*`) API keys. Returns 404 if no published post matches the slug.
     *
     * Ranking combines what the writing is about with the topics two posts share and how recent each one is, and nudges a post from a different category up between otherwise equal results.
     *
     * **`score` is diagnostic — render `reason` instead.** The list is ordered by a rank that includes the category nudge, so the scores are not always decreasing: a post scoring 0.458 can legitimately sit above one scoring 0.511. Shown to a reader that looks like a sorting fault, whereas `reason` ("Closely related subject") is something they can act on.
     *
     * The list is topped up to at least three entries when few posts qualify, since a shelf of one reads as a fault rather than a short list. Topped-up entries score strictly below the weakest genuine match and carry the reason "More from this blog".
     *
     * `degraded` is true when the post has no stored vector yet — newly published, most often — and the ranking used topics and recency alone. The list is still returned.
     * @returns any Related posts, most relevant first.
     * @throws ApiError
     */
    public getRelatedPosts({
        slug,
        limit = 4,
    }: {
        slug: string,
        /**
         * How many related posts to return.
         */
        limit?: number,
    }): CancelablePromise<{
        /**
         * The post these are related to.
         */
        anchor?: {
            id?: string;
            slug?: string;
            title?: string;
        };
        related?: Array<{
            id?: string;
            title?: string;
            slug?: string;
            excerpt?: string | null;
            featured_image?: string | null;
            /**
             * Optional cover video; `featured_image` stays the poster and the fallback.
             */
            video?: string | null;
            published_at?: string | null;
            /**
             * Diagnostic relevance. Not ordered monotonically — render `reason`.
             */
            score?: number;
            /**
             * Why this post is here, in words fit to show a reader.
             */
            reason?: string;
        }>;
        /**
         * True when the post had no stored vector and ranking used topics and recency alone.
         */
        degraded?: boolean;
    }> {
        return this.httpRequest.request({
            method: 'GET',
            url: '/v1/posts/{slug}/related',
            path: {
                'slug': slug,
            },
            query: {
                'limit': limit,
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
     * List lookbooks
     * Blog posts and lookbooks belong to the store's plan: when the plan does not include them this returns `403` `feature_not_available`. The content is kept, and is served again as it was when the plan includes it. List the store's published shoppable lookbooks (curated, image-led product galleries), newest first, with cursor-based pagination. Read-only; accepts both publishable (`tybrite_pk_*`) and secret (`tybrite_sk_*`) API keys.
     * **Limited publishable keys.** Only lookbooks inside the key's part of the catalogue are returned.
     * @returns any Success
     * @throws ApiError
     */
    public listLookbooks({
        limit = 20,
        cursor,
        fields,
    }: {
        limit?: number,
        /**
         * Cursor for pagination (base64-encoded)
         */
        cursor?: string,
        /**
         * Comma-separated list of fields to include in the response.
         *
         * **Allowed Fields:**
         * - `id`, `title`, `slug`, `description`, `featured_image`, `video`
         * - `status`, `published_at`, `created_at`, `updated_at`
         *
         * The gallery (`images`, with its shoppable hotspots) and `collection_id` are returned by
         * `GET /v1/lookbooks/{slug}`, not here — requesting one on the listing is a `400`.
         *
         */
        fields?: string,
    }): CancelablePromise<{
        lookbooks?: Array<Lookbook>;
        pagination?: {
            limit?: number;
            next_cursor?: string | null;
            has_more?: boolean;
        };
    }> {
        return this.httpRequest.request({
            method: 'GET',
            url: '/v1/lookbooks',
            query: {
                'limit': limit,
                'cursor': cursor,
                'fields': fields,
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
     * Get lookbook details by slug
     * Blog posts and lookbooks belong to the store's plan: when the plan does not include them this returns `403` `feature_not_available`. The content is kept, and is served again as it was when the plan includes it. Retrieve a single published lookbook by its URL slug, including its images and the products featured in each. Read-only; accepts both publishable (`tybrite_pk_*`) and secret (`tybrite_sk_*`) API keys. Returns 404 if no published lookbook matches the slug.
     * **Limited publishable keys.** A lookbook outside the key's part of the catalogue answers `404`.
     * @returns Lookbook Success
     * @throws ApiError
     */
    public getLookbook({
        slug,
        fields,
        visitorId,
        sessionId,
        xVisitorId,
        xSessionId,
    }: {
        slug: string,
        /**
         * Comma-separated list of fields to include in the response.
         *
         * **Allowed Fields:**
         * - `id`, `title`, `slug`, `description`, `featured_image`, `video`
         * - `collection_id`, `published_at`, `created_at`, `images`
         *
         */
        fields?: string,
        /**
         * Identifies the shopper viewing the lookbook, so the view is attributed to them in
         * your content analytics. Send the same value you use for other storefront
         * analytics calls. When omitted, the view is attributed to a coarse fallback
         * derived from the request, so repeat views by one shopper may not group together.
         *
         * The `x-visitor-id` header carries the same value and takes precedence.
         *
         */
        visitorId?: string,
        /**
         * Groups this view into a browsing session. When omitted, a session is derived
         * from the visitor identity.
         *
         * The `x-session-id` header carries the same value and takes precedence.
         *
         */
        sessionId?: string,
        /**
         * Header form of `visitor_id`. Takes precedence over the query parameter when both are sent.
         */
        xVisitorId?: string,
        /**
         * Header form of `session_id`. Takes precedence over the query parameter when both are sent.
         */
        xSessionId?: string,
    }): CancelablePromise<Lookbook> {
        return this.httpRequest.request({
            method: 'GET',
            url: '/v1/lookbooks/{slug}',
            path: {
                'slug': slug,
            },
            headers: {
                'x-visitor-id': xVisitorId,
                'x-session-id': xSessionId,
            },
            query: {
                'fields': fields,
                'visitor_id': visitorId,
                'session_id': sessionId,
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
     * Subscribe an email to the store's newsletter
     * Capture a storefront newsletter signup. Email is the identity — this works for anonymous
     * visitors and signed-in shoppers alike (a signed-in storefront simply prefills the email
     * field). When the store has connected a marketing tool, a subscriber is synced to the
     * merchant's chosen list once the subscription is confirmed.
     *
     * **Auth:** accepts both publishable (`tybrite_pk_*`) and secret (`tybrite_sk_*`) API keys, so
     * it can be called directly from the storefront. No customer session required.
     *
     * **Confirmation by email:** by default (the merchant can switch it off) the address is recorded as
     * awaiting confirmation and receives an email, in the store's name, with a link that is valid for
     * seven days and works once. The address joins the list, and receives the store's emails, only when
     * its owner follows the link. The call answers `202` with
     * `pending_confirmation: true`, and the answer is the same whether the address is new, already
     * waiting, already subscribed or had unsubscribed, so it does not reveal who is on the list. An
     * address already subscribed is sent nothing. A repeat request for an address inside ten minutes sends
     * no second email, and a store that is sent a very large number of confirmation emails in an hour is
     * answered `429` until the hour passes.
     *
     * **Signed-in shoppers:** a request that carries the shopper's own sign-in token (`x-auth-token`,
     * `x-external-auth` or `x-idp-token`) for the customer who owns that address subscribes at once and
     * sends no email: `201` for a new subscription, `200` with `already_subscribed: true` when the
     * address was already on the list or had unsubscribed. A token that does not belong to the owner of
     * the address is treated as no token: the address is sent the confirmation email.
     *
     * **Confirmation switched off:** a new address is subscribed at once (`201`) and a repeat returns `200`
     * with `already_subscribed: true`. An address that had unsubscribed is still sent a confirmation
     * email (`202`), and a publishable key alone never re-subscribes an address that opted out.
     *
     * @returns any The address is already subscribed (confirmation switched off, or the request carried the owner's own sign-in token), or an address that had unsubscribed was subscribed again with the owner's own sign-in token.
     * @throws ApiError
     */
    public subscribeNewsletter({
        requestBody,
        xAuthToken,
        xExternalAuth,
        xIdpToken,
    }: {
        requestBody: {
            /**
             * The subscriber's email address.
             */
            email: string;
            /**
             * Optional free-text label for where the signup happened (e.g. a blog post or lookbook slug, or `footer`). Surfaced to the merchant and forwarded as an event property.
             */
            source?: string | null;
        },
        /**
         * The signed-in shopper's token. Optional; it lets a signed-in shopper subscribe their own address without a confirmation email. Provide at most one of `x-auth-token`, `x-external-auth`, or `x-idp-token`.
         */
        xAuthToken?: string,
        /**
         * Bring-your-own-auth assertion identifying the customer. Provide at most one of `x-auth-token`, `x-external-auth`, or `x-idp-token`.
         */
        xExternalAuth?: string,
        /**
         * A raw token from the store's own identity provider. Provide at most one of `x-auth-token`, `x-external-auth`, or `x-idp-token`.
         */
        xIdpToken?: string,
    }): CancelablePromise<{
        subscribed?: boolean;
        already_subscribed?: boolean;
    }> {
        return this.httpRequest.request({
            method: 'POST',
            url: '/v1/newsletter/subscribe',
            headers: {
                'x-auth-token': xAuthToken,
                'x-external-auth': xExternalAuth,
                'x-idp-token': xIdpToken,
            },
            body: requestBody,
            mediaType: 'application/json',
            errors: {
                400: `Invalid request - malformed data or missing required fields`,
                401: `Authentication failed - invalid or missing API key`,
                402: `The store's subscription is not active, or the store is deactivated. Every API-keyed request for that store answers \`402\` with \`subscription_expired\` until the subscription is renewed.`,
                403: `A GC Connect key without the operation's scope (\`insufficient_scope\`). A shopper whose account has been closed receives \`account_closed\`.`,
                429: `Too many requests. Three distinct \`429\` codes: \`rate_limited\` (an abuse throttle — too many requests too fast; carries an \`X-RateLimit-Scope: abuse\` header and is NOT counted against your monthly quota), \`guest_limit_reached\` (the same per-address throttle, answered to a guest, a request with no shopper credential, whose per-address hourly budget at this store is lower than a signed-in shopper's) and \`quota_exceeded\` (your plan's monthly request allowance is reached).
                \`guest_limit_reached\` carries \`details\`: \`scope\` is \`guest\`, \`bucket\` is \`browse\`, \`limit\` is the guest budget, \`window_seconds\` is \`3600\`, \`remaining\` is \`0\`, \`reset\` and \`retry_after\` say when the hour ends, \`signed_in_limit\` is the signed-in shopper's budget and \`sign_in_raises_limit\` is \`true\`. A storefront shows its sign-in prompt for this code. A signed-in shopper, and a guest whose budget is not lower than the signed-in one, get \`rate_limited\`.
                On a throttle refusal (\`rate_limited\`, \`guest_limit_reached\`) \`X-RateLimit-Limit\`, \`X-RateLimit-Remaining\` and \`X-RateLimit-Reset\` describe the window that refused the request (the hour, the day or the per-address hour) and \`Retry-After\` is the time until it ends. On \`quota_exceeded\` they describe the monthly allowance.`,
                500: `Internal server error. A 5xx response never carries \`details\`.`,
            },
        });
    }
    /**
     * Get a lead form
     * Returns the published definition of a lead form: its title, the questions it asks beyond the
     * email address, the consent wording to display, whether a challenge is asked for, and the
     * name of the hidden field to render. A storefront draws the form from this response, requests a
     * `form_token` from `POST /v1/lead-forms/{slug}/token` when the form is shown, and sends the
     * answers to `POST /v1/lead-forms/{slug}/submit`.
     *
     * **Auth:** accepts both publishable (`tybrite_pk_*`) and secret (`tybrite_sk_*`) API keys.
     *
     * **Caching:** the response is cacheable and changes when the merchant edits the form. It carries
     * no per-visitor data; the `form_token` comes from its own endpoint.
     *
     * A form that is a draft, archived, or does not exist, and a form on a store whose plan does not
     * include lead forms, answer `404`.
     *
     * **Limited publishable keys.** Available unchanged, except that a form the merchant excluded for the
     * key answers `404`.
     *
     * @returns LeadForm The form definition.
     * @throws ApiError
     */
    public getLeadForm({
        slug,
    }: {
        /**
         * The form's address, lowercase letters, digits and hyphens, starting with a letter.
         */
        slug: string,
    }): CancelablePromise<LeadForm> {
        return this.httpRequest.request({
            method: 'GET',
            url: '/v1/lead-forms/{slug}',
            path: {
                'slug': slug,
            },
            errors: {
                400: `The form address is not valid.`,
                401: `Authentication failed - invalid or missing API key`,
                402: `The store's subscription is not active, or the store is deactivated. Every API-keyed request for that store answers \`402\` with \`subscription_expired\` until the subscription is renewed.`,
                403: `Insufficient permissions for this key. A GC Connect key that was not granted the operation's scope (for example \`agent:read\` or \`orders:write\`) receives \`insufficient_scope\`, and the message names the scope. A request that needs a secret key (a publishable key on a write, whatever scopes it holds), or a marketplace operator key calling a single-store operation, receives \`forbidden\`. A store whose plan does not include the feature the route belongs to receives \`feature_not_available\`, whatever the key. A publishable key limited to the products that carry any of its tags receives \`out_of_scope\` for a product, variant, promotion, review or quote line outside its slice, and \`endpoint_not_allowed\` on a route that has no slice behaviour.`,
                404: `The form does not exist or is not available, including when the store's plan does not include lead forms.`,
                429: `Too many requests. Three distinct \`429\` codes: \`rate_limited\` (an abuse throttle — too many requests too fast; carries an \`X-RateLimit-Scope: abuse\` header and is NOT counted against your monthly quota), \`guest_limit_reached\` (the same per-address throttle, answered to a guest, a request with no shopper credential, whose per-address hourly budget at this store is lower than a signed-in shopper's) and \`quota_exceeded\` (your plan's monthly request allowance is reached).
                \`guest_limit_reached\` carries \`details\`: \`scope\` is \`guest\`, \`bucket\` is \`browse\`, \`limit\` is the guest budget, \`window_seconds\` is \`3600\`, \`remaining\` is \`0\`, \`reset\` and \`retry_after\` say when the hour ends, \`signed_in_limit\` is the signed-in shopper's budget and \`sign_in_raises_limit\` is \`true\`. A storefront shows its sign-in prompt for this code. A signed-in shopper, and a guest whose budget is not lower than the signed-in one, get \`rate_limited\`.
                On a throttle refusal (\`rate_limited\`, \`guest_limit_reached\`) \`X-RateLimit-Limit\`, \`X-RateLimit-Remaining\` and \`X-RateLimit-Reset\` describe the window that refused the request (the hour, the day or the per-address hour) and \`Retry-After\` is the time until it ends. On \`quota_exceeded\` they describe the monthly allowance.`,
                500: `The form could not be loaded.`,
            },
        });
    }
    /**
     * Get a lead form token
     * Returns the signed token a submission must carry. Request it when the form is shown, so that it
     * is at least two seconds old by the time the shopper submits. A token is valid for one form on one
     * store for seven days and carries no data. The response is never cached.
     *
     * **Auth:** accepts both publishable (`tybrite_pk_*`) and secret (`tybrite_sk_*`) API keys.
     *
     * **Rate limits:** per address and store. A secret key is called from the merchant's server and
     * should send the shopper's address in `X-Forwarded-Shopper-Ip`.
     *
     * **Limited publishable keys.** Available unchanged, except that a form the merchant excluded for the
     * key answers `404`.
     *
     * @returns LeadFormToken The token.
     * @throws ApiError
     */
    public createLeadFormToken({
        slug,
        xForwardedShopperIp,
    }: {
        /**
         * The form's address.
         */
        slug: string,
        /**
         * The shopper's IP address. Honoured on a secret key only.
         */
        xForwardedShopperIp?: string,
    }): CancelablePromise<LeadFormToken> {
        return this.httpRequest.request({
            method: 'POST',
            url: '/v1/lead-forms/{slug}/token',
            path: {
                'slug': slug,
            },
            headers: {
                'X-Forwarded-Shopper-Ip': xForwardedShopperIp,
            },
            errors: {
                400: `The form address is not valid.`,
                401: `Authentication failed - invalid or missing API key`,
                402: `The store's subscription is not active, or the store is deactivated. Every API-keyed request for that store answers \`402\` with \`subscription_expired\` until the subscription is renewed.`,
                403: `Insufficient permissions for this key. A GC Connect key that was not granted the operation's scope (for example \`agent:read\` or \`orders:write\`) receives \`insufficient_scope\`, and the message names the scope. A request that needs a secret key (a publishable key on a write, whatever scopes it holds), or a marketplace operator key calling a single-store operation, receives \`forbidden\`. A store whose plan does not include the feature the route belongs to receives \`feature_not_available\`, whatever the key. A publishable key limited to the products that carry any of its tags receives \`out_of_scope\` for a product, variant, promotion, review or quote line outside its slice, and \`endpoint_not_allowed\` on a route that has no slice behaviour.`,
                429: `Too many requests from this address.`,
                500: `The token could not be issued.`,
            },
        });
    }
    /**
     * Submit a lead form
     * Records a signup through a lead form: the shopper's email address, their answers to the form's
     * questions, and the consents they gave. The shopper is added to the store's subscribers, and the
     * submission, with the form's labels and consent wording as they were at that moment, is kept for
     * the merchant.
     *
     * **Auth:** accepts both publishable (`tybrite_pk_*`) and secret (`tybrite_sk_*`) API keys. No
     * customer session is required.
     *
     * **Validation:** the form's field definitions decide what is accepted. A key in `answers` that
     * the form does not define is ignored. Phone answers are converted to E.164 using the store's
     * country when the shopper omits a country code. Consent is recorded only from the `consents`
     * booleans; the wording stored is the form's own.
     *
     * **Uniform response:** a first signup and a repeat signup by the same email both return `200` with
     * the same shape. Every submission appends to the form's history.
     *
     * **Spam protection:** the field named by `hp_field` on the form is rendered hidden; a submission
     * that fills it is acknowledged with a normal `200` and discarded. The same applies to a submission
     * that carries a `form_token` that is forged, issued for another form, or older than seven days, one made within two seconds of the token being issued, and (once the platform requires it) one with no token, and one
     * whose answers are mostly links or whose email address is a throwaway domain. Where the form
     * reports `captcha.available`, it may also require a challenge: send the widget's result as
     * `captcha_token`; when a challenge is required and verification is unavailable, the request answers
     * `503`. Where `captcha.available` is false no challenge is asked for and the other protections apply.
     *
     * **Rate limits:** per address and per form, and per email address per form. A secret key is
     * called from the merchant's server, so it should send the shopper's address in
     * `X-Forwarded-Shopper-Ip`; without it, every request on that key counts as one address. The header is
     * ignored on a publishable key, which is called from the shopper's own browser.
     *
     * **Advertising conversions:** a secret key should also send the shopper's country in
     * `X-Forwarded-Shopper-Country`. A submission from the European Economic Area, or from a country that is not
     * known, is stored but never reported to advertising conversion partners.
     *
     * **Idempotency:** a request that repeats an `Idempotency-Key` with the same body returns the
     * original result without recording a second submission; the same key with a different body answers `409`.
     *
     * **Limited publishable keys.** Available unchanged, except that a form the merchant excluded for the
     * key answers `404`.
     *
     * @returns LeadFormSubmission The submission was accepted.
     * @throws ApiError
     */
    public submitLeadForm({
        slug,
        requestBody,
        idempotencyKey,
        xForwardedShopperIp,
        xForwardedShopperCountry,
    }: {
        /**
         * The form's address.
         */
        slug: string,
        /**
         * Up to 16 KB of JSON, sent as `application/json`.
         */
        requestBody: {
            /**
             * The shopper's email address.
             */
            email: string;
            /**
             * Answers keyed by field `name`, at most 30. A `multiselect` answer is an array.
             */
            answers?: Record<string, any>;
            /**
             * The consents the shopper gave.
             */
            consents?: {
                email?: boolean;
                sms?: boolean;
            };
            /**
             * The challenge widget's result. Required when the form's `captcha.required` is true, or when a refusal with reason `captcha_required` asks for it.
             */
            captcha_token?: string;
            /**
             * The token returned by `POST /v1/lead-forms/{slug}/token`. A submission with an invalid token is acknowledged and discarded; one with no token is accepted but held to a tighter per-address limit and answers `429` past it.
             */
            form_token?: string;
            /**
             * The hidden field named by the form's `hp_field`. Leave empty.
             */
            website_url?: string;
            /**
             * A label for where the signup happened. At most 200 characters.
             */
            source?: string;
            /**
             * The page the form was on. At most 500 characters.
             */
            page_url?: string;
            /**
             * Campaign parameters, up to 10 string entries.
             */
            utm?: Record<string, string>;
        },
        /**
         * A unique string of 1 to 255 printable characters that identifies this submission.
         */
        idempotencyKey?: string,
        /**
         * The shopper's IP address. Honoured on a secret key only.
         */
        xForwardedShopperIp?: string,
        /**
         * The shopper's two-letter country code. Honoured on a secret key only. When the country is not known (the header is absent, malformed or `XX`), the submission is stored but is not reported to advertising conversion partners.
         */
        xForwardedShopperCountry?: string,
    }): CancelablePromise<LeadFormSubmission> {
        return this.httpRequest.request({
            method: 'POST',
            url: '/v1/lead-forms/{slug}/submit',
            path: {
                'slug': slug,
            },
            headers: {
                'Idempotency-Key': idempotencyKey,
                'X-Forwarded-Shopper-Ip': xForwardedShopperIp,
                'X-Forwarded-Shopper-Country': xForwardedShopperCountry,
            },
            body: requestBody,
            mediaType: 'application/json',
            errors: {
                400: `The submission is not valid. \`details.field\` names the answer and \`details.reason\` says why.`,
                401: `Authentication failed - invalid or missing API key`,
                402: `The store's subscription is not active, or the store is deactivated. Every API-keyed request for that store answers \`402\` with \`subscription_expired\` until the subscription is renewed.`,
                404: `The form does not exist or is not available.`,
                409: `The \`Idempotency-Key\` was already used with a different submission.`,
                429: `Too many requests. Three distinct \`429\` codes: \`rate_limited\` (an abuse throttle — too many requests too fast; carries an \`X-RateLimit-Scope: abuse\` header and is NOT counted against your monthly quota), \`guest_limit_reached\` (the same per-address throttle, answered to a guest, a request with no shopper credential, whose per-address hourly budget at this store is lower than a signed-in shopper's) and \`quota_exceeded\` (your plan's monthly request allowance is reached).
                \`guest_limit_reached\` carries \`details\`: \`scope\` is \`guest\`, \`bucket\` is \`browse\`, \`limit\` is the guest budget, \`window_seconds\` is \`3600\`, \`remaining\` is \`0\`, \`reset\` and \`retry_after\` say when the hour ends, \`signed_in_limit\` is the signed-in shopper's budget and \`sign_in_raises_limit\` is \`true\`. A storefront shows its sign-in prompt for this code. A signed-in shopper, and a guest whose budget is not lower than the signed-in one, get \`rate_limited\`.
                On a throttle refusal (\`rate_limited\`, \`guest_limit_reached\`) \`X-RateLimit-Limit\`, \`X-RateLimit-Remaining\` and \`X-RateLimit-Reset\` describe the window that refused the request (the hour, the day or the per-address hour) and \`Retry-After\` is the time until it ends. On \`quota_exceeded\` they describe the monthly allowance.`,
                500: `The form could not be submitted.`,
                503: `The challenge could not be verified. The submission was not recorded; retry shortly.`,
            },
        });
    }
}
