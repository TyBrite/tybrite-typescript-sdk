/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { GiftCard } from '../models/GiftCard';
import type { GiftCardCheck } from '../models/GiftCardCheck';
import type { CancelablePromise } from '../core/CancelablePromise';
import type { BaseHttpRequest } from '../core/BaseHttpRequest';
export class GiftCardsService {
    constructor(public readonly httpRequest: BaseHttpRequest) {}
    /**
     * List gift cards
     * Retrieve gift cards belonging to a specific customer, scoped to the authenticated store.
     *
     * Only **active**, non-zero balance, non-expired gift cards are returned (sorted by balance descending).
     * Accessible with both publishable (`tybrite_pk_*`) and secret (`tybrite_sk_*`) API keys.
     *
     * Responses are not cached at the edge. The browser may reuse them for about 60 seconds (`Cache-Control: private, max-age=60`) and they support ETag revalidation via `If-None-Match`.
     *
     * @returns any Success
     * @throws ApiError
     */
    public listGiftCards({
        customerId,
        xAuthToken,
        xExternalAuth,
        xIdpToken,
        fields,
    }: {
        /**
         * Filter gift cards by customer ID. Required for listing a customer's gift cards.
         */
        customerId: string,
        /**
         * Customer session access_token from /v1/auth/login or /v1/auth/verify-otp. Required when customer_id is supplied so the gateway can prove the caller owns that customer record.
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
        /**
         * Comma-separated list of fields to include in the response.
         *
         * **Allowed Fields:**
         * - `id`, `code`, `value`, `balance`, `status`, `type`
         * - `expiry_date`, `customer_id`, `issued_to`, `issued_date`, `last_used`
         * - `minimum_purchase_amount`, `maximum_usage_percentage`, `usage_restrictions`
         * - `redemption_count`, `max_redemptions`, `created_at`, `updated_at`
         *
         * Unknown field names will return a `400` error.
         *
         */
        fields?: string,
    }): CancelablePromise<{
        gift_cards?: Array<GiftCard>;
    }> {
        return this.httpRequest.request({
            method: 'GET',
            url: '/v1/gift-cards',
            headers: {
                'x-auth-token': xAuthToken,
                'x-external-auth': xExternalAuth,
                'x-idp-token': xIdpToken,
            },
            query: {
                'customer_id': customerId,
                'fields': fields,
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
     * Check gift card balance
     * Look up a gift card by code and check its validity, balance, expiry and
     * maximum-usage rules. Accessible with both publishable (`tybrite_pk_*`) and
     * secret (`tybrite_sk_*`) API keys.
     *
     * The response describes the card and never the person it was issued to: it contains no
     * `customer_id` or `issued_to`, so anyone holding a code learns only what the card is worth.
     *
     * The `valid` flag is `true` only when the gift card is active, has a
     * positive balance, and has not expired.
     *
     * Responses are not cached at the edge. The browser may reuse them for about 30 seconds
     * (`Cache-Control: private, max-age=30`) and they support ETag revalidation via `If-None-Match`.
     *
     * **Limited publishable keys.** Available unchanged: store credit is not part of the catalogue.
     *
     * @returns any Success
     * @throws ApiError
     */
    public checkGiftCard({
        code,
        fields,
    }: {
        /**
         * The unique gift card code to look up (e.g. `GTSA-1B2C-3D4E-5F6G`). Matching ignores letter case and surrounding spaces, the same as redemption, so a code that redeems also checks.
         */
        code: string,
        /**
         * Comma-separated list of fields to include in the embedded `gift_card` object.
         *
         * **Allowed Fields:**
         * - `id`, `code`, `value`, `balance`, `status`, `type`
         * - `expiry_date`, `issued_date`, `last_used`
         * - `minimum_purchase_amount`, `maximum_usage_percentage`, `usage_restrictions`
         * - `redemption_count`, `max_redemptions`, `created_at`, `updated_at`
         *
         * The holder's identity is never returned: `customer_id` and `issued_to` are not part of the
         * response, and naming either answers `400`. Unknown field names also return a `400` error.
         *
         */
        fields?: string,
    }): CancelablePromise<{
        /**
         * True when the gift card is active, has balance > 0, and is not expired.
         */
        valid?: boolean;
        balance?: number;
        /**
         * Lifecycle status. A gift card is only redeemable while `active`.
         */
        status?: string;
        expiry_date?: string | null;
        maximum_usage_percentage?: number | null;
        gift_card?: GiftCardCheck;
    }> {
        return this.httpRequest.request({
            method: 'GET',
            url: '/v1/gift-cards/check',
            query: {
                'code': code,
                'fields': fields,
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
