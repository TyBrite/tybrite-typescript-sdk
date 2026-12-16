/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { Pagination } from '../models/Pagination';
import type { Review } from '../models/Review';
import type { ReviewSummary } from '../models/ReviewSummary';
import type { CancelablePromise } from '../core/CancelablePromise';
import type { BaseHttpRequest } from '../core/BaseHttpRequest';
export class ReviewsService {
    constructor(public readonly httpRequest: BaseHttpRequest) {}
    /**
     * List reviews for a product
     * Returns reviews for a product. Publishable keys see only approved reviews.
     * Secret keys can filter by any status including `pending` and `rejected`.
     *
     * The response always includes an aggregate `summary` block with the average
     * rating and star distribution across all approved reviews for the product,
     * regardless of the `status` filter applied to the `reviews` array.
     *
     * **Marketplace:** A marketplace operator key may read approved reviews for a
     * product belonging to one of its merchants. When using an operator key,
     * `store_id` (the merchant who owns the product) is **required**.
     *
     * **Rate limit:** 300 requests/hour per API key.
     *
     * @returns any Reviews retrieved successfully
     * @throws ApiError
     */
    public listReviews({
        productId,
        storeId,
        variantId,
        status = 'approved',
        rating,
        sort = 'newest',
        limit = 20,
        cursor,
    }: {
        /**
         * Filter reviews for this product. Required.
         */
        productId: string,
        /**
         * Marketplace operator key only — and **required** for operator keys. The
         * merchant that owns the product whose reviews you are reading. Ignored when
         * using a single-store key.
         *
         */
        storeId?: string,
        /**
         * Further filter to reviews that mention a specific variant.
         */
        variantId?: string,
        /**
         * Review status filter. Publishable keys always see only `approved` regardless
         * of this parameter. Secret keys can pass `pending`, `rejected`, or `all`.
         *
         */
        status?: 'approved' | 'pending' | 'rejected' | 'all',
        /**
         * Filter to reviews with this exact star rating.
         */
        rating?: number,
        /**
         * Sort order: `newest`/`oldest` by submission date; `highest`/`lowest` by rating.
         *
         */
        sort?: 'newest' | 'oldest' | 'highest' | 'lowest',
        /**
         * Number of reviews to return per page.
         */
        limit?: number,
        /**
         * Pagination cursor from the previous response's `pagination.next_cursor`.
         * Omit for the first page.
         *
         */
        cursor?: string,
    }): CancelablePromise<{
        reviews: Array<Review>;
        pagination: Pagination;
        summary: ReviewSummary;
    }> {
        return this.httpRequest.request({
            method: 'GET',
            url: '/v1/reviews',
            query: {
                'product_id': productId,
                'store_id': storeId,
                'variant_id': variantId,
                'status': status,
                'rating': rating,
                'sort': sort,
                'limit': limit,
                'cursor': cursor,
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
     * Submit a product review
     * Submits a review on behalf of a logged-in customer. Requires both an API
     * key and a customer session token.
     *
     * Reviews are created with `status: "pending"` and must be approved by the
     * store owner before they appear in public listing results.
     *
     * **Authentication:** API key in `Authorization: Bearer` header **and** a
     * customer JWT in the `x-auth-token` header (obtained from
     * `POST /v1/auth/login`).
     *
     * **Duplicate prevention:** A customer may only submit one non-rejected review
     * per product. Attempting a second submission returns `409 Conflict`.
     *
     * **Verified purchase:** If you provide an `order_id` that belongs to the
     * authenticated customer's order history at this store, the review is marked
     * `verified_purchase: true`.
     *
     * **Rate limit:** 10 submissions/hour per IP address.
     *
     * @returns any Review submitted and pending moderation
     * @throws ApiError
     */
    public submitReview({
        requestBody,
        xAuthToken,
        xExternalAuth,
        xIdpToken,
    }: {
        requestBody: {
            /**
             * Product being reviewed.
             */
            product_id: string;
            /**
             * Optional — specific variant being reviewed.
             */
            variant_id?: string;
            /**
             * Optional — the order this review relates to. Providing a valid order
             * that belongs to the authenticated customer marks the review as
             * `verified_purchase: true`.
             *
             */
            order_id?: string;
            /**
             * Star rating from 1 (lowest) to 5 (highest).
             */
            rating: number;
            /**
             * Optional short headline for the review. At most 120 characters unless the store sets another limit.
             */
            title?: string;
            /**
             * Optional full review text. At most 5,000 characters unless the store sets another limit.
             */
            body?: string;
            /**
             * Optional array of image or video URLs attached to the review. Each must be an https link on the platform's media host; at most 5 unless the store sets another limit. Any other host is refused with 400.
             */
            media_urls?: Array<string>;
        },
        /**
         * Customer session JWT from `POST /v1/auth/login` or `POST /v1/auth/verify-otp`. Provide exactly one of `x-auth-token`, `x-external-auth`, or `x-idp-token`.
         */
        xAuthToken?: string,
        /**
         * Bring-your-own-auth assertion for stores that manage authentication in an external identity provider (Auth0, Clerk, Cognito, Firebase, NextAuth, SSO). Provide exactly one of `x-auth-token`, `x-external-auth`, or `x-idp-token`.
         *
         * Format: `<base64url(JSON)>.<base64url(HMAC-SHA256(JSON))>` where the JSON is `{ "external_id": "...", "iat": <unix>, "exp": <unix> }` and the HMAC is keyed on the store's signing secret. Claim lifetime capped at 300 seconds.
         *
         */
        xExternalAuth?: string,
        /**
         * A raw token from the store's own identity provider (e.g. a Firebase ID token). Galactic Core forwards it to the store's configured Auth verifier, which validates it and returns the identity.
         *
         * Verification is fail-closed: if the verifier rejects the token or is unreachable, the request is unauthenticated (`401`). Requires an Auth verifier to be configured for the store. Provide exactly one of `x-auth-token`, `x-external-auth`, or `x-idp-token`.
         *
         */
        xIdpToken?: string,
    }): CancelablePromise<{
        review: Review;
    }> {
        return this.httpRequest.request({
            method: 'POST',
            url: '/v1/reviews',
            headers: {
                'x-auth-token': xAuthToken,
                'x-external-auth': xExternalAuth,
                'x-idp-token': xIdpToken,
            },
            body: requestBody,
            mediaType: 'application/json',
            errors: {
                400: `Invalid request - malformed data or missing required fields`,
                401: `Authentication failed. \`unauthorized\` means the API key is missing or invalid, or the \`x-auth-token\` header is absent. \`invalid_token\` means the \`x-auth-token\` is not a valid sign-in token for this store and environment: expired, revoked, issued by another store, or malformed. A storefront refreshes the session once with \`POST /v1/auth/refresh\` and treats the shopper as signed out if that fails.`,
                402: `The store's subscription is not active, or the store is deactivated. Every API-keyed request for that store answers \`402\` with \`subscription_expired\` until the subscription is renewed.`,
                403: `Insufficient permissions for this key. A GC Connect key that was not granted the operation's scope (for example \`agent:read\` or \`orders:write\`) receives \`insufficient_scope\`, and the message names the scope. A request that needs a secret key (a publishable key on a write, whatever scopes it holds), or a marketplace operator key calling a single-store operation, receives \`forbidden\`. A store whose plan does not include the feature the route belongs to receives \`feature_not_available\`, whatever the key. A publishable key limited to the products that carry any of its tags receives \`out_of_scope\` for a product, variant, promotion, review or quote line outside its slice, and \`endpoint_not_allowed\` on a route that has no slice behaviour. A request that identifies a customer (\`x-auth-token\`, \`x-external-auth\` or \`x-idp-token\`) whose account has been closed receives \`account_closed\`.`,
                404: `Resource not found`,
                409: `Conflict — the request could not be completed because it conflicts with the current state of a resource.
                Common causes:
                - Email already registered to another customer at this store
                - Item already exists in wishlist
                - Idempotency-Key reused with a different request body
                `,
                429: `Too many requests. Three distinct \`429\` codes: \`rate_limited\` (an abuse throttle — too many requests too fast; carries an \`X-RateLimit-Scope: abuse\` header and is NOT counted against your monthly quota), \`guest_limit_reached\` (the same per-address throttle, answered to a guest, a request with no shopper credential, whose per-address hourly budget at this store is lower than a signed-in shopper's) and \`quota_exceeded\` (your plan's monthly request allowance is reached).
                \`guest_limit_reached\` carries \`details\`: \`scope\` is \`guest\`, \`bucket\` is \`browse\`, \`limit\` is the guest budget, \`window_seconds\` is \`3600\`, \`remaining\` is \`0\`, \`reset\` and \`retry_after\` say when the hour ends, \`signed_in_limit\` is the signed-in shopper's budget and \`sign_in_raises_limit\` is \`true\`. A storefront shows its sign-in prompt for this code. A signed-in shopper, and a guest whose budget is not lower than the signed-in one, get \`rate_limited\`.
                On a throttle refusal (\`rate_limited\`, \`guest_limit_reached\`) \`X-RateLimit-Limit\`, \`X-RateLimit-Remaining\` and \`X-RateLimit-Reset\` describe the window that refused the request (the hour, the day or the per-address hour) and \`Retry-After\` is the time until it ends. On \`quota_exceeded\` they describe the monthly allowance.`,
                500: `Internal server error. A 5xx response never carries \`details\`.`,
            },
        });
    }
    /**
     * Get a single review
     * Returns a single review by ID. Publishable keys see only approved reviews —
     * pending or rejected reviews return `404`. Secret keys see all statuses.
     *
     * **Marketplace:** A marketplace operator key may read an approved review that
     * belongs to one of its merchants. When using an operator key, `store_id` (the
     * merchant who owns the reviewed product) is **required**.
     *
     * **Rate limit:** 600 requests/hour per API key.
     *
     * @returns any Review found
     * @throws ApiError
     */
    public getReview({
        id,
        storeId,
    }: {
        /**
         * Review UUID.
         */
        id: string,
        /**
         * Marketplace operator key only — and **required** for operator keys. The
         * merchant that owns the reviewed product. Ignored when using a single-store key.
         *
         */
        storeId?: string,
    }): CancelablePromise<{
        review: Review;
    }> {
        return this.httpRequest.request({
            method: 'GET',
            url: '/v1/reviews/{id}',
            path: {
                'id': id,
            },
            query: {
                'store_id': storeId,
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
     * Delete your own review
     * Permanently deletes a review submitted by the authenticated customer.
     *
     * A customer may only delete the review they themselves wrote — attempting to
     * delete another customer's review returns `403`.
     *
     * **Authentication:** API key in `Authorization: Bearer` header **and** the
     * review author's customer JWT in the `x-auth-token` header (obtained from
     * `POST /v1/auth/login`).
     *
     * **Rate limit:** 300 requests/hour per API key.
     *
     * @returns any Review deleted
     * @throws ApiError
     */
    public deleteReview({
        id,
        xAuthToken,
        xExternalAuth,
        xIdpToken,
    }: {
        /**
         * Review UUID.
         */
        id: string,
        /**
         * Customer JWT for the review's author, from `POST /v1/auth/login` or
         * `POST /v1/auth/verify-otp`. Provide exactly one of `x-auth-token`, `x-external-auth`, or `x-idp-token`.
         *
         */
        xAuthToken?: string,
        /**
         * Bring-your-own-auth assertion for stores that manage authentication in an external identity provider (Auth0, Clerk, Cognito, Firebase, NextAuth, SSO). Provide exactly one of `x-auth-token`, `x-external-auth`, or `x-idp-token`.
         *
         * Format: `<base64url(JSON)>.<base64url(HMAC-SHA256(JSON))>` where the JSON is `{ "external_id": "...", "iat": <unix>, "exp": <unix> }` and the HMAC is keyed on the store's signing secret. Claim lifetime capped at 300 seconds.
         *
         */
        xExternalAuth?: string,
        /**
         * A raw token from the store's own identity provider (e.g. a Firebase ID token). Galactic Core forwards it to the store's configured Auth verifier, which validates it and returns the identity.
         *
         * Verification is fail-closed: if the verifier rejects the token or is unreachable, the request is unauthenticated (`401`). Requires an Auth verifier to be configured for the store. Provide exactly one of `x-auth-token`, `x-external-auth`, or `x-idp-token`.
         *
         */
        xIdpToken?: string,
    }): CancelablePromise<{
        success?: boolean;
        message?: string;
    }> {
        return this.httpRequest.request({
            method: 'DELETE',
            url: '/v1/reviews/{id}',
            path: {
                'id': id,
            },
            headers: {
                'x-auth-token': xAuthToken,
                'x-external-auth': xExternalAuth,
                'x-idp-token': xIdpToken,
            },
            errors: {
                400: `Invalid request - malformed data or missing required fields`,
                401: `Authentication failed. \`unauthorized\` means the API key is missing or invalid, or the \`x-auth-token\` header is absent. \`invalid_token\` means the \`x-auth-token\` is not a valid sign-in token for this store and environment: expired, revoked, issued by another store, or malformed. A storefront refreshes the session once with \`POST /v1/auth/refresh\` and treats the shopper as signed out if that fails.`,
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
     * Mark a review as helpful
     * Increments the `helpful_count` on an approved review. Use this to surface
     * the most useful reviews in your storefront UI.
     *
     * Only approved reviews accept helpful votes. Pending or rejected reviews
     * return `404`.
     *
     * No deduplication is applied — if you need per-customer dedup, track it
     * client-side.
     *
     * **Rate limit:** 60 requests/hour per IP address.
     *
     * @returns any Helpful count incremented
     * @throws ApiError
     */
    public markReviewHelpful({
        id,
    }: {
        /**
         * Review UUID.
         */
        id: string,
    }): CancelablePromise<{
        /**
         * Updated helpful count.
         */
        helpful_count: number;
    }> {
        return this.httpRequest.request({
            method: 'POST',
            url: '/v1/reviews/{id}/helpful',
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
