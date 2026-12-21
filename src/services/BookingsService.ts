/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { Booking } from '../models/Booking';
import type { BookingPlaceRequest } from '../models/BookingPlaceRequest';
import type { CustomerPass } from '../models/CustomerPass';
import type { ServiceResource } from '../models/ServiceResource';
import type { ServiceSlot } from '../models/ServiceSlot';
import type { CancelablePromise } from '../core/CancelablePromise';
import type { BaseHttpRequest } from '../core/BaseHttpRequest';
export class BookingsService {
    constructor(public readonly httpRequest: BaseHttpRequest) {}
    /**
     * List open times for a service
     * Returns the start times a shopper can book for one option of a service, from `from` to `to` (at most 31 days).
     * A time is open when a provider who delivers the option is working, is not on time off, the store is open (for a
     * service delivered at the store), and the whole service plus its setup and clean-up time fits without touching
     * another booking. The store's lead time and booking horizon apply.
     *
     * For a class (more than one place per time) each time carries `seats_left`. `price` is the price for that time
     * and provider in major units: the option's price, adjusted for the provider according to the store's provider
     * pricing setting.
     *
     * Times are computed when asked and are never cached. Accessible with publishable and secret keys.
     *
     * @returns any Open times, ordered by start time.
     * @throws ApiError
     */
    public getServiceAvailability({
        productId,
        variantId,
        from,
        to,
        resourceId,
        locationId,
    }: {
        /**
         * The service product.
         */
        productId: string,
        /**
         * The option of the service (for example a length). Must belong to `product_id`.
         */
        variantId: string,
        /**
         * Start of the window (ISO 8601).
         */
        from: string,
        /**
         * End of the window (ISO 8601), at most 31 days after `from`.
         */
        to: string,
        /**
         * Only this provider's times (from `GET /v1/services/{product_id}/resources`).
         */
        resourceId?: string,
        /**
         * Only times at this location.
         */
        locationId?: string,
    }): CancelablePromise<{
        data: Array<ServiceSlot>;
        product_id: string;
        variant_id: string;
        from: string;
        to: string;
    }> {
        return this.httpRequest.request({
            method: 'GET',
            url: '/v1/services/{product_id}/availability',
            path: {
                'product_id': productId,
            },
            query: {
                'variant_id': variantId,
                'from': from,
                'to': to,
                'resource_id': resourceId,
                'location_id': locationId,
            },
            errors: {
                400: `Invalid request - malformed data or missing required fields`,
                401: `Authentication failed - invalid or missing API key`,
                403: `Insufficient permissions - operation requires secret key`,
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
     * List the providers of a service
     * Returns the active staff, rooms or equipment that deliver a service, with the name and photo the store shows to
     * customers. `variant_ids` lists the options a provider delivers; `null` means every option. Pass a provider's
     * `id` as `resource_id` to see only that provider's times or to book them.
     *
     * @returns any Providers, in the store's order.
     * @throws ApiError
     */
    public listServiceResources({
        productId,
    }: {
        productId: string,
    }): CancelablePromise<{
        data: Array<ServiceResource>;
        product_id: string;
    }> {
        return this.httpRequest.request({
            method: 'GET',
            url: '/v1/services/{product_id}/resources',
            path: {
                'product_id': productId,
            },
            errors: {
                400: `Invalid request - malformed data or missing required fields`,
                401: `Authentication failed - invalid or missing API key`,
                403: `Insufficient permissions - operation requires secret key`,
                429: `Too many requests. Three distinct \`429\` codes: \`rate_limited\` (an abuse throttle — too many requests too fast; carries an \`X-RateLimit-Scope: abuse\` header and is NOT counted against your monthly quota), \`guest_limit_reached\` (the same per-address throttle, answered to a guest, a request with no shopper credential, whose per-address hourly budget at this store is lower than a signed-in shopper's) and \`quota_exceeded\` (your plan's monthly request allowance is reached).
                \`guest_limit_reached\` carries \`details\`: \`scope\` is \`guest\`, \`bucket\` is \`browse\`, \`limit\` is the guest budget, \`window_seconds\` is \`3600\`, \`remaining\` is \`0\`, \`reset\` and \`retry_after\` say when the hour ends, \`signed_in_limit\` is the signed-in shopper's budget and \`sign_in_raises_limit\` is \`true\`. A storefront shows its sign-in prompt for this code. A signed-in shopper, and a guest whose budget is not lower than the signed-in one, get \`rate_limited\`.
                On a throttle refusal (\`rate_limited\`, \`guest_limit_reached\`) \`X-RateLimit-Limit\`, \`X-RateLimit-Remaining\` and \`X-RateLimit-Reset\` describe the window that refused the request (the hour, the day or the per-address hour) and \`Retry-After\` is the time until it ends. On \`quota_exceeded\` they describe the monthly allowance.`,
                500: `Internal server error. A 5xx response never carries \`details\`.`,
            },
        });
    }
    /**
     * Hold a time for checkout
     * Holds an open time for a service whose bookings are confirmed instantly, so the shopper can pay for it. The hold
     * lasts the store's hold time (10 minutes unless the store changed it); `hold_expires_at` says when it lapses. Put
     * `hold_id` on the service line of `POST /v1/orders`; the booking is confirmed when the order is paid.
     *
     * A hold is for a signed-in customer (`customer_id` with that customer's credential) or a guest (`contact.email`).
     * A customer or email may have at most three open holds or requests per store. `409 slot_unavailable` means the
     * time is not open; `409 slot_taken` means it was just taken.
     *
     * @returns any The hold.
     * @throws ApiError
     */
    public createBookingHold({
        requestBody,
        xAuthToken,
        xExternalAuth,
        xIdpToken,
    }: {
        requestBody: BookingPlaceRequest,
        /**
         * Customer session access_token from /v1/auth/login or /v1/auth/verify-otp. Provide exactly one of `x-auth-token`, `x-external-auth`, or `x-idp-token` whenever `customer_id` is sent.
         */
        xAuthToken?: string,
        /**
         * Bring-your-own-auth assertion for stores that manage authentication in an external identity provider. Format:
         * `<base64url(JSON)>.<base64url(HMAC-SHA256(JSON))>` where the JSON is `{ "external_id": "...", "iat": <unix>, "exp": <unix> }`
         * and the HMAC is keyed on the store's signing secret. Claim lifetime capped at 300 seconds.
         *
         */
        xExternalAuth?: string,
        /**
         * A raw token from the store's own identity provider, verified by the store's configured Auth verifier (fail-closed).
         */
        xIdpToken?: string,
    }): CancelablePromise<(Booking & {
        /**
         * The id to send as `booking_hold_id` on the order line. Same as `id`.
         */
        hold_id: string;
    })> {
        return this.httpRequest.request({
            method: 'POST',
            url: '/v1/bookings/holds',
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
                403: `Insufficient permissions - operation requires secret key`,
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
     * Ask for a time
     * Asks for a time for a service the store confirms by hand. The time is kept for the customer until the store
     * answers or the answer-by time (`hold_expires_at`) passes. A request is not paid through checkout. Same body and
     * limits as `POST /v1/bookings/holds`.
     *
     * @returns Booking The request, with status `requested`.
     * @throws ApiError
     */
    public createBookingRequest({
        requestBody,
        xAuthToken,
        xExternalAuth,
        xIdpToken,
    }: {
        requestBody: BookingPlaceRequest,
        /**
         * Customer session access_token from /v1/auth/login or /v1/auth/verify-otp. Provide exactly one of `x-auth-token`, `x-external-auth`, or `x-idp-token` whenever `customer_id` is sent.
         */
        xAuthToken?: string,
        /**
         * Bring-your-own-auth assertion for stores that manage authentication in an external identity provider. Format:
         * `<base64url(JSON)>.<base64url(HMAC-SHA256(JSON))>` where the JSON is `{ "external_id": "...", "iat": <unix>, "exp": <unix> }`
         * and the HMAC is keyed on the store's signing secret. Claim lifetime capped at 300 seconds.
         *
         */
        xExternalAuth?: string,
        /**
         * A raw token from the store's own identity provider, verified by the store's configured Auth verifier (fail-closed).
         */
        xIdpToken?: string,
    }): CancelablePromise<Booking> {
        return this.httpRequest.request({
            method: 'POST',
            url: '/v1/bookings/requests',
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
                403: `Insufficient permissions - operation requires secret key`,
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
     * List a customer's bookings
     * Lists the signed-in customer's bookings in this store and in the key's environment, newest start last
     * (`when=past`: newest first). Requires the customer's credential for `customer_id`.
     *
     * @returns any The customer's bookings.
     * @throws ApiError
     */
    public listCustomerBookings({
        customerId,
        xAuthToken,
        xExternalAuth,
        xIdpToken,
        status,
        when,
        limit = 50,
        offset,
    }: {
        customerId: string,
        /**
         * Customer session access_token from /v1/auth/login or /v1/auth/verify-otp. Provide exactly one of `x-auth-token`, `x-external-auth`, or `x-idp-token` whenever `customer_id` is sent.
         */
        xAuthToken?: string,
        /**
         * Bring-your-own-auth assertion for stores that manage authentication in an external identity provider. Format:
         * `<base64url(JSON)>.<base64url(HMAC-SHA256(JSON))>` where the JSON is `{ "external_id": "...", "iat": <unix>, "exp": <unix> }`
         * and the HMAC is keyed on the store's signing secret. Claim lifetime capped at 300 seconds.
         *
         */
        xExternalAuth?: string,
        /**
         * A raw token from the store's own identity provider, verified by the store's configured Auth verifier (fail-closed).
         */
        xIdpToken?: string,
        /**
         * One or more statuses, comma-separated (`requested`, `held`, `confirmed`, `checked_in`, `completed`, `cancelled`, `declined`, `no_show`, `expired`).
         */
        status?: string,
        when?: 'upcoming' | 'past',
        limit?: number,
        offset?: number,
    }): CancelablePromise<{
        data: Array<Booking>;
        total?: number | null;
        limit: number;
        offset: number;
    }> {
        return this.httpRequest.request({
            method: 'GET',
            url: '/v1/bookings',
            headers: {
                'x-auth-token': xAuthToken,
                'x-external-auth': xExternalAuth,
                'x-idp-token': xIdpToken,
            },
            query: {
                'customer_id': customerId,
                'status': status,
                'when': when,
                'limit': limit,
                'offset': offset,
            },
            errors: {
                400: `Invalid request - malformed data or missing required fields`,
                401: `Authentication failed. \`unauthorized\` means the API key is missing or invalid, or the \`x-auth-token\` header is absent. \`invalid_token\` means the \`x-auth-token\` is not a valid sign-in token for this store and environment: expired, revoked, issued by another store, or malformed. A storefront refreshes the session once with \`POST /v1/auth/refresh\` and treats the shopper as signed out if that fails.`,
                403: `Insufficient permissions for this key. A GC Connect key that was not granted the operation's scope (for example \`agent:read\` or \`orders:write\`) receives \`insufficient_scope\`, and the message names the scope. A request that needs a secret key (a publishable key on a write, whatever scopes it holds), or a marketplace operator key calling a single-store operation, receives \`forbidden\`. A store whose plan does not include the feature the route belongs to receives \`feature_not_available\`, whatever the key. A publishable key limited to the products that carry any of its tags receives \`out_of_scope\` for a product, variant, promotion, review or quote line outside its slice, and \`endpoint_not_allowed\` on a route that has no slice behaviour. A request that identifies a customer (\`x-auth-token\`, \`x-external-auth\` or \`x-idp-token\`) whose account has been closed receives \`account_closed\`.`,
                429: `Too many requests. Three distinct \`429\` codes: \`rate_limited\` (an abuse throttle — too many requests too fast; carries an \`X-RateLimit-Scope: abuse\` header and is NOT counted against your monthly quota), \`guest_limit_reached\` (the same per-address throttle, answered to a guest, a request with no shopper credential, whose per-address hourly budget at this store is lower than a signed-in shopper's) and \`quota_exceeded\` (your plan's monthly request allowance is reached).
                \`guest_limit_reached\` carries \`details\`: \`scope\` is \`guest\`, \`bucket\` is \`browse\`, \`limit\` is the guest budget, \`window_seconds\` is \`3600\`, \`remaining\` is \`0\`, \`reset\` and \`retry_after\` say when the hour ends, \`signed_in_limit\` is the signed-in shopper's budget and \`sign_in_raises_limit\` is \`true\`. A storefront shows its sign-in prompt for this code. A signed-in shopper, and a guest whose budget is not lower than the signed-in one, get \`rate_limited\`.
                On a throttle refusal (\`rate_limited\`, \`guest_limit_reached\`) \`X-RateLimit-Limit\`, \`X-RateLimit-Remaining\` and \`X-RateLimit-Reset\` describe the window that refused the request (the hour, the day or the per-address hour) and \`Retry-After\` is the time until it ends. On \`quota_exceeded\` they describe the monthly allowance.`,
                500: `Internal server error. A 5xx response never carries \`details\`.`,
            },
        });
    }
    /**
     * List a customer's passes
     * Lists the signed-in customer's passes in this store and in the key's environment, newest first. A pass is a number of
     * sessions bought as a product and spent on bookings of the services it names, one session per place; each pass carries its
     * sessions left and its expiry. `state=active` (the default) lists only passes with sessions that can still be spent;
     * `state=all` also lists passes that are used up, expired or ended by a refund. Requires the customer's credential for
     * `customer_id`.
     *
     * @returns any The customer's passes. `total` is set for `state=all` and null for `state=active`.
     * @throws ApiError
     */
    public listCustomerPasses({
        customerId,
        xAuthToken,
        xExternalAuth,
        xIdpToken,
        state = 'active',
        limit = 50,
        offset,
    }: {
        customerId: string,
        /**
         * Customer session access_token from /v1/auth/login or /v1/auth/verify-otp. Provide exactly one of `x-auth-token`, `x-external-auth`, or `x-idp-token` whenever `customer_id` is sent.
         */
        xAuthToken?: string,
        /**
         * Bring-your-own-auth assertion for stores that manage authentication in an external identity provider. Format:
         * `<base64url(JSON)>.<base64url(HMAC-SHA256(JSON))>` where the JSON is `{ "external_id": "...", "iat": <unix>, "exp": <unix> }`
         * and the HMAC is keyed on the store's signing secret. Claim lifetime capped at 300 seconds.
         *
         */
        xExternalAuth?: string,
        /**
         * A raw token from the store's own identity provider, verified by the store's configured Auth verifier (fail-closed).
         */
        xIdpToken?: string,
        state?: 'active' | 'all',
        limit?: number,
        offset?: number,
    }): CancelablePromise<{
        data: Array<CustomerPass>;
        total?: number | null;
        limit: number;
        offset: number;
    }> {
        return this.httpRequest.request({
            method: 'GET',
            url: '/v1/bookings/passes',
            headers: {
                'x-auth-token': xAuthToken,
                'x-external-auth': xExternalAuth,
                'x-idp-token': xIdpToken,
            },
            query: {
                'customer_id': customerId,
                'state': state,
                'limit': limit,
                'offset': offset,
            },
            errors: {
                400: `Invalid request - malformed data or missing required fields`,
                401: `Authentication failed. \`unauthorized\` means the API key is missing or invalid, or the \`x-auth-token\` header is absent. \`invalid_token\` means the \`x-auth-token\` is not a valid sign-in token for this store and environment: expired, revoked, issued by another store, or malformed. A storefront refreshes the session once with \`POST /v1/auth/refresh\` and treats the shopper as signed out if that fails.`,
                403: `Insufficient permissions for this key. A GC Connect key that was not granted the operation's scope (for example \`agent:read\` or \`orders:write\`) receives \`insufficient_scope\`, and the message names the scope. A request that needs a secret key (a publishable key on a write, whatever scopes it holds), or a marketplace operator key calling a single-store operation, receives \`forbidden\`. A store whose plan does not include the feature the route belongs to receives \`feature_not_available\`, whatever the key. A publishable key limited to the products that carry any of its tags receives \`out_of_scope\` for a product, variant, promotion, review or quote line outside its slice, and \`endpoint_not_allowed\` on a route that has no slice behaviour. A request that identifies a customer (\`x-auth-token\`, \`x-external-auth\` or \`x-idp-token\`) whose account has been closed receives \`account_closed\`.`,
                429: `Too many requests. Three distinct \`429\` codes: \`rate_limited\` (an abuse throttle — too many requests too fast; carries an \`X-RateLimit-Scope: abuse\` header and is NOT counted against your monthly quota), \`guest_limit_reached\` (the same per-address throttle, answered to a guest, a request with no shopper credential, whose per-address hourly budget at this store is lower than a signed-in shopper's) and \`quota_exceeded\` (your plan's monthly request allowance is reached).
                \`guest_limit_reached\` carries \`details\`: \`scope\` is \`guest\`, \`bucket\` is \`browse\`, \`limit\` is the guest budget, \`window_seconds\` is \`3600\`, \`remaining\` is \`0\`, \`reset\` and \`retry_after\` say when the hour ends, \`signed_in_limit\` is the signed-in shopper's budget and \`sign_in_raises_limit\` is \`true\`. A storefront shows its sign-in prompt for this code. A signed-in shopper, and a guest whose budget is not lower than the signed-in one, get \`rate_limited\`.
                On a throttle refusal (\`rate_limited\`, \`guest_limit_reached\`) \`X-RateLimit-Limit\`, \`X-RateLimit-Remaining\` and \`X-RateLimit-Reset\` describe the window that refused the request (the hour, the day or the per-address hour) and \`Retry-After\` is the time until it ends. On \`quota_exceeded\` they describe the monthly allowance.`,
                500: `Internal server error. A 5xx response never carries \`details\`.`,
            },
        });
    }
    /**
     * Get one of a customer's bookings
     * Returns one booking of the signed-in customer. Requires the customer's credential for `customer_id`.
     * @returns Booking The booking.
     * @throws ApiError
     */
    public getCustomerBooking({
        id,
        customerId,
        xAuthToken,
        xExternalAuth,
        xIdpToken,
    }: {
        id: string,
        customerId: string,
        /**
         * Customer session access_token from /v1/auth/login or /v1/auth/verify-otp. Provide exactly one of `x-auth-token`, `x-external-auth`, or `x-idp-token` whenever `customer_id` is sent.
         */
        xAuthToken?: string,
        /**
         * Bring-your-own-auth assertion for stores that manage authentication in an external identity provider. Format:
         * `<base64url(JSON)>.<base64url(HMAC-SHA256(JSON))>` where the JSON is `{ "external_id": "...", "iat": <unix>, "exp": <unix> }`
         * and the HMAC is keyed on the store's signing secret. Claim lifetime capped at 300 seconds.
         *
         */
        xExternalAuth?: string,
        /**
         * A raw token from the store's own identity provider, verified by the store's configured Auth verifier (fail-closed).
         */
        xIdpToken?: string,
    }): CancelablePromise<Booking> {
        return this.httpRequest.request({
            method: 'GET',
            url: '/v1/bookings/{id}',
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
                403: `Insufficient permissions for this key. A GC Connect key that was not granted the operation's scope (for example \`agent:read\` or \`orders:write\`) receives \`insufficient_scope\`, and the message names the scope. A request that needs a secret key (a publishable key on a write, whatever scopes it holds), or a marketplace operator key calling a single-store operation, receives \`forbidden\`. A store whose plan does not include the feature the route belongs to receives \`feature_not_available\`, whatever the key. A publishable key limited to the products that carry any of its tags receives \`out_of_scope\` for a product, variant, promotion, review or quote line outside its slice, and \`endpoint_not_allowed\` on a route that has no slice behaviour. A request that identifies a customer (\`x-auth-token\`, \`x-external-auth\` or \`x-idp-token\`) whose account has been closed receives \`account_closed\`.`,
                404: `Resource not found`,
                500: `Internal server error. A 5xx response never carries \`details\`.`,
            },
        });
    }
    /**
     * Move a booking
     * Moves the signed-in customer's booking to another open time, within the policy in force when it was booked:
     * moves close `reschedule_until_hours` before the start (`409 reschedule_window_closed`) and at most
     * `max_reschedules` moves are allowed (`409 reschedule_limit`). Only a requested or confirmed booking moves.
     *
     * @returns Booking The moved booking (same id).
     * @throws ApiError
     */
    public rescheduleCustomerBooking({
        id,
        requestBody,
        xAuthToken,
        xExternalAuth,
        xIdpToken,
    }: {
        id: string,
        requestBody: {
            customer_id: string;
            /**
             * The new start, one of the open times.
             */
            starts_at: string;
            /**
             * Another provider; omit to keep the current one.
             */
            resource_id?: string;
        },
        /**
         * Customer session access_token from /v1/auth/login or /v1/auth/verify-otp. Provide exactly one of `x-auth-token`, `x-external-auth`, or `x-idp-token` whenever `customer_id` is sent.
         */
        xAuthToken?: string,
        /**
         * Bring-your-own-auth assertion for stores that manage authentication in an external identity provider. Format:
         * `<base64url(JSON)>.<base64url(HMAC-SHA256(JSON))>` where the JSON is `{ "external_id": "...", "iat": <unix>, "exp": <unix> }`
         * and the HMAC is keyed on the store's signing secret. Claim lifetime capped at 300 seconds.
         *
         */
        xExternalAuth?: string,
        /**
         * A raw token from the store's own identity provider, verified by the store's configured Auth verifier (fail-closed).
         */
        xIdpToken?: string,
    }): CancelablePromise<Booking> {
        return this.httpRequest.request({
            method: 'POST',
            url: '/v1/bookings/{id}/reschedule',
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
                403: `Insufficient permissions for this key. A GC Connect key that was not granted the operation's scope (for example \`agent:read\` or \`orders:write\`) receives \`insufficient_scope\`, and the message names the scope. A request that needs a secret key (a publishable key on a write, whatever scopes it holds), or a marketplace operator key calling a single-store operation, receives \`forbidden\`. A store whose plan does not include the feature the route belongs to receives \`feature_not_available\`, whatever the key. A publishable key limited to the products that carry any of its tags receives \`out_of_scope\` for a product, variant, promotion, review or quote line outside its slice, and \`endpoint_not_allowed\` on a route that has no slice behaviour. A request that identifies a customer (\`x-auth-token\`, \`x-external-auth\` or \`x-idp-token\`) whose account has been closed receives \`account_closed\`.`,
                404: `Resource not found`,
                409: `Conflict — the request could not be completed because it conflicts with the current state of a resource.
                Common causes:
                - Email already registered to another customer at this store
                - Item already exists in wishlist
                - Idempotency-Key reused with a different request body
                `,
                500: `Internal server error. A 5xx response never carries \`details\`.`,
            },
        });
    }
    /**
     * Cancel a booking
     * Cancels the signed-in customer's booking before it starts. Inside the free window (`free_until_hours` before the
     * start) nothing is charged; later, the store's late fee (`late_fee_percent` of the price) is kept. The response
     * states the outcome in major units: `fee_amount`, `refund_amount` (what was paid less the fee) and
     * `fee_outstanding` (the part of the fee not covered by what was paid).
     *
     * @returns any The cancelled booking and its outcome.
     * @throws ApiError
     */
    public cancelCustomerBooking({
        id,
        requestBody,
        xAuthToken,
        xExternalAuth,
        xIdpToken,
    }: {
        id: string,
        requestBody: {
            customer_id: string;
            reason?: string;
        },
        /**
         * Customer session access_token from /v1/auth/login or /v1/auth/verify-otp. Provide exactly one of `x-auth-token`, `x-external-auth`, or `x-idp-token` whenever `customer_id` is sent.
         */
        xAuthToken?: string,
        /**
         * Bring-your-own-auth assertion for stores that manage authentication in an external identity provider. Format:
         * `<base64url(JSON)>.<base64url(HMAC-SHA256(JSON))>` where the JSON is `{ "external_id": "...", "iat": <unix>, "exp": <unix> }`
         * and the HMAC is keyed on the store's signing secret. Claim lifetime capped at 300 seconds.
         *
         */
        xExternalAuth?: string,
        /**
         * A raw token from the store's own identity provider, verified by the store's configured Auth verifier (fail-closed).
         */
        xIdpToken?: string,
    }): CancelablePromise<(Booking & {
        fee_percent?: number | null;
    })> {
        return this.httpRequest.request({
            method: 'POST',
            url: '/v1/bookings/{id}/cancel',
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
                403: `Insufficient permissions for this key. A GC Connect key that was not granted the operation's scope (for example \`agent:read\` or \`orders:write\`) receives \`insufficient_scope\`, and the message names the scope. A request that needs a secret key (a publishable key on a write, whatever scopes it holds), or a marketplace operator key calling a single-store operation, receives \`forbidden\`. A store whose plan does not include the feature the route belongs to receives \`feature_not_available\`, whatever the key. A publishable key limited to the products that carry any of its tags receives \`out_of_scope\` for a product, variant, promotion, review or quote line outside its slice, and \`endpoint_not_allowed\` on a route that has no slice behaviour. A request that identifies a customer (\`x-auth-token\`, \`x-external-auth\` or \`x-idp-token\`) whose account has been closed receives \`account_closed\`.`,
                404: `Resource not found`,
                409: `Conflict — the request could not be completed because it conflicts with the current state of a resource.
                Common causes:
                - Email already registered to another customer at this store
                - Item already exists in wishlist
                - Idempotency-Key reused with a different request body
                `,
                500: `Internal server error. A 5xx response never carries \`details\`.`,
            },
        });
    }
}
