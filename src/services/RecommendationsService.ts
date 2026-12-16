/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { RecommendationResponse } from '../models/RecommendationResponse';
import type { CancelablePromise } from '../core/CancelablePromise';
import type { BaseHttpRequest } from '../core/BaseHttpRequest';
export class RecommendationsService {
    constructor(public readonly httpRequest: BaseHttpRequest) {}
    /**
     * Get product recommendations
     * AI-powered product recommendations. Supported types:
     * - **similar**: Products similar to a given product
     * - **also-bought**: Frequently purchased together. Each item indicates whether it is a
     * complement (commonly bought alongside) or an alternative.
     * - **next**: The products a shopper is most likely to view or add next, given what they have
     * viewed/added in the current session. Pass `sessionId` (the worker anchors on the
     * shopper's most recent product this session) and/or an explicit `productId` anchor. Falls
     * back to also-bought, then trending, when there is no session signal.
     * - **trending**: Currently trending products
     * - **new**: Recently added products
     * - **personalized**: Based on the signed-in shopper's preferences. Identify the shopper with an
     * `x-auth-token`, `x-external-auth`, or `x-idp-token` credential header; with no valid credential
     * the response falls back to trending.
     * - **bundle**: Bundle suggestions. Items that complement the product are surfaced ahead of
     * alternatives.
     *
     * **Minimum results.** Every response is topped up to at least 8 products (capped at `limit`,
     * and at the number of active products in the store), so a storefront shelf never renders with
     * only one or two items. When the requested algorithm returns fewer than eight, the response is
     * backfilled — in order — from trending, engagement signals (views/adds-to-cart), featured
     * products, and newest arrivals, de-duplicated and excluding the anchor product; `fallbackUsed`
     * then includes `backfill`.
     *
     * **⚠️ SECRET KEY REQUIRED**
     *
     * This endpoint requires a secret key (tybrite_sk_*). Publishable keys will return 403 Forbidden.
     *
     * **Why Secret Key?** Recommendation generation uses computational resources and accesses
     * machine learning models that should be protected from unauthorized use. This prevents abuse
     * and ensures fair resource allocation.
     *
     * **Marketplace operator keys.** With a marketplace operator key, recommendations are computed
     * across all merchants in the marketplace; supported types: trending, new, also-bought,
     * similar, personalized, bundle, next. Each item is stamped with its source merchant
     * (`merchant_store_id`).
     *
     * **Recommendations for a limited storefront.** A server that serves a storefront running on a limited
     * publishable key sends that publishable key in the `X-Limited-Key` header alongside its secret key.
     * Results are then restricted to products inside that key's part of the catalogue, topped up from its
     * other online products, and an anchor product outside it answers `404`. The header only narrows the
     * answer: it must name an active, limited publishable key of the same store and environment as the
     * secret key (`403` otherwise), and a publishable key without a limit answers `400`. Without the
     * header, recommendations cover the whole store.
     *
     * @returns RecommendationResponse Success
     * @throws ApiError
     */
    public getRecommendations({
        requestBody,
        xLimitedKey,
        xAuthToken,
        xExternalAuth,
        xIdpToken,
    }: {
        requestBody: {
            type: 'similar' | 'also-bought' | 'next' | 'trending' | 'new' | 'personalized' | 'bundle';
            /**
             * Required when type is `similar`, `also-bought`, or `bundle`. For `next`, an optional explicit anchor. When sent, for any type, it must be a UUID (otherwise `400 invalid_request`) and name an active product of the store (otherwise `404 not_found`).
             */
            productId?: string;
            /**
             * Used with type `next`. The shopper's current session identifier; the most recent product viewed/added in that session is used as the anchor when `productId` is not supplied.
             */
            sessionId?: string;
            limit?: number;
        },
        /**
         * The publishable key of a limited storefront this call serves. Restricts the recommendations to products inside that key's part of the catalogue. Must be an active, limited publishable key of the same store and environment as the secret key; `403` otherwise, `400` when the key has no limit.
         *
         */
        xLimitedKey?: string,
        /**
         * Session token of a customer signed in through Galactic Core. Used only when `type` is `personalized`, to identify the shopper the recommendations are for. Personalization is keyed to whoever this credential resolves to — a customer id in the request body is not accepted for this. An absent or invalid credential simply falls back to trending recommendations rather than returning an error.
         *
         */
        xAuthToken?: string,
        /**
         * Bring-your-own-auth signed assertion identifying the shopper. Serves the same purpose as `x-auth-token` for `personalized`; send whichever matches how the shopper signed in.
         *
         */
        xExternalAuth?: string,
        /**
         * An identity token from the store's own configured Auth verifier, identifying the shopper. Serves the same purpose as `x-auth-token` for `personalized`.
         *
         */
        xIdpToken?: string,
    }): CancelablePromise<RecommendationResponse> {
        return this.httpRequest.request({
            method: 'POST',
            url: '/v1/recommendations',
            headers: {
                'X-Limited-Key': xLimitedKey,
                'x-auth-token': xAuthToken,
                'x-external-auth': xExternalAuth,
                'x-idp-token': xIdpToken,
            },
            body: requestBody,
            mediaType: 'application/json',
            errors: {
                400: `\`invalid_request\` when the body is not a JSON object, \`type\` is unknown, \`limit\` is not a whole number from 1 to 50, \`productId\` is not a UUID, or \`productId\` is missing for a type that needs one.`,
                401: `Authentication failed - invalid or missing API key`,
                402: `The store's subscription is not active, or the store is deactivated. Every API-keyed request for that store answers \`402\` with \`subscription_expired\` until the subscription is renewed.`,
                403: `Insufficient permissions for this key. A GC Connect key that was not granted the operation's scope (for example \`agent:read\` or \`orders:write\`) receives \`insufficient_scope\`, and the message names the scope. A request that needs a secret key (a publishable key on a write, whatever scopes it holds), or a marketplace operator key calling a single-store operation, receives \`forbidden\`. A store whose plan does not include the feature the route belongs to receives \`feature_not_available\`, whatever the key. A publishable key limited to the products that carry any of its tags receives \`out_of_scope\` for a product, variant, promotion, review or quote line outside its slice, and \`endpoint_not_allowed\` on a route that has no slice behaviour. A request that identifies a customer (\`x-auth-token\`, \`x-external-auth\` or \`x-idp-token\`) whose account has been closed receives \`account_closed\`.`,
                404: `The \`productId\` sent does not name an active product of this store.`,
                429: `Too many requests. Three distinct \`429\` codes: \`rate_limited\` (an abuse throttle — too many requests too fast; carries an \`X-RateLimit-Scope: abuse\` header and is NOT counted against your monthly quota), \`guest_limit_reached\` (the same per-address throttle, answered to a guest, a request with no shopper credential, whose per-address hourly budget at this store is lower than a signed-in shopper's) and \`quota_exceeded\` (your plan's monthly request allowance is reached).
                \`guest_limit_reached\` carries \`details\`: \`scope\` is \`guest\`, \`bucket\` is \`browse\`, \`limit\` is the guest budget, \`window_seconds\` is \`3600\`, \`remaining\` is \`0\`, \`reset\` and \`retry_after\` say when the hour ends, \`signed_in_limit\` is the signed-in shopper's budget and \`sign_in_raises_limit\` is \`true\`. A storefront shows its sign-in prompt for this code. A signed-in shopper, and a guest whose budget is not lower than the signed-in one, get \`rate_limited\`.
                On a throttle refusal (\`rate_limited\`, \`guest_limit_reached\`) \`X-RateLimit-Limit\`, \`X-RateLimit-Remaining\` and \`X-RateLimit-Reset\` describe the window that refused the request (the hour, the day or the per-address hour) and \`Retry-After\` is the time until it ends. On \`quota_exceeded\` they describe the monthly allowance.`,
                500: `Internal server error. A 5xx response never carries \`details\`.`,
            },
        });
    }
}
