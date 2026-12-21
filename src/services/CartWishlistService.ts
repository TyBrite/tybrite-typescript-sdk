/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { CartItem } from '../models/CartItem';
import type { WishlistItem } from '../models/WishlistItem';
import type { CancelablePromise } from '../core/CancelablePromise';
import type { BaseHttpRequest } from '../core/BaseHttpRequest';
export class CartWishlistService {
    constructor(public readonly httpRequest: BaseHttpRequest) {}
    /**
     * Get cart
     * Retrieve cart contents for customer or session.
     *
     * **Prices:** each line's `unit_price` is the price charged for one unit of its variant: the variant's
     * online sale price when one applies, otherwise its online price (its in-store price when no online
     * price is set). `selling_price` carries the same value, and `total_price` is `unit_price` ×
     * `quantity`. Dynamic pricing, promotions and discounts apply on top of these prices at checkout.
     *
     * **Auth / key type:** publishable key (`tybrite_pk_*`) or secret key
     * (`tybrite_sk_*`) — both accepted. Anonymous (session-only) carts need just the
     * key; authenticated carts (`customer_id`) also require a customer session token
     * (`x-auth-token`) proving the caller owns that customer record.
     *
     * **Cart Association:**
     * - Provide `X-Session-Id` header for anonymous carts (before customer login)
     * - Provide `customer_id` query parameter for authenticated customer carts
     * - If both provided, `customer_id` takes precedence
     * - If neither provided, returns 400 error
     *
     * **Anonymous Cart Flow:**
     * ```
     * GET /v1/cart
     * Authorization: Bearer tybrite_pk_live_YOUR_API_KEY
     * X-Session-Id: session-abc123-xyz789
     * ```
     *
     * **Authenticated Cart Flow:**
     * ```
     * GET /v1/cart?customer_id=550e8400-e29b-41d4-a716-446655440000
     * Authorization: Bearer tybrite_pk_live_YOUR_API_KEY
     * ```
     *
     * **SDK example:**
     *
     * @returns any Success
     * @throws ApiError
     */
    public getCart({
        storeId,
        xAuthToken,
        xExternalAuth,
        xIdpToken,
        customerId,
        xSessionId,
    }: {
        /**
         * Marketplace keys only, and then required: the merchant whose items this cart holds. A marketplace cart is held by `x-session-id` (a `customer_id` is not accepted), is recorded as the marketplace's, and is never visible to the merchant's own storefront.
         */
        storeId?: string,
        /**
         * Customer session access_token from /v1/auth/login or /v1/auth/verify-otp. Required whenever `customer_id` is supplied so the gateway can prove the caller owns that customer record. Anonymous (session-only) carts may omit it.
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
         * Customer UUID for authenticated carts
         */
        customerId?: string,
        /**
         * Session ID for anonymous carts (UUID or random string stored in localStorage)
         */
        xSessionId?: string,
    }): CancelablePromise<{
        items?: Array<CartItem>;
        total_items?: number;
        subtotal?: number;
        /**
         * Set for anonymous (session) carts; null for an authenticated customer cart.
         */
        session_id?: string | null;
        /**
         * Set for authenticated customer carts; null for an anonymous (session) cart.
         */
        customer_id?: string | null;
    }> {
        return this.httpRequest.request({
            method: 'GET',
            url: '/v1/cart',
            headers: {
                'x-auth-token': xAuthToken,
                'x-external-auth': xExternalAuth,
                'x-idp-token': xIdpToken,
                'X-Session-Id': xSessionId,
            },
            query: {
                'store_id': storeId,
                'customer_id': customerId,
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
     * Clear cart
     * Clear all items from a cart for the given customer or session.
     *
     * **Auth / key type:** publishable or secret key. Anonymous carts need only the
     * key + `X-Session-Id`; authenticated carts (`customer_id`) also require the
     * customer session token (`x-auth-token`).
     *
     * **Cart Association:**
     * - Provide `X-Session-Id` header for anonymous carts
     * - Provide `customer_id` query parameter for authenticated customer carts
     * - If neither provided, returns 400 error
     *
     * **SDK example:**
     *
     * @returns any Cart cleared
     * @throws ApiError
     */
    public clearCart({
        storeId,
        xAuthToken,
        xExternalAuth,
        xIdpToken,
        customerId,
        xSessionId,
    }: {
        /**
         * Marketplace keys only, and then required: the merchant whose items this cart holds. A marketplace cart is held by `x-session-id` (a `customer_id` is not accepted), is recorded as the marketplace's, and is never visible to the merchant's own storefront.
         */
        storeId?: string,
        /**
         * Customer session access_token from /v1/auth/login or /v1/auth/verify-otp. Required whenever `customer_id` is supplied so the gateway can prove the caller owns that customer record. Anonymous (session-only) carts may omit it.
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
         * Customer UUID for authenticated carts (optional if using X-Session-Id)
         */
        customerId?: string,
        /**
         * Session ID for anonymous carts (optional if customer_id is provided)
         */
        xSessionId?: string,
    }): CancelablePromise<{
        success?: boolean;
        message?: string;
    }> {
        return this.httpRequest.request({
            method: 'DELETE',
            url: '/v1/cart',
            headers: {
                'x-auth-token': xAuthToken,
                'x-external-auth': xExternalAuth,
                'x-idp-token': xIdpToken,
                'X-Session-Id': xSessionId,
            },
            query: {
                'store_id': storeId,
                'customer_id': customerId,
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
     * Add to cart
     * Add item to cart with automatic stock checking. If the same variant
     * already exists in the cart, the quantity is incremented. The line's `unit_price` is the variant's
     * online sale price when one applies, otherwise its online price (its in-store price when no online
     * price is set).
     *
     * **Auth / key type:** publishable or secret key. This is a storefront write
     * that is deliberately pk-accessible (it originates in the browser). Anonymous
     * carts need only the key + `X-Session-Id`; authenticated carts (`customer_id`
     * in the body) also require the customer session token (`x-auth-token`).
     *
     * **Variant Selection:**
     * - `variant_id` is required to specify which variant to add (e.g., Black vs Blue color)
     * - For simple products (no variants), use the default variant's ID
     * - Stock validation is performed against the specific variant
     *
     * **Cart Association:**
     * - Provide `X-Session-Id` header for anonymous carts (before customer login)
     * - Provide `customer_id` in request body for authenticated customer carts
     * - If both provided, `customer_id` takes precedence
     * - If neither provided, returns 400 error
     *
     * **Key Type Support:**
     * - Publishable keys (`tybrite_pk_*`) — fully supported (browser/storefront)
     * - Secret keys (`tybrite_sk_*`) — also supported (server-side)
     *
     * **Anonymous Cart Example:**
     * ```
     * POST /v1/cart/items
     * Authorization: Bearer tybrite_pk_live_YOUR_API_KEY
     * X-Session-Id: session-abc123-xyz789
     * Content-Type: application/json
     *
     * { "variant_id": "9a47e047-b1b6-4c35-9617-820629e22e04", "quantity": 2 }
     * ```
     *
     * **Authenticated Cart Example:**
     * ```
     * POST /v1/cart/items
     * Authorization: Bearer tybrite_pk_live_YOUR_API_KEY
     * Content-Type: application/json
     *
     * { "variant_id": "9a47e047-b1b6-4c35-9617-820629e22e04", "quantity": 2, "customer_id": "650e8400-e29b-41d4-a716-446655440000" }
     * ```
     *
     * **SDK example** (adds the Sony WH-1000XM4 default variant, $349.99):
     *
     * **Limited publishable keys.** The returned cart contains only lines inside the key's part of the
     * catalogue.
     *
     * @returns any Item added (returns refreshed cart)
     * @throws ApiError
     */
    public addToCart({
        requestBody,
        storeId,
        xAuthToken,
        xExternalAuth,
        xIdpToken,
        xSessionId,
    }: {
        requestBody: {
            /**
             * Specific product variant UUID (required for multi-variant products)
             */
            variant_id: string;
            /**
             * Quantity to add
             */
            quantity: number;
            /**
             * Customer UUID for authenticated carts (optional if using X-Session-Id)
             */
            customer_id?: string;
        },
        /**
         * Marketplace keys only, and then required: the merchant whose items this cart holds. A marketplace cart is held by `x-session-id` (a `customer_id` is not accepted), is recorded as the marketplace's, and is never visible to the merchant's own storefront.
         */
        storeId?: string,
        /**
         * Customer session access_token from /v1/auth/login or /v1/auth/verify-otp. Required whenever `customer_id` is supplied so the gateway can prove the caller owns that customer record. Anonymous (session-only) carts may omit it.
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
         * Session ID for anonymous carts (UUID or random string stored in localStorage). Optional if `customer_id` is provided in the body.
         */
        xSessionId?: string,
    }): CancelablePromise<{
        items?: Array<CartItem>;
        total_items?: number;
        subtotal?: number;
        session_id?: string | null;
        customer_id?: string | null;
    }> {
        return this.httpRequest.request({
            method: 'POST',
            url: '/v1/cart/items',
            headers: {
                'x-auth-token': xAuthToken,
                'x-external-auth': xExternalAuth,
                'x-idp-token': xIdpToken,
                'X-Session-Id': xSessionId,
            },
            query: {
                'store_id': storeId,
            },
            body: requestBody,
            mediaType: 'application/json',
            errors: {
                400: `Invalid request, insufficient stock, or a quantity outside the variant's per-order limits: \`quantity_above_maximum\` (with \`details.max_per_order\`) or \`quantity_below_minimum\` (with \`details.min_per_order\`). The limits apply to the cart line's total quantity.`,
                401: `Authentication failed. \`unauthorized\` means the API key is missing or invalid, or the \`x-auth-token\` header is absent. \`invalid_token\` means the \`x-auth-token\` is not a valid sign-in token for this store and environment: expired, revoked, issued by another store, or malformed. A storefront refreshes the session once with \`POST /v1/auth/refresh\` and treats the shopper as signed out if that fails.`,
                402: `The store's subscription is not active, or the store is deactivated. Every API-keyed request for that store answers \`402\` with \`subscription_expired\` until the subscription is renewed.`,
                403: `Insufficient permissions for this key. A GC Connect key that was not granted the operation's scope (for example \`agent:read\` or \`orders:write\`) receives \`insufficient_scope\`, and the message names the scope. A request that needs a secret key (a publishable key on a write, whatever scopes it holds), or a marketplace operator key calling a single-store operation, receives \`forbidden\`. A store whose plan does not include the feature the route belongs to receives \`feature_not_available\`, whatever the key. A publishable key limited to the products that carry any of its tags receives \`out_of_scope\` for a product, variant, promotion, review or quote line outside its slice, and \`endpoint_not_allowed\` on a route that has no slice behaviour. A request that identifies a customer (\`x-auth-token\`, \`x-external-auth\` or \`x-idp-token\`) whose account has been closed receives \`account_closed\`.`,
                404: `Variant not found or not available`,
                429: `Too many requests. Three distinct \`429\` codes: \`rate_limited\` (an abuse throttle — too many requests too fast; carries an \`X-RateLimit-Scope: abuse\` header and is NOT counted against your monthly quota), \`guest_limit_reached\` (the same per-address throttle, answered to a guest, a request with no shopper credential, whose per-address hourly budget at this store is lower than a signed-in shopper's) and \`quota_exceeded\` (your plan's monthly request allowance is reached).
                \`guest_limit_reached\` carries \`details\`: \`scope\` is \`guest\`, \`bucket\` is \`browse\`, \`limit\` is the guest budget, \`window_seconds\` is \`3600\`, \`remaining\` is \`0\`, \`reset\` and \`retry_after\` say when the hour ends, \`signed_in_limit\` is the signed-in shopper's budget and \`sign_in_raises_limit\` is \`true\`. A storefront shows its sign-in prompt for this code. A signed-in shopper, and a guest whose budget is not lower than the signed-in one, get \`rate_limited\`.
                On a throttle refusal (\`rate_limited\`, \`guest_limit_reached\`) \`X-RateLimit-Limit\`, \`X-RateLimit-Remaining\` and \`X-RateLimit-Reset\` describe the window that refused the request (the hour, the day or the per-address hour) and \`Retry-After\` is the time until it ends. On \`quota_exceeded\` they describe the monthly allowance.`,
                500: `Internal server error. A 5xx response never carries \`details\`.`,
            },
        });
    }
    /**
     * Update cart item
     * Update the quantity of an existing cart item. Setting `quantity` to `0`
     * removes the item from the cart. Ownership is verified against either
     * `customer_id` (when provided) or the `X-Session-Id` header.
     *
     * **Auth / key type:** publishable or secret key. Authenticated carts
     * (`customer_id` in the body) also require the customer session token
     * (`x-auth-token`); anonymous carts are verified by `X-Session-Id`.
     *
     * **SDK example:**
     *
     * **Limited publishable keys.** The returned cart contains only lines inside the key's part of the
     * catalogue.
     *
     * @returns any Item updated (returns refreshed cart)
     * @throws ApiError
     */
    public updateCartItem({
        id,
        requestBody,
        storeId,
        xAuthToken,
        xExternalAuth,
        xIdpToken,
        xSessionId,
    }: {
        /**
         * Cart item UUID
         */
        id: string,
        requestBody: {
            /**
             * New quantity. Use `0` to remove the item from the cart.
             */
            quantity: number;
            /**
             * Customer UUID used to verify ownership of the cart item.
             */
            customer_id?: string;
        },
        /**
         * Marketplace keys only, and then required: the merchant whose items this cart holds. A marketplace cart is held by `x-session-id` (a `customer_id` is not accepted), is recorded as the marketplace's, and is never visible to the merchant's own storefront.
         */
        storeId?: string,
        /**
         * Customer session access_token from /v1/auth/login or /v1/auth/verify-otp. Required whenever `customer_id` is supplied so the gateway can prove the caller owns that customer record. Anonymous (session-only) carts may omit it.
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
         * Session ID for anonymous carts. Required for ownership verification when `customer_id` is not provided.
         */
        xSessionId?: string,
    }): CancelablePromise<{
        items?: Array<CartItem>;
        total_items?: number;
        subtotal?: number;
        session_id?: string | null;
        customer_id?: string | null;
    }> {
        return this.httpRequest.request({
            method: 'PATCH',
            url: '/v1/cart/items/{id}',
            path: {
                'id': id,
            },
            headers: {
                'x-auth-token': xAuthToken,
                'x-external-auth': xExternalAuth,
                'x-idp-token': xIdpToken,
                'X-Session-Id': xSessionId,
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
                409: `The item no longer sells online (\`not_available\`): the option was switched off for the online store or the product was taken offline. Remove the line.`,
                429: `Too many requests. Three distinct \`429\` codes: \`rate_limited\` (an abuse throttle — too many requests too fast; carries an \`X-RateLimit-Scope: abuse\` header and is NOT counted against your monthly quota), \`guest_limit_reached\` (the same per-address throttle, answered to a guest, a request with no shopper credential, whose per-address hourly budget at this store is lower than a signed-in shopper's) and \`quota_exceeded\` (your plan's monthly request allowance is reached).
                \`guest_limit_reached\` carries \`details\`: \`scope\` is \`guest\`, \`bucket\` is \`browse\`, \`limit\` is the guest budget, \`window_seconds\` is \`3600\`, \`remaining\` is \`0\`, \`reset\` and \`retry_after\` say when the hour ends, \`signed_in_limit\` is the signed-in shopper's budget and \`sign_in_raises_limit\` is \`true\`. A storefront shows its sign-in prompt for this code. A signed-in shopper, and a guest whose budget is not lower than the signed-in one, get \`rate_limited\`.
                On a throttle refusal (\`rate_limited\`, \`guest_limit_reached\`) \`X-RateLimit-Limit\`, \`X-RateLimit-Remaining\` and \`X-RateLimit-Reset\` describe the window that refused the request (the hour, the day or the per-address hour) and \`Retry-After\` is the time until it ends. On \`quota_exceeded\` they describe the monthly allowance.`,
                500: `Internal server error. A 5xx response never carries \`details\`.`,
            },
        });
    }
    /**
     * Remove cart item
     * Remove a specific item from the cart by its cart item ID.
     *
     * **Auth / key type:** publishable or secret key. For authenticated carts the
     * customer session token (`x-auth-token`) is also required.
     *
     * **Key Type Support:**
     * - Publishable keys (`tybrite_pk_*`) — fully supported (browser/storefront)
     * - Secret keys (`tybrite_sk_*`) — also supported (server-side)
     *
     * **SDK example:**
     *
     * @returns any Item removed successfully
     * @throws ApiError
     */
    public removeCartItem({
        id,
        storeId,
        xAuthToken,
        xExternalAuth,
        xIdpToken,
        customerId,
        xSessionId,
    }: {
        /**
         * Cart item UUID
         */
        id: string,
        /**
         * Marketplace keys only, and then required: the merchant whose items this cart holds. A marketplace cart is held by `x-session-id` (a `customer_id` is not accepted), is recorded as the marketplace's, and is never visible to the merchant's own storefront.
         */
        storeId?: string,
        /**
         * Customer session access_token from /v1/auth/login or /v1/auth/verify-otp. Required whenever `customer_id` is supplied so the gateway can prove the caller owns that customer record. Anonymous (session-only) carts may omit it.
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
         * The signed-in shopper whose cart line is being removed. Send this together with a customer credential header; for an anonymous cart send `X-Session-Id` instead.
         */
        customerId?: string,
        /**
         * Session ID for anonymous carts. Required for ownership verification when `customer_id` is not provided.
         */
        xSessionId?: string,
    }): CancelablePromise<{
        success?: boolean;
        message?: string;
    }> {
        return this.httpRequest.request({
            method: 'DELETE',
            url: '/v1/cart/items/{id}',
            path: {
                'id': id,
            },
            headers: {
                'x-auth-token': xAuthToken,
                'x-external-auth': xExternalAuth,
                'x-idp-token': xIdpToken,
                'X-Session-Id': xSessionId,
            },
            query: {
                'store_id': storeId,
                'customer_id': customerId,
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
     * Merge carts
     * Merge an anonymous session cart into a customer cart after login.
     *
     * For each item in the session cart, either the quantity of a matching
     * `(product_id, variant_id)` row in the customer cart is incremented (and the
     * session row deleted) or the session row is re-assigned to the customer. The
     * refreshed merged cart is returned.
     *
     * **Auth / key type:** publishable key + a customer session token
     * (`x-auth-token`) is **required** — the resolved customer must match the
     * `customer_id` in the body. Use it right after the shopper signs in to carry
     * their pre-login cart over.
     *
     * **SDK example:**
     *
     * **Limited publishable keys.** Guest cart lines for products outside the key's part of the catalogue
     * are not merged and stay on the guest cart; their count is returned in the `X-Merge-Skipped-Out-Of-
     * Scope` response header. The returned cart contains only lines inside the key's part of the
     * catalogue.
     *
     * @returns any Carts merged (returns refreshed cart)
     * @throws ApiError
     */
    public mergeCart({
        requestBody,
        xAuthToken,
        xExternalAuth,
        xIdpToken,
    }: {
        requestBody: {
            /**
             * Anonymous session ID whose cart should be merged
             */
            session_id: string;
            /**
             * Customer UUID that will own the merged cart
             */
            customer_id: string;
        },
        /**
         * Customer session access_token from /v1/auth/login or /v1/auth/verify-otp. The resolved customer must match the `customer_id` in the request.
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
        items?: Array<CartItem>;
        total_items?: number;
        subtotal?: number;
        session_id?: string | null;
        customer_id?: string | null;
    }> {
        return this.httpRequest.request({
            method: 'POST',
            url: '/v1/cart/merge',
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
                429: `Too many requests. Three distinct \`429\` codes: \`rate_limited\` (an abuse throttle — too many requests too fast; carries an \`X-RateLimit-Scope: abuse\` header and is NOT counted against your monthly quota), \`guest_limit_reached\` (the same per-address throttle, answered to a guest, a request with no shopper credential, whose per-address hourly budget at this store is lower than a signed-in shopper's) and \`quota_exceeded\` (your plan's monthly request allowance is reached).
                \`guest_limit_reached\` carries \`details\`: \`scope\` is \`guest\`, \`bucket\` is \`browse\`, \`limit\` is the guest budget, \`window_seconds\` is \`3600\`, \`remaining\` is \`0\`, \`reset\` and \`retry_after\` say when the hour ends, \`signed_in_limit\` is the signed-in shopper's budget and \`sign_in_raises_limit\` is \`true\`. A storefront shows its sign-in prompt for this code. A signed-in shopper, and a guest whose budget is not lower than the signed-in one, get \`rate_limited\`.
                On a throttle refusal (\`rate_limited\`, \`guest_limit_reached\`) \`X-RateLimit-Limit\`, \`X-RateLimit-Remaining\` and \`X-RateLimit-Reset\` describe the window that refused the request (the hour, the day or the per-address hour) and \`Retry-After\` is the time until it ends. On \`quota_exceeded\` they describe the monthly allowance.`,
                500: `Internal server error. A 5xx response never carries \`details\`.`,
            },
        });
    }
    /**
     * Get wishlist
     * Retrieve a customer's wishlist. Wishlists are always customer-scoped,
     * so `customer_id` is required (anonymous wishlists are not supported).
     *
     * **Auth / key type:** publishable key + a customer session token
     * (`x-auth-token`) is **required** — the resolved customer must match the
     * `customer_id` query parameter.
     *
     * **SDK example:**
     *
     * @returns any Success
     * @throws ApiError
     */
    public getWishlist({
        customerId,
        xAuthToken,
        xExternalAuth,
        xIdpToken,
    }: {
        /**
         * Customer UUID. Required — returns 400 if missing.
         */
        customerId: string,
        /**
         * Customer session access_token from /v1/auth/login or /v1/auth/verify-otp. The resolved customer must match the `customer_id` in the request.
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
        items?: Array<WishlistItem>;
        total_items?: number;
        customer_id?: string;
    }> {
        return this.httpRequest.request({
            method: 'GET',
            url: '/v1/wishlist',
            headers: {
                'x-auth-token': xAuthToken,
                'x-external-auth': xExternalAuth,
                'x-idp-token': xIdpToken,
            },
            query: {
                'customer_id': customerId,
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
     * Add to wishlist
     * Add a variant to a customer's wishlist. Returns `201 Created` on success.
     * If the same `(customer_id, product_id, variant_id)` already exists,
     * returns `409 Conflict` instead of duplicating the entry.
     *
     * **Auth / key type:** publishable key + a customer session token
     * (`x-auth-token`) is **required** — the resolved customer must match the
     * `customer_id` in the body.
     *
     * **SDK example** (saves the Sony WH-1000XM4 default variant):
     *
     * @returns any Item added (returns refreshed wishlist)
     * @throws ApiError
     */
    public addToWishlist({
        requestBody,
        xAuthToken,
        xExternalAuth,
        xIdpToken,
    }: {
        requestBody: {
            /**
             * Specific product variant UUID
             */
            variant_id: string;
            /**
             * Customer UUID
             */
            customer_id: string;
        },
        /**
         * Customer session access_token from /v1/auth/login or /v1/auth/verify-otp. The resolved customer must match the `customer_id` in the request.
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
        items?: Array<WishlistItem>;
        total_items?: number;
        customer_id?: string;
    }> {
        return this.httpRequest.request({
            method: 'POST',
            url: '/v1/wishlist',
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
                404: `Variant not found`,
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
     * Remove from wishlist
     * Remove a wishlist item by ID. The item is scoped to the supplied
     * `customer_id`, which is required.
     *
     * @returns any Item removed
     * @throws ApiError
     */
    public removeFromWishlist({
        id,
        customerId,
        xAuthToken,
        xExternalAuth,
        xIdpToken,
    }: {
        /**
         * Wishlist item UUID
         */
        id: string,
        /**
         * Customer UUID that owns the wishlist item. Required — returns 400 if missing.
         */
        customerId: string,
        /**
         * Customer session access_token from /v1/auth/login or /v1/auth/verify-otp. The resolved customer must match the `customer_id` in the request.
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
            url: '/v1/wishlist/{id}',
            path: {
                'id': id,
            },
            headers: {
                'x-auth-token': xAuthToken,
                'x-external-auth': xExternalAuth,
                'x-idp-token': xIdpToken,
            },
            query: {
                'customer_id': customerId,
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
     * Move wishlist item to cart
     * Atomically move a wishlist item into the customer's cart. The variant's
     * stock is validated; on success the item is added to (or merged with) the
     * cart and removed from the wishlist. Returns the refreshed cart.
     *
     * @returns any Item moved to cart (returns refreshed cart with metadata)
     * @throws ApiError
     */
    public moveWishlistToCart({
        requestBody,
        xAuthToken,
        xExternalAuth,
        xIdpToken,
        xSessionId,
    }: {
        requestBody: {
            /**
             * Wishlist item UUID to move
             */
            wishlist_item_id: string;
            /**
             * Customer UUID that owns the wishlist item and target cart
             */
            customer_id: string;
            /**
             * Quantity to add to the cart (defaults to 1)
             */
            quantity?: number;
        },
        /**
         * Customer session access_token from /v1/auth/login or /v1/auth/verify-otp. The resolved customer must match the `customer_id` in the request.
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
         * Optional session ID used to associate the resulting cart row when the customer does not already have one.
         */
        xSessionId?: string,
    }): CancelablePromise<{
        success?: boolean;
        message?: string;
        removed_wishlist_item_id?: string;
        items?: Array<CartItem>;
        total_items?: number;
        subtotal?: number;
        session_id?: string | null;
        customer_id?: string | null;
    }> {
        return this.httpRequest.request({
            method: 'POST',
            url: '/v1/wishlist/move-to-cart',
            headers: {
                'x-auth-token': xAuthToken,
                'x-external-auth': xExternalAuth,
                'x-idp-token': xIdpToken,
                'X-Session-Id': xSessionId,
            },
            body: requestBody,
            mediaType: 'application/json',
            errors: {
                400: `Invalid request, insufficient stock, or a quantity outside the variant's per-order limits: \`quantity_above_maximum\` (with \`details.max_per_order\`) or \`quantity_below_minimum\` (with \`details.min_per_order\`). The limits apply to the cart line's total quantity.`,
                401: `Authentication failed. \`unauthorized\` means the API key is missing or invalid, or the \`x-auth-token\` header is absent. \`invalid_token\` means the \`x-auth-token\` is not a valid sign-in token for this store and environment: expired, revoked, issued by another store, or malformed. A storefront refreshes the session once with \`POST /v1/auth/refresh\` and treats the shopper as signed out if that fails.`,
                402: `The store's subscription is not active, or the store is deactivated. Every API-keyed request for that store answers \`402\` with \`subscription_expired\` until the subscription is renewed.`,
                403: `Insufficient permissions for this key. A GC Connect key that was not granted the operation's scope (for example \`agent:read\` or \`orders:write\`) receives \`insufficient_scope\`, and the message names the scope. A request that needs a secret key (a publishable key on a write, whatever scopes it holds), or a marketplace operator key calling a single-store operation, receives \`forbidden\`. A store whose plan does not include the feature the route belongs to receives \`feature_not_available\`, whatever the key. A publishable key limited to the products that carry any of its tags receives \`out_of_scope\` for a product, variant, promotion, review or quote line outside its slice, and \`endpoint_not_allowed\` on a route that has no slice behaviour. A request that identifies a customer (\`x-auth-token\`, \`x-external-auth\` or \`x-idp-token\`) whose account has been closed receives \`account_closed\`.`,
                404: `Wishlist item or variant not found`,
                429: `Too many requests. Three distinct \`429\` codes: \`rate_limited\` (an abuse throttle — too many requests too fast; carries an \`X-RateLimit-Scope: abuse\` header and is NOT counted against your monthly quota), \`guest_limit_reached\` (the same per-address throttle, answered to a guest, a request with no shopper credential, whose per-address hourly budget at this store is lower than a signed-in shopper's) and \`quota_exceeded\` (your plan's monthly request allowance is reached).
                \`guest_limit_reached\` carries \`details\`: \`scope\` is \`guest\`, \`bucket\` is \`browse\`, \`limit\` is the guest budget, \`window_seconds\` is \`3600\`, \`remaining\` is \`0\`, \`reset\` and \`retry_after\` say when the hour ends, \`signed_in_limit\` is the signed-in shopper's budget and \`sign_in_raises_limit\` is \`true\`. A storefront shows its sign-in prompt for this code. A signed-in shopper, and a guest whose budget is not lower than the signed-in one, get \`rate_limited\`.
                On a throttle refusal (\`rate_limited\`, \`guest_limit_reached\`) \`X-RateLimit-Limit\`, \`X-RateLimit-Remaining\` and \`X-RateLimit-Reset\` describe the window that refused the request (the hour, the day or the per-address hour) and \`Retry-After\` is the time until it ends. On \`quota_exceeded\` they describe the monthly allowance.`,
                500: `Internal server error. A 5xx response never carries \`details\`.`,
            },
        });
    }
    /**
     * Ask to be told when a variant is back in stock
     * Records a shopper's request for one email when a sold-out variant is available again. The email
     * address is the only identity needed, so it works for an anonymous visitor and a signed-in customer
     * alike; send `customer_id` with a customer credential to attach the request to a customer record.
     *
     * A request is not marketing consent. It subscribes the address to nothing and results in exactly one
     * message, sent when the variant's stock goes from nothing to something. After that message the shopper
     * can ask again.
     *
     * The response is the same `200` whether the address has asked before, already holds the maximum number
     * of open requests for the store, or is new. The request is refused with `409` when the variant is in
     * stock, with `404` when the variant is not sold online by the store, and with `404` (`not_available`)
     * when the store has no way to deliver the message. Sandbox keys read their sandbox stock level and
     * never trigger a message.
     *
     * **Auth / key type:** publishable key (`tybrite_pk_*`) or secret key (`tybrite_sk_*`). A customer
     * credential is needed only when `customer_id` is sent.
     *
     * **Rate limits:** 20 requests per hour per IP address and 6 per hour per email address, each within
     * one store.
     *
     * @returns any The request is recorded, or was already recorded.
     * @throws ApiError
     */
    public notifyWhenAvailable({
        id,
        requestBody,
        xAuthToken,
        xExternalAuth,
        xIdpToken,
    }: {
        /**
         * Variant UUID
         */
        id: string,
        requestBody: {
            /**
             * Where to send the message. Stored lower-cased.
             */
            email: string;
            /**
             * Must be `true`. Records that the shopper asked for this one message.
             */
            consent: boolean;
            /**
             * Customer UUID, when the shopper is signed in. Requires a customer credential for the same customer.
             */
            customer_id?: string;
        },
        /**
         * Customer session access_token from /v1/auth/login or /v1/auth/verify-otp. Needed only when `customer_id` is sent; the resolved customer must match it.
         */
        xAuthToken?: string,
        /**
         * Bring-your-own-auth assertion for stores that manage authentication in an external identity provider (Auth0, Clerk, Cognito, Firebase, NextAuth, SSO). Needed only when `customer_id` is sent. Provide exactly one of `x-auth-token`, `x-external-auth`, or `x-idp-token`.
         *
         * Format: `<base64url(JSON)>.<base64url(HMAC-SHA256(JSON))>` where the JSON is `{ "external_id": "...", "iat": <unix>, "exp": <unix> }` and the HMAC is keyed on the store's signing secret. Claim lifetime capped at 300 seconds.
         *
         */
        xExternalAuth?: string,
        /**
         * A raw token from the store's own identity provider (e.g. a Firebase ID token). Needed only when `customer_id` is sent. Verification is fail-closed: if the verifier rejects the token or is unreachable, the request is unauthenticated (`401`). Provide exactly one of `x-auth-token`, `x-external-auth`, or `x-idp-token`.
         *
         */
        xIdpToken?: string,
    }): CancelablePromise<{
        requested: boolean;
    }> {
        return this.httpRequest.request({
            method: 'POST',
            url: '/v1/variants/{id}/notify-when-available',
            path: {
                'id': id,
            },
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
                404: `The variant is not sold online by this store (\`not_found\`), or the store cannot send back-in-stock messages (\`not_available\`).`,
                409: `The variant is in stock (\`in_stock\`).`,
                429: `Too many requests. Three distinct \`429\` codes: \`rate_limited\` (an abuse throttle — too many requests too fast; carries an \`X-RateLimit-Scope: abuse\` header and is NOT counted against your monthly quota), \`guest_limit_reached\` (the same per-address throttle, answered to a guest, a request with no shopper credential, whose per-address hourly budget at this store is lower than a signed-in shopper's) and \`quota_exceeded\` (your plan's monthly request allowance is reached).
                \`guest_limit_reached\` carries \`details\`: \`scope\` is \`guest\`, \`bucket\` is \`browse\`, \`limit\` is the guest budget, \`window_seconds\` is \`3600\`, \`remaining\` is \`0\`, \`reset\` and \`retry_after\` say when the hour ends, \`signed_in_limit\` is the signed-in shopper's budget and \`sign_in_raises_limit\` is \`true\`. A storefront shows its sign-in prompt for this code. A signed-in shopper, and a guest whose budget is not lower than the signed-in one, get \`rate_limited\`.
                On a throttle refusal (\`rate_limited\`, \`guest_limit_reached\`) \`X-RateLimit-Limit\`, \`X-RateLimit-Remaining\` and \`X-RateLimit-Reset\` describe the window that refused the request (the hour, the day or the per-address hour) and \`Retry-After\` is the time until it ends. On \`quota_exceeded\` they describe the monthly allowance.`,
                500: `Internal server error. A 5xx response never carries \`details\`.`,
            },
        });
    }
    /**
     * Record a guest's contact details at checkout
     * Records the email address a guest enters at the first step of checkout, with the cart they are buying and
     * whether they agreed to hear from the store. The store uses it to follow up when the checkout is left
     * unfinished: a `checkout.abandoned` event carrying the address is emitted after the store's waiting period,
     * and, when `marketing_consent` is `true`, the store can send the shopper one reminder email containing a link
     * back to their cart.
     *
     * Send the cart as `cart_id` (the cart's `X-Session-Id`) or as `lines`. Calling again for the same address and
     * cart updates the one record, so the storefront can call it each time the details change. The response is the
     * same for a new and a repeated record.
     *
     * `marketing_consent` is required and must be exactly what the shopper chose: an unticked box is `false`.
     * A box that is ticked in advance is not consent. A later call with `false` withdraws it.
     *
     * `recovery_url` is the storefront page the reminder link opens, and must be on one of the store's own storefront
     * addresses (`https`, no port; a test key may also use `http` and `localhost`). Any other address is refused with
     * `400` (`recovery_url_not_allowed`). The reminder appends a `cart_recovery` query parameter to it; pass that value
     * to `POST /v1/cart/checkout-recover` to restore the cart.
     *
     * **Auth / key type:** publishable key (`tybrite_pk_*`) or secret key (`tybrite_sk_*`). No customer credential
     * is needed. Test keys write test records, which never send email.
     *
     * **Rate limits:** 60 requests per hour per IP address and 20 per hour per email address, each within one store.
     *
     * @returns any The details are recorded, or were already recorded.
     * @throws ApiError
     */
    public captureCheckoutContact({
        requestBody,
    }: {
        requestBody: {
            /**
             * The guest's email address. Stored lower-cased.
             */
            email: string;
            /**
             * The guest's name, used to greet them in the reminder.
             */
            name?: string;
            /**
             * The cart's session id (the `X-Session-Id` the storefront uses for cart calls). Its current items are recorded. Send this or `lines`.
             */
            cart_id?: string;
            /**
             * The items being bought, when the storefront holds the cart itself. Send this or `cart_id`. Variants the store does not sell online are dropped.
             */
            lines?: Array<{
                variant_id: string;
                quantity: number;
            }>;
            /**
             * Whether the shopper ticked the box agreeing to hear from the store. Without `true` no reminder is sent.
             */
            marketing_consent: boolean;
            /**
             * The storefront page the reminder link opens. Must be on one of the store's own storefront addresses.
             */
            recovery_url: string;
        },
    }): CancelablePromise<{
        /**
         * Identifies the record. The same for every call for this address and cart.
         */
        capture_id: string;
    }> {
        return this.httpRequest.request({
            method: 'POST',
            url: '/v1/cart/checkout-contact',
            body: requestBody,
            mediaType: 'application/json',
            errors: {
                400: `The request is not valid. \`code\` is \`invalid_request\`, \`cart_empty\` (none of the items are sold by the
                store), or \`recovery_url_not_allowed\`.
                `,
                401: `Authentication failed. \`unauthorized\` means the API key is missing or invalid, or the \`x-auth-token\` header is absent. \`invalid_token\` means the \`x-auth-token\` is not a valid sign-in token for this store and environment: expired, revoked, issued by another store, or malformed. A storefront refreshes the session once with \`POST /v1/auth/refresh\` and treats the shopper as signed out if that fails.`,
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
     * Restore the cart behind a recovery link
     * Returns the items of the cart a reminder email linked to, priced from the store's current catalogue. Pass the
     * `cart_recovery` query parameter of the page the shopper arrived on as `token`. The storefront re-adds the
     * returned items with `POST /v1/cart/items`.
     *
     * The token is the only credential. A token that is unknown, expired (30 days) or issued to another store
     * answers the same `404`. The response carries no email address or name.
     *
     * **Auth / key type:** publishable key (`tybrite_pk_*`) or secret key (`tybrite_sk_*`). Test keys read test records.
     *
     * **Rate limits:** 60 requests per hour per IP address, within one store.
     *
     * @returns any The cart's items.
     * @throws ApiError
     */
    public recoverCheckoutCart({
        requestBody,
    }: {
        requestBody: {
            /**
             * The `cart_recovery` value from the reminder link.
             */
            token: string;
        },
    }): CancelablePromise<{
        lines: Array<{
            variant_id?: string;
            product_id?: string;
            name?: string;
            /**
             * The variant's name, or null when the product has a single variant.
             */
            variant_name?: string | null;
            sku?: string | null;
            /**
             * The quantity in the original cart.
             */
            quantity?: number;
            /**
             * The current price of one unit.
             */
            unit_price?: number;
            image_url?: string | null;
            /**
             * Whether the store can supply `quantity` now.
             */
            available?: boolean;
        }>;
    }> {
        return this.httpRequest.request({
            method: 'POST',
            url: '/v1/cart/checkout-recover',
            body: requestBody,
            mediaType: 'application/json',
            errors: {
                400: `Invalid request - malformed data or missing required fields`,
                401: `Authentication failed. \`unauthorized\` means the API key is missing or invalid, or the \`x-auth-token\` header is absent. \`invalid_token\` means the \`x-auth-token\` is not a valid sign-in token for this store and environment: expired, revoked, issued by another store, or malformed. A storefront refreshes the session once with \`POST /v1/auth/refresh\` and treats the shopper as signed out if that fails.`,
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
