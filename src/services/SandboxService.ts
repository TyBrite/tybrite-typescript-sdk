/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { SandboxB2bBuyerAccount } from '../models/SandboxB2bBuyerAccount';
import type { SandboxCampaign } from '../models/SandboxCampaign';
import type { SandboxGiftCard } from '../models/SandboxGiftCard';
import type { SandboxPricingRule } from '../models/SandboxPricingRule';
import type { SandboxPromotion } from '../models/SandboxPromotion';
import type { SandboxStockLevel } from '../models/SandboxStockLevel';
import type { CancelablePromise } from '../core/CancelablePromise';
import type { BaseHttpRequest } from '../core/BaseHttpRequest';
export class SandboxService {
    constructor(public readonly httpRequest: BaseHttpRequest) {}
    /**
     * Reset your sandbox data
     * Wipes all of your store's **sandbox** test data immediately — orders, customers, carts,
     * wishlists, returns, store credits, reviews, messages, analytics events, webhook events and
     * more — so you can start a test run from a clean slate without waiting for the automatic
     * 30-day cleanup. Your **live** data and your store configuration are never touched.
     *
     * **Requires a secret test key** (`tybrite_sk_test_*`). Publishable keys and live keys are
     * rejected. The data is gone when the response arrives. Returns `204 No Content` when the reset is
     * complete, or `202` when many products had holds on their stock and the last of those holds are still
     * being cleared; `holds_remaining` counts them, and they clear within seconds (a hold that is not cleared
     * expires on its own within 30 seconds). `DELETE /v1/sandbox/data` does the same thing.
     *
     * @returns any Sandbox data wiped; the stock holds of the products in `holds_remaining` are still being cleared.
     * @throws ApiError
     */
    public resetSandbox(): CancelablePromise<{
        status: 'accepted';
        /**
         * Products whose stock holds are still being cleared.
         */
        holds_remaining: number;
    }> {
        return this.httpRequest.request({
            method: 'POST',
            url: '/v1/sandbox/reset',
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
     * Reset your sandbox data (alias)
     * Alias of `POST /v1/sandbox/reset` — wipes all of your store's sandbox test data immediately.
     * Requires a secret test key (`tybrite_sk_test_*`). Returns `204 No Content`, or `202` with
     * `holds_remaining` as `POST /v1/sandbox/reset` does.
     *
     * @returns any Sandbox data wiped; the stock holds of the products in `holds_remaining` are still being cleared.
     * @throws ApiError
     */
    public deleteSandboxData(): CancelablePromise<{
        status: 'accepted';
        /**
         * Products whose stock holds are still being cleared.
         */
        holds_remaining: number;
    }> {
        return this.httpRequest.request({
            method: 'DELETE',
            url: '/v1/sandbox/data',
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
     * Fast-forward sandbox time
     * Advances time for your **sandbox** data so time-dependent behavior happens now instead of
     * after a real wait. Back-dates your sandbox abandoned carts, stock reservations and analytics
     * events by `advance_days`, then runs the expiry/rollup jobs — so, for example, abandoned-cart
     * windows elapse, reserved stock is released, and analytics roll forward, all without waiting.
     *
     * Only your sandbox data is affected; live data is never touched. The response reports what was
     * shifted and what was intentionally not (see `not_shifted`).
     *
     * Requires a secret test key (`tybrite_sk_test_*`).
     *
     * @returns any Sandbox time advanced.
     * @throws ApiError
     */
    public advanceSandboxTime({
        requestBody,
    }: {
        requestBody: {
            /**
             * Number of days to fast-forward (1–3650).
             */
            advance_days: number;
        },
    }): CancelablePromise<{
        advanced_days?: number;
        /**
         * Per-area count of sandbox rows moved.
         */
        shifted?: Record<string, any>;
        /**
         * What the shift made past due and expired.
         */
        expired?: {
            stock_reservations?: number;
        };
        /**
         * The expiry and rollup jobs run for this store's sandbox after the shift.
         */
        crons_run?: Array<string>;
        /**
         * Areas intentionally not affected, with the reason.
         */
        not_shifted?: Record<string, any>;
    }> {
        return this.httpRequest.request({
            method: 'POST',
            url: '/v1/sandbox/time',
            body: requestBody,
            mediaType: 'application/json',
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
     * Replay a sandbox webhook event
     * Queues a re-send of a previously-recorded **sandbox** webhook event to your matching, enabled
     * webhook endpoints and answers `202` at once; the deliveries are sent in the background. So you
     * can re-test your handler without recreating the underlying order, customer, etc., and read each
     * delivery's outcome in the event's delivery log (`GET /v1/webhook_events/{id}`). A replay with no
     * enabled or subscribed endpoint returns 400. Identify the event either by `event_id`, or by `type`
     * to replay the most recent sandbox event of that type for your store. The original event is unchanged.
     *
     * Requires a secret test key (`tybrite_sk_test_*`).
     *
     * @returns any Replay accepted; the deliveries are queued.
     * @throws ApiError
     */
    public replaySandboxWebhook({
        requestBody,
    }: {
        requestBody: {
            /**
             * The id of the sandbox webhook event to replay. Provide this or `type`.
             */
            event_id?: string;
            /**
             * Replay the most recent sandbox event of this type (e.g. `order.created`). Provide this or `event_id`.
             */
            type?: string;
        },
    }): CancelablePromise<{
        replayed_event_id: string;
        event_id: string;
        status: 'accepted';
        /**
         * Number of endpoints queued.
         */
        queued?: number;
        /**
         * Number of enabled endpoints subscribed to the event.
         */
        total_endpoints?: number;
        /**
         * Always `null`; one request queues every subscribed endpoint.
         */
        next_offset?: number | null;
    }> {
        return this.httpRequest.request({
            method: 'POST',
            url: '/v1/sandbox/webhooks/replay',
            body: requestBody,
            mediaType: 'application/json',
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
     * Create a sandbox promotion
     * Creates a promotion in your **sandbox** so you can apply a discount to a sandbox order.
     *
     * Promotions are environment-scoped: a test key resolves only sandbox promotions and a live key
     * only real ones. Because promotions are otherwise created by the merchant in their admin — which
     * always writes production — this endpoint is how a promotion comes to exist in your sandbox at
     * all.
     *
     * Every field is optional; the defaults produce an active percentage promotion that starts today
     * and runs for 30 days. The environment is always set to `sandbox` by Galactic Core and is never
     * read from the request body.
     *
     * **Requires a secret test key** (`tybrite_sk_test_*`). Publishable keys and live keys are
     * rejected.
     *
     * @returns any Sandbox promotion created.
     * @throws ApiError
     */
    public seedSandboxPromotion({
        requestBody,
    }: {
        requestBody?: {
            /**
             * Display name. Defaults to a generated `Sandbox promotion …` name.
             */
            name?: string;
            /**
             * `percentage` and `fixed` discount the whole cart. `bogo` and `bundle` carry product
             * lists and are configured by the merchant.
             *
             */
            type?: 'percentage' | 'fixed' | 'bogo' | 'bundle';
            /**
             * Percentage points for `percentage`, else a cash amount.
             */
            value?: number;
            /**
             * Cart subtotal required before the promotion applies.
             */
            min_purchase?: number;
            /**
             * Defaults to today. Cannot be in the past.
             */
            start_date?: string;
            /**
             * Defaults to 30 days from today.
             */
            end_date?: string;
            status?: string;
        },
    }): CancelablePromise<{
        promotion?: SandboxPromotion;
    }> {
        return this.httpRequest.request({
            method: 'POST',
            url: '/v1/sandbox/seed/promotion',
            body: requestBody,
            mediaType: 'application/json',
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
     * Create a sandbox gift card
     * Creates a gift card in your **sandbox**, so a sandbox order can be paid for with one and gift
     * card redemption can be exercised end to end.
     *
     * Gift cards are environment-scoped: the same code is valid for a test key and unknown to a live
     * key. Every field is optional; the defaults issue an active 50.00 digital card expiring in a
     * year, with a generated `SBX-…` code.
     *
     * The environment is always set to `sandbox` by Galactic Core and is never read from the request
     * body. **Requires a secret test key** (`tybrite_sk_test_*`).
     *
     * @returns any Sandbox gift card created.
     * @throws ApiError
     */
    public seedSandboxGiftCard({
        requestBody,
    }: {
        requestBody?: {
            /**
             * Redemption code. Defaults to a generated `SBX-…` code.
             */
            code?: string;
            /**
             * Face value; the opening balance matches it. Must be greater than zero.
             */
            value?: number;
            type?: string;
            /**
             * Defaults to one year from today.
             */
            expiry_date?: string;
        },
    }): CancelablePromise<{
        gift_card?: SandboxGiftCard;
    }> {
        return this.httpRequest.request({
            method: 'POST',
            url: '/v1/sandbox/seed/gift-card',
            body: requestBody,
            mediaType: 'application/json',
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
     * Create a sandbox campaign
     * Creates a marketing campaign in your **sandbox**. A campaign is a budget with a discount
     * attached: it discounts an order like a promotion, but stops once its budget is spent, so this
     * is how budget exhaustion is exercised without spending a real one.
     *
     * Use `applies_to` to scope where the campaign applies — `online` for storefront orders, `pos`
     * for in-store, or `all` for both. A campaign scoped to one channel does not discount the other.
     *
     * Every field is optional; the defaults create an active campaign with a 1000.00 budget and a 10%
     * discount, starting today and running for 30 days. The environment is always set to `sandbox` by
     * Galactic Core and is never read from the request body.
     *
     * **Requires a secret test key** (`tybrite_sk_test_*`).
     *
     * @returns any Sandbox campaign created.
     * @throws ApiError
     */
    public seedSandboxCampaign({
        requestBody,
    }: {
        requestBody?: {
            /**
             * Defaults to a generated `Sandbox campaign …` name.
             */
            name?: string;
            type?: string;
            /**
             * Total spend the campaign may draw down. Must be greater than zero.
             */
            budget?: number;
            discount_type?: 'percentage' | 'fixed_amount';
            /**
             * Must be greater than zero.
             */
            discount_value?: number;
            /**
             * Which sales channel the campaign discounts.
             */
            applies_to?: 'all' | 'online' | 'pos';
            /**
             * Defaults to today. Cannot be in the past.
             */
            start_date?: string;
            /**
             * Defaults to 30 days from today.
             */
            end_date?: string;
            status?: string;
        },
    }): CancelablePromise<{
        campaign?: SandboxCampaign;
    }> {
        return this.httpRequest.request({
            method: 'POST',
            url: '/v1/sandbox/seed/campaign',
            body: requestBody,
            mediaType: 'application/json',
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
     * Create a sandbox B2B buyer account
     * Creates a B2B buyer account in your **sandbox**, which is what makes the `/v1/b2b*` endpoints
     * reachable with a test key.
     *
     * Every B2B endpoint resolves a buyer account for the calling customer before it does anything
     * else, and returns `403` when there isn't one. Buyer accounts are otherwise created by the
     * merchant in their admin, which always writes production — so without this, a test key is
     * refused across the whole B2B surface.
     *
     * Pass the `customer_id` of a customer you created with a test key. A production customer is
     * refused, so a sandbox buyer account can never attach to one of the merchant's real customers.
     *
     * A store still has to have B2B enabled: if it does not, every B2B endpoint keeps returning
     * `404`, and seeding a buyer account does not change that.
     *
     * **Requires a secret test key** (`tybrite_sk_test_*`).
     *
     * @returns any Sandbox B2B buyer account created.
     * @throws ApiError
     */
    public seedSandboxB2BBuyerAccount({
        requestBody,
    }: {
        requestBody: {
            /**
             * A sandbox customer of your store. Must already exist.
             */
            customer_id: string;
            payment_terms?: 'prepaid' | 'net15' | 'net30' | 'net60';
            /**
             * Credit the buyer may draw on. Zero or greater.
             */
            credit_limit?: number;
            tax_exempt?: boolean;
            /**
             * How this buyer checks out. Left unset by default.
             */
            checkout_policy?: 'pay_now' | 'terms' | 'upfront_then_terms';
        },
    }): CancelablePromise<{
        buyer_account?: SandboxB2bBuyerAccount;
    }> {
        return this.httpRequest.request({
            method: 'POST',
            url: '/v1/sandbox/seed/b2b-buyer-account',
            body: requestBody,
            mediaType: 'application/json',
            errors: {
                400: `Invalid request - malformed data or missing required fields`,
                401: `Authentication failed - invalid or missing API key`,
                402: `The store's subscription is not active, or the store is deactivated. Every API-keyed request for that store answers \`402\` with \`subscription_expired\` until the subscription is renewed.`,
                403: `Insufficient permissions for this key. A GC Connect key that was not granted the operation's scope (for example \`agent:read\` or \`orders:write\`) receives \`insufficient_scope\`, and the message names the scope. A request that needs a secret key (a publishable key on a write, whatever scopes it holds), or a marketplace operator key calling a single-store operation, receives \`forbidden\`. A store whose plan does not include the feature the route belongs to receives \`feature_not_available\`, whatever the key. A publishable key limited to the products that carry any of its tags receives \`out_of_scope\` for a product, variant, promotion, review or quote line outside its slice, and \`endpoint_not_allowed\` on a route that has no slice behaviour.`,
                404: `No sandbox customer with that id in this store.`,
                409: `This sandbox customer already has a B2B buyer account.`,
                429: `Too many requests. Three distinct \`429\` codes: \`rate_limited\` (an abuse throttle — too many requests too fast; carries an \`X-RateLimit-Scope: abuse\` header and is NOT counted against your monthly quota), \`guest_limit_reached\` (the same per-address throttle, answered to a guest, a request with no shopper credential, whose per-address hourly budget at this store is lower than a signed-in shopper's) and \`quota_exceeded\` (your plan's monthly request allowance is reached).
                \`guest_limit_reached\` carries \`details\`: \`scope\` is \`guest\`, \`bucket\` is \`browse\`, \`limit\` is the guest budget, \`window_seconds\` is \`3600\`, \`remaining\` is \`0\`, \`reset\` and \`retry_after\` say when the hour ends, \`signed_in_limit\` is the signed-in shopper's budget and \`sign_in_raises_limit\` is \`true\`. A storefront shows its sign-in prompt for this code. A signed-in shopper, and a guest whose budget is not lower than the signed-in one, get \`rate_limited\`.
                On a throttle refusal (\`rate_limited\`, \`guest_limit_reached\`) \`X-RateLimit-Limit\`, \`X-RateLimit-Remaining\` and \`X-RateLimit-Reset\` describe the window that refused the request (the hour, the day or the per-address hour) and \`Retry-After\` is the time until it ends. On \`quota_exceeded\` they describe the monthly allowance.`,
                500: `Internal server error. A 5xx response never carries \`details\`.`,
            },
        });
    }
    /**
     * Create a sandbox dynamic-pricing rule
     * Creates a dynamic-pricing rule in your **sandbox**, so `/v1/prices*` returns a rule-adjusted
     * price you can build against.
     *
     * Pricing rules are environment-scoped: a test key resolves only the rules you seed, and a live
     * key only the merchant's real ones. Rules are otherwise created by the merchant in their admin,
     * which always writes production, so this is how a rule comes to exist in your sandbox.
     *
     * Every field is optional; the defaults create an active rule taking 10% off every product,
     * starting today and running for 30 days. A rule scoped with `applies_to` other than `all`
     * requires `target_ids`, since a scoped rule with no targets matches nothing.
     *
     * The environment is set by Galactic Core and is never read from the request body. Seeding also
     * refreshes your sandbox pricing cache, so the new rule takes effect on the next request rather
     * than when the cache expires.
     *
     * **Requires a secret test key** (`tybrite_sk_test_*`).
     *
     * @returns any Sandbox pricing rule created.
     * @throws ApiError
     */
    public seedSandboxPricingRule({
        requestBody,
    }: {
        requestBody?: {
            /**
             * Defaults to a generated `Sandbox pricing rule …` name.
             */
            name?: string;
            /**
             * `percentage` takes a share off, `fixed_amount` a flat amount, `fixed_price` sets
             * the price outright, and `markup` adds to it.
             *
             */
            rule_type?: 'percentage' | 'fixed_amount' | 'fixed_price' | 'markup';
            /**
             * Percentage points for `percentage` and `markup`, else an amount. Must be greater than zero.
             */
            discount_value?: number;
            applies_to?: 'all' | 'category' | 'product' | 'collection';
            /**
             * Required and non-empty when `applies_to` is not `all`.
             */
            target_ids?: Array<string>;
            /**
             * Lower runs first when several rules match.
             */
            priority?: number;
            /**
             * Defaults to today. Cannot be in the past.
             */
            start_date?: string;
            /**
             * Defaults to 30 days from today.
             */
            end_date?: string;
            is_active?: boolean;
        },
    }): CancelablePromise<{
        pricing_rule?: SandboxPricingRule;
    }> {
        return this.httpRequest.request({
            method: 'POST',
            url: '/v1/sandbox/seed/pricing-rule',
            body: requestBody,
            mediaType: 'application/json',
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
     * List sandbox stock levels
     * Lists the sandbox stock levels set for your store, each with the variant's live stock beside
     * it. A variant with no level reads live stock with a test key. Returns at most 1,000 levels, most recently changed first.
     *
     * **Requires a secret test key** (`tybrite_sk_test_*`).
     *
     * @returns any The sandbox stock levels, most recently changed first.
     * @throws ApiError
     */
    public listSandboxStockLevels(): CancelablePromise<{
        stock_levels?: Array<SandboxStockLevel>;
    }> {
        return this.httpRequest.request({
            method: 'GET',
            url: '/v1/sandbox/stock',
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
     * Set sandbox stock levels
     * Sets a sandbox-only stock level for one or more variants, so you can exercise low-stock and
     * sold-out behaviour without touching the merchant's real inventory.
     *
     * A sandbox order never lowers live stock. For a variant with a level, a test key reads the level
     * in place of live stock everywhere stock appears — product reads, priced products, shoppable
     * posts and lookbooks, cart and wishlist stock checks, and checkout reservations — and a paid
     * sandbox order takes its quantity from the level. A level of `0` makes the variant sold out for
     * test keys: adding it to a cart or reserving it is refused. Setting a level again replaces it.
     *
     * Send one level as `{ variant_id, stock }`, or up to 100 as `items`. Every variant must belong to
     * your store. A live key, and the merchant's own admin, keep reading live stock throughout.
     *
     * Levels are removed with `DELETE`, and by `POST /v1/sandbox/reset`.
     *
     * **Requires a secret test key** (`tybrite_sk_test_*`).
     *
     * @returns any The levels as set.
     * @throws ApiError
     */
    public setSandboxStockLevels({
        requestBody,
    }: {
        requestBody: {
            /**
             * The variant to set a level for, when setting one.
             */
            variant_id?: string;
            /**
             * The level, when setting one.
             */
            stock?: number;
            /**
             * Several levels at once, in place of `variant_id` and `stock`.
             */
            items?: Array<{
                variant_id: string;
                stock: number;
            }>;
        },
    }): CancelablePromise<{
        stock_levels?: Array<SandboxStockLevel>;
    }> {
        return this.httpRequest.request({
            method: 'POST',
            url: '/v1/sandbox/stock',
            body: requestBody,
            mediaType: 'application/json',
            errors: {
                400: `Invalid request - malformed data or missing required fields`,
                401: `Authentication failed - invalid or missing API key`,
                402: `The store's subscription is not active, or the store is deactivated. Every API-keyed request for that store answers \`402\` with \`subscription_expired\` until the subscription is renewed.`,
                403: `Insufficient permissions for this key. A GC Connect key that was not granted the operation's scope (for example \`agent:read\` or \`orders:write\`) receives \`insufficient_scope\`, and the message names the scope. A request that needs a secret key (a publishable key on a write, whatever scopes it holds), or a marketplace operator key calling a single-store operation, receives \`forbidden\`. A store whose plan does not include the feature the route belongs to receives \`feature_not_available\`, whatever the key. A publishable key limited to the products that carry any of its tags receives \`out_of_scope\` for a product, variant, promotion, review or quote line outside its slice, and \`endpoint_not_allowed\` on a route that has no slice behaviour.`,
                404: `A variant does not belong to your store.`,
                429: `Too many requests. Three distinct \`429\` codes: \`rate_limited\` (an abuse throttle — too many requests too fast; carries an \`X-RateLimit-Scope: abuse\` header and is NOT counted against your monthly quota), \`guest_limit_reached\` (the same per-address throttle, answered to a guest, a request with no shopper credential, whose per-address hourly budget at this store is lower than a signed-in shopper's) and \`quota_exceeded\` (your plan's monthly request allowance is reached).
                \`guest_limit_reached\` carries \`details\`: \`scope\` is \`guest\`, \`bucket\` is \`browse\`, \`limit\` is the guest budget, \`window_seconds\` is \`3600\`, \`remaining\` is \`0\`, \`reset\` and \`retry_after\` say when the hour ends, \`signed_in_limit\` is the signed-in shopper's budget and \`sign_in_raises_limit\` is \`true\`. A storefront shows its sign-in prompt for this code. A signed-in shopper, and a guest whose budget is not lower than the signed-in one, get \`rate_limited\`.
                On a throttle refusal (\`rate_limited\`, \`guest_limit_reached\`) \`X-RateLimit-Limit\`, \`X-RateLimit-Remaining\` and \`X-RateLimit-Reset\` describe the window that refused the request (the hour, the day or the per-address hour) and \`Retry-After\` is the time until it ends. On \`quota_exceeded\` they describe the monthly allowance.`,
                500: `Internal server error. A 5xx response never carries \`details\`.`,
            },
        });
    }
    /**
     * Remove every sandbox stock level
     * Removes every sandbox stock level for your store. Each variant reads live stock again with a
     * test key.
     *
     * **Requires a secret test key** (`tybrite_sk_test_*`).
     *
     * @returns any Levels removed.
     * @throws ApiError
     */
    public clearSandboxStockLevels(): CancelablePromise<{
        success?: boolean;
        message?: string;
        removed?: number;
    }> {
        return this.httpRequest.request({
            method: 'DELETE',
            url: '/v1/sandbox/stock',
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
     * Remove one sandbox stock level
     * Removes the sandbox stock level for one variant, which then reads live stock again with a test
     * key.
     *
     * **Requires a secret test key** (`tybrite_sk_test_*`).
     *
     * @returns any Level removed.
     * @throws ApiError
     */
    public deleteSandboxStockLevel({
        variantId,
    }: {
        variantId: string,
    }): CancelablePromise<{
        success?: boolean;
        message?: string;
        removed?: number;
    }> {
        return this.httpRequest.request({
            method: 'DELETE',
            url: '/v1/sandbox/stock/{variant_id}',
            path: {
                'variant_id': variantId,
            },
            errors: {
                400: `Invalid request - malformed data or missing required fields`,
                401: `Authentication failed - invalid or missing API key`,
                402: `The store's subscription is not active, or the store is deactivated. Every API-keyed request for that store answers \`402\` with \`subscription_expired\` until the subscription is renewed.`,
                403: `Insufficient permissions for this key. A GC Connect key that was not granted the operation's scope (for example \`agent:read\` or \`orders:write\`) receives \`insufficient_scope\`, and the message names the scope. A request that needs a secret key (a publishable key on a write, whatever scopes it holds), or a marketplace operator key calling a single-store operation, receives \`forbidden\`. A store whose plan does not include the feature the route belongs to receives \`feature_not_available\`, whatever the key. A publishable key limited to the products that carry any of its tags receives \`out_of_scope\` for a product, variant, promotion, review or quote line outside its slice, and \`endpoint_not_allowed\` on a route that has no slice behaviour.`,
                404: `No sandbox stock level is set for that variant.`,
                429: `Too many requests. Three distinct \`429\` codes: \`rate_limited\` (an abuse throttle — too many requests too fast; carries an \`X-RateLimit-Scope: abuse\` header and is NOT counted against your monthly quota), \`guest_limit_reached\` (the same per-address throttle, answered to a guest, a request with no shopper credential, whose per-address hourly budget at this store is lower than a signed-in shopper's) and \`quota_exceeded\` (your plan's monthly request allowance is reached).
                \`guest_limit_reached\` carries \`details\`: \`scope\` is \`guest\`, \`bucket\` is \`browse\`, \`limit\` is the guest budget, \`window_seconds\` is \`3600\`, \`remaining\` is \`0\`, \`reset\` and \`retry_after\` say when the hour ends, \`signed_in_limit\` is the signed-in shopper's budget and \`sign_in_raises_limit\` is \`true\`. A storefront shows its sign-in prompt for this code. A signed-in shopper, and a guest whose budget is not lower than the signed-in one, get \`rate_limited\`.
                On a throttle refusal (\`rate_limited\`, \`guest_limit_reached\`) \`X-RateLimit-Limit\`, \`X-RateLimit-Remaining\` and \`X-RateLimit-Reset\` describe the window that refused the request (the hour, the day or the per-address hour) and \`Retry-After\` is the time until it ends. On \`quota_exceeded\` they describe the monthly allowance.`,
                500: `Internal server error. A 5xx response never carries \`details\`.`,
            },
        });
    }
}
