/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { Return } from '../models/Return';
import type { ReturnReason } from '../models/ReturnReason';
import type { ReturnRules } from '../models/ReturnRules';
import type { CancelablePromise } from '../core/CancelablePromise';
import type { BaseHttpRequest } from '../core/BaseHttpRequest';
export class ReturnsService {
    constructor(public readonly httpRequest: BaseHttpRequest) {}
    /**
     * List return reason codes
     * Returns the set of return reason codes accepted when lodging a return,
     * each with a human-readable label suitable for a dropdown in your
     * storefront UI.
     *
     * **No customer session required** — only a valid API key. Use it to build
     * the reason picker before the shopper is asked to sign in.
     *
     * @returns any Return reasons retrieved successfully
     * @throws ApiError
     */
    public listReturnReasons(): CancelablePromise<{
        data: Array<ReturnReason>;
    }> {
        return this.httpRequest.request({
            method: 'GET',
            url: '/v1/returns/reasons',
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
     * Check whether an order can still be returned
     * Answers the order-level question — *can this order still be returned, and until when?* —
     * before a shopper is shown a return form.
     *
     * This is the companion to `features.returns_window_days` on `getStoreInfo`, and the two are
     * deliberately different. That field is the store's **policy** ("30 days"), a store-level fact you
     * render on a product page. This is the **verdict for one order**, which depends on when that
     * particular parcel was delivered and therefore cannot be cached alongside the policy.
     *
     * Use it so a storefront never offers a return the API will refuse. The same window is enforced
     * when the return is lodged, so this reads the rule ahead of time rather than duplicating it: a
     * request made after the window is rejected with the date it closed.
     *
     * **When `window_days` is `null`** the merchant has stated no period, `eligible` is `true`, and
     * `closes_at` is `null` — say returns are accepted without naming a deadline.
     *
     * **Statutory right of withdrawal.** For an order shipped to the UK, the EU or the EEA, a consumer may
     * cancel within 14 days of delivery whatever shorter window the merchant sets. `closes_at` is the later of
     * the two windows and `basis` names the one that governs it (`merchant_policy` or `statutory_withdrawal`).
     * Lines the right does not cover (personalised, perishable, sealed hygiene, an excluded category, digital
     * content, services, dated tickets) stay on the merchant window and are listed in `exempt_items`; when every
     * line is excluded and the merchant window has closed, `reason` is `item_excluded`. A refused return carries
     * a `message` sentence that can be shown to the shopper. The merchant's window is never shortened by this.
     *
     * **Customer session required** — the order must belong to the signed-in shopper, so this can
     * never be used to probe whether an arbitrary order id exists on the store.
     *
     * @returns any Eligibility resolved
     * @throws ApiError
     */
    public checkReturnEligibility({
        orderId,
        xAuthToken,
        xExternalAuth,
        xIdpToken,
    }: {
        /**
         * The online order to check. Must belong to the authenticated customer.
         */
        orderId: string,
        /**
         * Customer session token from `POST /v1/auth/login` or
         * `POST /v1/auth/verify-otp`. Provide exactly one of `x-auth-token`, `x-external-auth`, or `x-idp-token`.
         *
         */
        xAuthToken?: string,
        /**
         * Bring-your-own-auth assertion identifying the customer. Provide exactly one of
         * `x-auth-token`, `x-external-auth`, or `x-idp-token`.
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
        data: {
            /**
             * Whether a return can be started for this order right now.
             */
            eligible: boolean;
            /**
             * Why not, when `eligible` is false. `window_closed` (the period has passed), `item_excluded` (the merchant window has closed and every item on the order is outside the statutory right of withdrawal), `returns_disabled` (the store does not accept returns) or `not_paid` (the order was never paid, or was cancelled). Null when eligible.
             */
            reason?: 'window_closed' | 'item_excluded' | 'returns_disabled' | 'not_paid';
            /**
             * Which rule sets `closes_at`: the store's own window, or the statutory right of withdrawal (UK, EU and EEA orders, 14 days from delivery at least) when it outlasts the store's window.
             */
            basis: 'merchant_policy' | 'statutory_withdrawal';
            /**
             * The store's return window, or null when it has stated none.
             */
            window_days?: number | null;
            /**
             * The statutory withdrawal period that applies to this order, or null when none applies.
             */
            statutory_days?: number | null;
            /**
             * When the window closes for THIS order: the later of the store's window and the statutory period, measured from delivery where the store records it and from the order date otherwise. Null when there is no window, or when the statutory right is open because the order has not been delivered.
             */
            closes_at?: string | null;
            /**
             * Whole days left, 0 once closed and null when there is no closing date.
             */
            days_remaining?: number | null;
            /**
             * Order lines the statutory right of withdrawal does not cover; they stay on the store's window.
             */
            exempt_items?: Array<{
                order_item_id: string;
                /**
                 * Why the line is excluded, for example `personalised`, `perishable`, `hygiene_sealed`, `category`, `digital`, `code`, `service` or `event_ticket`.
                 */
                reason: string;
            }>;
            /**
             * A sentence that can be shown to the shopper when `eligible` is false. Null when eligible.
             */
            message?: string | null;
            /**
             * What this store asks for on a return, for drawing the return form. Null for a marketplace order. While the statutory right of withdrawal is open, a refund is always accepted and no photo is required.
             */
            rules?: (ReturnRules | null);
        };
    }> {
        return this.httpRequest.request({
            method: 'GET',
            url: '/v1/returns/eligibility',
            headers: {
                'x-auth-token': xAuthToken,
                'x-external-auth': xExternalAuth,
                'x-idp-token': xIdpToken,
            },
            query: {
                'order_id': orderId,
            },
            errors: {
                400: `Invalid request - malformed data or missing required fields`,
                401: `Authentication failed. \`unauthorized\` means the API key is missing or invalid, or the \`x-auth-token\` header is absent. \`invalid_token\` means the \`x-auth-token\` is not a valid sign-in token for this store and environment: expired, revoked, issued by another store, or malformed. A storefront refreshes the session once with \`POST /v1/auth/refresh\` and treats the shopper as signed out if that fails.`,
                402: `The store's subscription is not active, or the store is deactivated. Every API-keyed request for that store answers \`402\` with \`subscription_expired\` until the subscription is renewed.`,
                403: `Insufficient permissions for this key. A GC Connect key that was not granted the operation's scope (for example \`agent:read\` or \`orders:write\`) receives \`insufficient_scope\`, and the message names the scope. A request that needs a secret key (a publishable key on a write, whatever scopes it holds), or a marketplace operator key calling a single-store operation, receives \`forbidden\`. A store whose plan does not include the feature the route belongs to receives \`feature_not_available\`, whatever the key. A publishable key limited to the products that carry any of its tags receives \`out_of_scope\` for a product, variant, promotion, review or quote line outside its slice, and \`endpoint_not_allowed\` on a route that has no slice behaviour. A request that identifies a customer (\`x-auth-token\`, \`x-external-auth\` or \`x-idp-token\`) whose account has been closed receives \`account_closed\`.`,
                404: `No such order for this customer.`,
            },
        });
    }
    /**
     * Get the customer's store credit balance
     * Returns the authenticated customer's total redeemable store credit balance.
     * Store credit is issued when a customer accepts a store-credit offer on a
     * return, and can be applied at checkout (see `apply_store_credit` on
     * `POST /v1/orders`).
     *
     * A marketplace shopper holds no store credit with a merchant; on a marketplace key
     * this answers `400` and the balance is read from `GET /v1/customers/me/wallet`.
     *
     * **Authentication:** API key in the `Authorization: Bearer` header **and** a
     * customer session — either `x-auth-token` or `x-external-auth`.
     *
     * @returns any Store credit balance retrieved
     * @throws ApiError
     */
    public getStoreCredit({
        xAuthToken,
        xExternalAuth,
        xIdpToken,
        storeId,
    }: {
        /**
         * Customer session token. Provide exactly one of `x-auth-token`, `x-external-auth`, or `x-idp-token`.
         *
         */
        xAuthToken?: string,
        /**
         * Bring-your-own-auth assertion. Provide exactly one of `x-auth-token`, `x-external-auth`, or `x-idp-token`.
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
        /**
         * **Marketplace operator key only — and required for operator keys.** The
         * merchant whose store-credit balance to read for the shopper. Ignored for
         * single-store keys.
         *
         */
        storeId?: string,
    }): CancelablePromise<{
        data: {
            /**
             * Total redeemable store credit balance.
             */
            balance: number;
            /**
             * Currency of the balance, if known.
             */
            currency?: string | null;
        };
    }> {
        return this.httpRequest.request({
            method: 'GET',
            url: '/v1/returns/store-credit',
            headers: {
                'x-auth-token': xAuthToken,
                'x-external-auth': xExternalAuth,
                'x-idp-token': xIdpToken,
            },
            query: {
                'store_id': storeId,
            },
            errors: {
                400: `Invalid request - malformed data or missing required fields`,
                401: `Authentication failed. \`unauthorized\` means the API key is missing or invalid, or the \`x-auth-token\` header is absent. \`invalid_token\` means the \`x-auth-token\` is not a valid sign-in token for this store and environment: expired, revoked, issued by another store, or malformed. A storefront refreshes the session once with \`POST /v1/auth/refresh\` and treats the shopper as signed out if that fails.`,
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
     * List the signed-in customer's returns
     * Returns the authenticated customer's own return requests, newest first.
     *
     * **Authentication:** API key in the `Authorization: Bearer` header **and** a
     * customer session — either `x-auth-token` (a session token from
     * `POST /v1/auth/login` or `POST /v1/auth/verify-otp`) or `x-external-auth`
     * (a bring-your-own-auth assertion).
     *
     * A customer only ever sees their own returns; there is no way to read another
     * shopper's returns through this API.
     *
     * **Response signature**
     *
     * A call made with a secret key returns `X-Signature` and `X-Signature-Timestamp` when the store has a
     * signing secret, so the caller can verify the refund amount, method and status of each return. Verification is
     * described under Get order (`GET /v1/orders/{id}`). A call made with a marketplace key is not signed.
     *
     * @returns any Returns retrieved successfully
     * @throws ApiError
     */
    public listReturns({
        xAuthToken,
        xExternalAuth,
        xIdpToken,
        status,
        limit = 20,
        storeId,
    }: {
        /**
         * Customer session token from `POST /v1/auth/login` or
         * `POST /v1/auth/verify-otp`. Provide exactly one of `x-auth-token`, `x-external-auth`, or `x-idp-token`.
         *
         */
        xAuthToken?: string,
        /**
         * Bring-your-own-auth assertion identifying the customer. Provide exactly one of
         * `x-auth-token`, `x-external-auth`, or `x-idp-token`.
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
        /**
         * Filter to returns in this status.
         */
        status?: 'pending' | 'approved' | 'processed' | 'cancelled',
        /**
         * Maximum number of returns to return.
         */
        limit?: number,
        /**
         * **Marketplace operator key only — and required for operator keys.** On a
         * marketplace storefront (which holds the operator key, not a single
         * merchant's key), pass the merchant the shopper is acting at, so the call
         * resolves their returns at that merchant. Ignored for single-store keys.
         *
         */
        storeId?: string,
    }): CancelablePromise<{
        data: Array<Return>;
    }> {
        return this.httpRequest.request({
            method: 'GET',
            url: '/v1/returns',
            headers: {
                'x-auth-token': xAuthToken,
                'x-external-auth': xExternalAuth,
                'x-idp-token': xIdpToken,
            },
            query: {
                'status': status,
                'limit': limit,
                'store_id': storeId,
            },
            errors: {
                400: `Invalid request - malformed data or missing required fields`,
                401: `Authentication failed. \`unauthorized\` means the API key is missing or invalid, or the \`x-auth-token\` header is absent. \`invalid_token\` means the \`x-auth-token\` is not a valid sign-in token for this store and environment: expired, revoked, issued by another store, or malformed. A storefront refreshes the session once with \`POST /v1/auth/refresh\` and treats the shopper as signed out if that fails.`,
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
     * Lodge a return
     * Lodges a return request against one of the authenticated customer's own
     * online orders. The return is created with `status: "pending"` for the
     * merchant to review.
     *
     * **On a marketplace** (a marketplace key with `store_id`), the order is one the
     * shopper bought through the marketplace: it must belong to a purchase placed with
     * the shopper's credential, or — for a guest purchase — made with an email address
     * the shopper has verified. The shopper has no customer record with the merchant,
     * and the return is refund-only: `return_type: "store_credit"` answers `400`. A
     * marketplace credit is issued to the shopper's marketplace wallet through a
     * dispute (see `GET /v1/customers/me/wallet`).
     *
     * **Authentication:** API key in the `Authorization: Bearer` header **and** a
     * customer session — either `x-auth-token` or `x-external-auth`.
     *
     * **Order ownership:** `order_id` must reference an online order belonging to
     * the authenticated customer, and each `items[].order_item_id` must be a line
     * on that order. An order that does not exist or does not belong to the
     * customer returns `404`.
     *
     * **Reason description:** `reason_description` is required only when
     * `reason_code` is `other`; for every other reason it is optional.
     *
     * **Returns availability:** if the store has returns turned off, the request
     * returns `422` with code `returns_disabled`.
     *
     * After lodging a return the customer can only track its status — approving,
     * issuing refunds or store credit, restocking, and rejecting items are
     * handled by the merchant in their admin.
     *
     * @returns any Return lodged
     * @throws ApiError
     */
    public createReturn({
        requestBody,
        xAuthToken,
        xExternalAuth,
        xIdpToken,
        storeId,
    }: {
        requestBody: {
            /**
             * The customer's online order the return is for.
             */
            order_id: string;
            /**
             * Why the items are being returned. The store's own reasons, listed under `rules.reasons` on `checkReturnEligibility`, have codes that start with `own_`. A return with one of them is stored with `reason_code` `other` and the reason's name in `reason_description`.
             */
            reason_code: ('damaged' | 'defective' | 'wrong_item' | 'not_as_described' | 'wrong_size' | 'no_longer_needed' | 'arrived_late' | 'other' | string);
            /**
             * Free-text explanation. **Required when `reason_code` is `other`**;
             * optional otherwise.
             *
             */
            reason_description?: string;
            /**
             * The resolution the customer is requesting.
             */
            return_type?: 'full_refund' | 'partial_refund' | 'exchange' | 'store_credit';
            /**
             * The order lines being returned.
             */
            items: Array<{
                /**
                 * A line item on the referenced order.
                 */
                order_item_id: string;
                /**
                 * How many units of this line are being returned.
                 */
                quantity: number;
                /**
                 * The condition the item is being returned in.
                 */
                condition?: 'sellable' | 'damaged' | 'defective' | 'expired';
                /**
                 * Optional photo or video URLs evidencing the return.
                 */
                media?: Array<string>;
            }>;
        },
        /**
         * Customer session token from `POST /v1/auth/login` or
         * `POST /v1/auth/verify-otp`. Provide exactly one of `x-auth-token`, `x-external-auth`, or `x-idp-token`.
         *
         */
        xAuthToken?: string,
        /**
         * Bring-your-own-auth assertion identifying the customer. Provide exactly one of
         * `x-auth-token`, `x-external-auth`, or `x-idp-token`.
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
        /**
         * **Marketplace operator key only — and required for operator keys.** On a
         * marketplace storefront, the merchant the order belongs to. Ignored for
         * single-store keys.
         *
         */
        storeId?: string,
    }): CancelablePromise<{
        data: Return;
    }> {
        return this.httpRequest.request({
            method: 'POST',
            url: '/v1/returns',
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
                401: `Authentication failed. \`unauthorized\` means the API key is missing or invalid, or the \`x-auth-token\` header is absent. \`invalid_token\` means the \`x-auth-token\` is not a valid sign-in token for this store and environment: expired, revoked, issued by another store, or malformed. A storefront refreshes the session once with \`POST /v1/auth/refresh\` and treats the shopper as signed out if that fails.`,
                402: `The store's subscription is not active, or the store is deactivated. Every API-keyed request for that store answers \`402\` with \`subscription_expired\` until the subscription is renewed.`,
                403: `Insufficient permissions for this key. A GC Connect key that was not granted the operation's scope (for example \`agent:read\` or \`orders:write\`) receives \`insufficient_scope\`, and the message names the scope. A request that needs a secret key (a publishable key on a write, whatever scopes it holds), or a marketplace operator key calling a single-store operation, receives \`forbidden\`. A store whose plan does not include the feature the route belongs to receives \`feature_not_available\`, whatever the key. A publishable key limited to the products that carry any of its tags receives \`out_of_scope\` for a product, variant, promotion, review or quote line outside its slice, and \`endpoint_not_allowed\` on a route that has no slice behaviour. A request that identifies a customer (\`x-auth-token\`, \`x-external-auth\` or \`x-idp-token\`) whose account has been closed receives \`account_closed\`.`,
                404: `Resource not found`,
                422: `Returns are not enabled for this store.`,
                429: `Too many requests. Three distinct \`429\` codes: \`rate_limited\` (an abuse throttle — too many requests too fast; carries an \`X-RateLimit-Scope: abuse\` header and is NOT counted against your monthly quota), \`guest_limit_reached\` (the same per-address throttle, answered to a guest, a request with no shopper credential, whose per-address hourly budget at this store is lower than a signed-in shopper's) and \`quota_exceeded\` (your plan's monthly request allowance is reached).
                \`guest_limit_reached\` carries \`details\`: \`scope\` is \`guest\`, \`bucket\` is \`browse\`, \`limit\` is the guest budget, \`window_seconds\` is \`3600\`, \`remaining\` is \`0\`, \`reset\` and \`retry_after\` say when the hour ends, \`signed_in_limit\` is the signed-in shopper's budget and \`sign_in_raises_limit\` is \`true\`. A storefront shows its sign-in prompt for this code. A signed-in shopper, and a guest whose budget is not lower than the signed-in one, get \`rate_limited\`.
                On a throttle refusal (\`rate_limited\`, \`guest_limit_reached\`) \`X-RateLimit-Limit\`, \`X-RateLimit-Remaining\` and \`X-RateLimit-Reset\` describe the window that refused the request (the hour, the day or the per-address hour) and \`Retry-After\` is the time until it ends. On \`quota_exceeded\` they describe the monthly allowance.`,
                500: `Internal server error. A 5xx response never carries \`details\`.`,
            },
        });
    }
    /**
     * Get one of the customer's returns
     * Returns a single return request by ID, including its line items and current
     * status. A return that does not exist or does not belong to the
     * authenticated customer returns `404`.
     *
     * **Authentication:** API key in the `Authorization: Bearer` header **and** a
     * customer session — either `x-auth-token` or `x-external-auth`.
     *
     * **Response signature**
     *
     * A call made with a secret key returns `X-Signature` and `X-Signature-Timestamp` when the store has a
     * signing secret, so the caller can verify the refund amount, method and status of the return. Verification is
     * described under Get order (`GET /v1/orders/{id}`). A call made with a marketplace key is not signed.
     *
     * @returns any Return found
     * @throws ApiError
     */
    public getReturn({
        id,
        xAuthToken,
        xExternalAuth,
        xIdpToken,
        storeId,
    }: {
        /**
         * Return UUID.
         */
        id: string,
        /**
         * Customer session token from `POST /v1/auth/login` or
         * `POST /v1/auth/verify-otp`. Provide exactly one of `x-auth-token`, `x-external-auth`, or `x-idp-token`.
         *
         */
        xAuthToken?: string,
        /**
         * Bring-your-own-auth assertion identifying the customer. Provide exactly one of
         * `x-auth-token`, `x-external-auth`, or `x-idp-token`.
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
        /**
         * **Marketplace operator key only — and required for operator keys.** The
         * merchant the return belongs to. Ignored for single-store keys.
         *
         */
        storeId?: string,
    }): CancelablePromise<{
        data: Return;
    }> {
        return this.httpRequest.request({
            method: 'GET',
            url: '/v1/returns/{id}',
            path: {
                'id': id,
            },
            headers: {
                'x-auth-token': xAuthToken,
                'x-external-auth': xExternalAuth,
                'x-idp-token': xIdpToken,
            },
            query: {
                'store_id': storeId,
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
     * Accept a store credit offer
     * Accepts a pending store-credit offer on one of the customer's own returns.
     * The store credit is issued to the customer's balance (spendable at checkout)
     * and the return is finalized.
     *
     * Only valid while the return has a pending store-credit offer
     * (`credit_offer.status` is `pending`); otherwise returns `409`. A marketplace
     * return never carries a store-credit offer, so on a marketplace key this always
     * answers `409`.
     *
     * **Authentication:** API key in the `Authorization: Bearer` header **and** a
     * customer session — either `x-auth-token` or `x-external-auth`.
     *
     * @returns any Store credit accepted and issued
     * @throws ApiError
     */
    public acceptReturnCredit({
        id,
        xAuthToken,
        xExternalAuth,
        xIdpToken,
        storeId,
    }: {
        /**
         * Return UUID.
         */
        id: string,
        /**
         * Provide exactly one of `x-auth-token`, `x-external-auth`, or `x-idp-token`.
         */
        xAuthToken?: string,
        /**
         * Provide exactly one of `x-auth-token`, `x-external-auth`, or `x-idp-token`.
         */
        xExternalAuth?: string,
        /**
         * A raw token from the store's own identity provider (e.g. a Firebase ID token). Galactic Core forwards it to the store's configured Auth verifier, which validates it and returns the identity.
         *
         * Verification is fail-closed: if the verifier rejects the token or is unreachable, the request is unauthenticated (`401`). Requires an Auth verifier to be configured for the store. Provide exactly one of `x-auth-token`, `x-external-auth`, or `x-idp-token`.
         *
         */
        xIdpToken?: string,
        /**
         * **Marketplace operator key only — and required for operator keys.** The
         * merchant the return belongs to. Ignored for single-store keys.
         *
         */
        storeId?: string,
    }): CancelablePromise<{
        data: {
            /**
             * The issued store credit record.
             */
            store_credit_id?: string | null;
            /**
             * Amount of store credit issued.
             */
            amount?: number;
        };
    }> {
        return this.httpRequest.request({
            method: 'POST',
            url: '/v1/returns/{id}/accept-credit',
            path: {
                'id': id,
            },
            headers: {
                'x-auth-token': xAuthToken,
                'x-external-auth': xExternalAuth,
                'x-idp-token': xIdpToken,
            },
            query: {
                'store_id': storeId,
            },
            errors: {
                400: `Invalid request - malformed data or missing required fields`,
                401: `Authentication failed. \`unauthorized\` means the API key is missing or invalid, or the \`x-auth-token\` header is absent. \`invalid_token\` means the \`x-auth-token\` is not a valid sign-in token for this store and environment: expired, revoked, issued by another store, or malformed. A storefront refreshes the session once with \`POST /v1/auth/refresh\` and treats the shopper as signed out if that fails.`,
                402: `The store's subscription is not active, or the store is deactivated. Every API-keyed request for that store answers \`402\` with \`subscription_expired\` until the subscription is renewed.`,
                403: `Insufficient permissions for this key. A GC Connect key that was not granted the operation's scope (for example \`agent:read\` or \`orders:write\`) receives \`insufficient_scope\`, and the message names the scope. A request that needs a secret key (a publishable key on a write, whatever scopes it holds), or a marketplace operator key calling a single-store operation, receives \`forbidden\`. A store whose plan does not include the feature the route belongs to receives \`feature_not_available\`, whatever the key. A publishable key limited to the products that carry any of its tags receives \`out_of_scope\` for a product, variant, promotion, review or quote line outside its slice, and \`endpoint_not_allowed\` on a route that has no slice behaviour. A request that identifies a customer (\`x-auth-token\`, \`x-external-auth\` or \`x-idp-token\`) whose account has been closed receives \`account_closed\`.`,
                404: `Resource not found`,
                409: `There is no pending store-credit offer to accept on this return.`,
                429: `Too many requests. Three distinct \`429\` codes: \`rate_limited\` (an abuse throttle — too many requests too fast; carries an \`X-RateLimit-Scope: abuse\` header and is NOT counted against your monthly quota), \`guest_limit_reached\` (the same per-address throttle, answered to a guest, a request with no shopper credential, whose per-address hourly budget at this store is lower than a signed-in shopper's) and \`quota_exceeded\` (your plan's monthly request allowance is reached).
                \`guest_limit_reached\` carries \`details\`: \`scope\` is \`guest\`, \`bucket\` is \`browse\`, \`limit\` is the guest budget, \`window_seconds\` is \`3600\`, \`remaining\` is \`0\`, \`reset\` and \`retry_after\` say when the hour ends, \`signed_in_limit\` is the signed-in shopper's budget and \`sign_in_raises_limit\` is \`true\`. A storefront shows its sign-in prompt for this code. A signed-in shopper, and a guest whose budget is not lower than the signed-in one, get \`rate_limited\`.
                On a throttle refusal (\`rate_limited\`, \`guest_limit_reached\`) \`X-RateLimit-Limit\`, \`X-RateLimit-Remaining\` and \`X-RateLimit-Reset\` describe the window that refused the request (the hour, the day or the per-address hour) and \`Retry-After\` is the time until it ends. On \`quota_exceeded\` they describe the monthly allowance.`,
                500: `Internal server error. A 5xx response never carries \`details\`.`,
            },
        });
    }
    /**
     * Request a refund instead of store credit
     * Declines a pending store-credit offer on one of the customer's own returns
     * and requests a refund instead. The merchant then handles the refund outside
     * of this API.
     *
     * Only valid while the return has a pending store-credit offer
     * (`credit_offer.status` is `pending`); otherwise returns `409`.
     *
     * **Authentication:** API key in the `Authorization: Bearer` header **and** a
     * customer session — either `x-auth-token` or `x-external-auth`.
     *
     * @returns any Refund requested
     * @throws ApiError
     */
    public requestReturnRefund({
        id,
        xAuthToken,
        xExternalAuth,
        xIdpToken,
        storeId,
    }: {
        /**
         * Return UUID.
         */
        id: string,
        /**
         * Provide exactly one of `x-auth-token`, `x-external-auth`, or `x-idp-token`.
         */
        xAuthToken?: string,
        /**
         * Provide exactly one of `x-auth-token`, `x-external-auth`, or `x-idp-token`.
         */
        xExternalAuth?: string,
        /**
         * A raw token from the store's own identity provider (e.g. a Firebase ID token). Galactic Core forwards it to the store's configured Auth verifier, which validates it and returns the identity.
         *
         * Verification is fail-closed: if the verifier rejects the token or is unreachable, the request is unauthenticated (`401`). Requires an Auth verifier to be configured for the store. Provide exactly one of `x-auth-token`, `x-external-auth`, or `x-idp-token`.
         *
         */
        xIdpToken?: string,
        /**
         * **Marketplace operator key only — and required for operator keys.** The
         * merchant the return belongs to. Ignored for single-store keys.
         *
         */
        storeId?: string,
    }): CancelablePromise<{
        data: {
            status?: string;
        };
    }> {
        return this.httpRequest.request({
            method: 'POST',
            url: '/v1/returns/{id}/request-refund',
            path: {
                'id': id,
            },
            headers: {
                'x-auth-token': xAuthToken,
                'x-external-auth': xExternalAuth,
                'x-idp-token': xIdpToken,
            },
            query: {
                'store_id': storeId,
            },
            errors: {
                400: `Invalid request - malformed data or missing required fields`,
                401: `Authentication failed. \`unauthorized\` means the API key is missing or invalid, or the \`x-auth-token\` header is absent. \`invalid_token\` means the \`x-auth-token\` is not a valid sign-in token for this store and environment: expired, revoked, issued by another store, or malformed. A storefront refreshes the session once with \`POST /v1/auth/refresh\` and treats the shopper as signed out if that fails.`,
                402: `The store's subscription is not active, or the store is deactivated. Every API-keyed request for that store answers \`402\` with \`subscription_expired\` until the subscription is renewed.`,
                403: `Insufficient permissions for this key. A GC Connect key that was not granted the operation's scope (for example \`agent:read\` or \`orders:write\`) receives \`insufficient_scope\`, and the message names the scope. A request that needs a secret key (a publishable key on a write, whatever scopes it holds), or a marketplace operator key calling a single-store operation, receives \`forbidden\`. A store whose plan does not include the feature the route belongs to receives \`feature_not_available\`, whatever the key. A publishable key limited to the products that carry any of its tags receives \`out_of_scope\` for a product, variant, promotion, review or quote line outside its slice, and \`endpoint_not_allowed\` on a route that has no slice behaviour. A request that identifies a customer (\`x-auth-token\`, \`x-external-auth\` or \`x-idp-token\`) whose account has been closed receives \`account_closed\`.`,
                404: `Resource not found`,
                409: `There is no pending store-credit offer on this return.`,
                429: `Too many requests. Three distinct \`429\` codes: \`rate_limited\` (an abuse throttle — too many requests too fast; carries an \`X-RateLimit-Scope: abuse\` header and is NOT counted against your monthly quota), \`guest_limit_reached\` (the same per-address throttle, answered to a guest, a request with no shopper credential, whose per-address hourly budget at this store is lower than a signed-in shopper's) and \`quota_exceeded\` (your plan's monthly request allowance is reached).
                \`guest_limit_reached\` carries \`details\`: \`scope\` is \`guest\`, \`bucket\` is \`browse\`, \`limit\` is the guest budget, \`window_seconds\` is \`3600\`, \`remaining\` is \`0\`, \`reset\` and \`retry_after\` say when the hour ends, \`signed_in_limit\` is the signed-in shopper's budget and \`sign_in_raises_limit\` is \`true\`. A storefront shows its sign-in prompt for this code. A signed-in shopper, and a guest whose budget is not lower than the signed-in one, get \`rate_limited\`.
                On a throttle refusal (\`rate_limited\`, \`guest_limit_reached\`) \`X-RateLimit-Limit\`, \`X-RateLimit-Remaining\` and \`X-RateLimit-Reset\` describe the window that refused the request (the hour, the day or the per-address hour) and \`Retry-After\` is the time until it ends. On \`quota_exceeded\` they describe the monthly allowance.`,
                500: `Internal server error. A 5xx response never carries \`details\`.`,
            },
        });
    }
}
