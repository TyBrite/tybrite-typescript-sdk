/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { B2bApprovalDecisionResponse } from '../models/B2bApprovalDecisionResponse';
import type { B2bApprovalListResponse } from '../models/B2bApprovalListResponse';
import type { B2bDirectOrderResponse } from '../models/B2bDirectOrderResponse';
import type { B2bInvoice } from '../models/B2bInvoice';
import type { B2bInvoicePaymentResponse } from '../models/B2bInvoicePaymentResponse';
import type { B2bPurchaseOrder } from '../models/B2bPurchaseOrder';
import type { B2bQuote } from '../models/B2bQuote';
import type { B2bRfq } from '../models/B2bRfq';
import type { CancelablePromise } from '../core/CancelablePromise';
import type { BaseHttpRequest } from '../core/BaseHttpRequest';
export class B2BService {
    constructor(public readonly httpRequest: BaseHttpRequest) {}
    /**
     * List your requests for quote
     * Returns the buyer's own requests for quote (RFQs), newest first. Returns the 100 most recent records; older
     * records are not returned and the list is not paginated. Requires
     * the buyer's session token (x-auth-token or x-external-auth) alongside the API key.
     *
     * @returns any RFQs retrieved
     * @throws ApiError
     */
    public listRfqs({
        xAuthToken,
        xExternalAuth,
        xIdpToken,
    }: {
        /**
         * Buyer session token (GC-native). Provide this or x-external-auth.
         */
        xAuthToken?: string,
        /**
         * Bring-your-own-auth assertion identifying the buyer. Provide this or x-auth-token.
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
        data?: Array<B2bRfq>;
    }> {
        return this.httpRequest.request({
            method: 'GET',
            url: '/v1/b2b/rfqs',
            headers: {
                'x-auth-token': xAuthToken,
                'x-external-auth': xExternalAuth,
                'x-idp-token': xIdpToken,
            },
            errors: {
                401: `Missing or invalid API key, or a missing or invalid buyer credential (x-auth-token, x-external-auth or x-idp-token).`,
                402: `The store's subscription is not active, or the store is deactivated. Every API-keyed request for that store answers \`402\` with \`subscription_expired\` until the subscription is renewed.`,
                403: `No B2B buyer account for this customer on this store (\`forbidden\`). A buyer whose account has been closed receives \`account_closed\`.`,
                500: `Internal server error. A 5xx response never carries \`details\`.`,
            },
        });
    }
    /**
     * Request a quote
     * Creates a request for quote for the given line items. The supplier prices it
     * into a quote you can later accept. Requires an Idempotency-Key header.
     *
     * @returns any RFQ created
     * @throws ApiError
     */
    public createRfq({
        idempotencyKey,
        requestBody,
        xAuthToken,
        xExternalAuth,
        xIdpToken,
    }: {
        /**
         * A unique key so a retried create is not duplicated.
         */
        idempotencyKey: string,
        requestBody: {
            /**
             * The items to be quoted.
             */
            line_items: Array<{
                variant_id: string;
                quantity: number;
                note?: string;
            }>;
            note?: string;
            expires_at?: string;
        },
        /**
         * Buyer session token (GC-native). Provide this or x-external-auth.
         */
        xAuthToken?: string,
        /**
         * Bring-your-own-auth assertion identifying the buyer. Provide this or x-auth-token.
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
        data?: B2bRfq;
    }> {
        return this.httpRequest.request({
            method: 'POST',
            url: '/v1/b2b/rfqs',
            headers: {
                'x-auth-token': xAuthToken,
                'x-external-auth': xExternalAuth,
                'x-idp-token': xIdpToken,
                'Idempotency-Key': idempotencyKey,
            },
            body: requestBody,
            mediaType: 'application/json',
            errors: {
                400: `Invalid request - malformed data or missing required fields`,
                401: `Authentication failed - invalid or missing API key`,
                402: `The store's subscription is not active, or the store is deactivated. Every API-keyed request for that store answers \`402\` with \`subscription_expired\` until the subscription is renewed.`,
                403: `Insufficient permissions for this key. A GC Connect key that was not granted the operation's scope (for example \`agent:read\` or \`orders:write\`) receives \`insufficient_scope\`, and the message names the scope. A request that needs a secret key (a publishable key on a write, whatever scopes it holds), or a marketplace operator key calling a single-store operation, receives \`forbidden\`. A store whose plan does not include the feature the route belongs to receives \`feature_not_available\`, whatever the key. A publishable key limited to the products that carry any of its tags receives \`out_of_scope\` for a product, variant, promotion, review or quote line outside its slice, and \`endpoint_not_allowed\` on a route that has no slice behaviour. A request that identifies a customer (\`x-auth-token\`, \`x-external-auth\` or \`x-idp-token\`) whose account has been closed receives \`account_closed\`.`,
                500: `Internal server error. A 5xx response never carries \`details\`.`,
            },
        });
    }
    /**
     * Get one of your RFQs
     * @returns any RFQ retrieved
     * @throws ApiError
     */
    public getRfq({
        id,
        xAuthToken,
        xExternalAuth,
        xIdpToken,
    }: {
        id: string,
        /**
         * Buyer session token (GC-native). Provide this or x-external-auth.
         */
        xAuthToken?: string,
        /**
         * Bring-your-own-auth assertion identifying the buyer. Provide this or x-auth-token.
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
        data?: B2bRfq;
    }> {
        return this.httpRequest.request({
            method: 'GET',
            url: '/v1/b2b/rfqs/{id}',
            path: {
                'id': id,
            },
            headers: {
                'x-auth-token': xAuthToken,
                'x-external-auth': xExternalAuth,
                'x-idp-token': xIdpToken,
            },
            errors: {
                401: `Missing or invalid API key, or a missing or invalid buyer credential (x-auth-token, x-external-auth or x-idp-token).`,
                402: `The store's subscription is not active, or the store is deactivated. Every API-keyed request for that store answers \`402\` with \`subscription_expired\` until the subscription is renewed.`,
                403: `No B2B buyer account for this customer on this store (\`forbidden\`). A GC Connect key without the operation's scope receives \`insufficient_scope\`. A buyer whose account has been closed receives \`account_closed\`.`,
                404: `Resource not found`,
                500: `Internal server error. A 5xx response never carries \`details\`.`,
            },
        });
    }
    /**
     * Get a quote addressed to you
     * @returns any Quote retrieved
     * @throws ApiError
     */
    public getQuote({
        id,
        xAuthToken,
        xExternalAuth,
        xIdpToken,
    }: {
        id: string,
        /**
         * Buyer session token (GC-native). Provide this or x-external-auth.
         */
        xAuthToken?: string,
        /**
         * Bring-your-own-auth assertion identifying the buyer. Provide this or x-auth-token.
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
        data?: B2bQuote;
    }> {
        return this.httpRequest.request({
            method: 'GET',
            url: '/v1/b2b/quotes/{id}',
            path: {
                'id': id,
            },
            headers: {
                'x-auth-token': xAuthToken,
                'x-external-auth': xExternalAuth,
                'x-idp-token': xIdpToken,
            },
            errors: {
                401: `Missing or invalid API key, or a missing or invalid buyer credential (x-auth-token, x-external-auth or x-idp-token).`,
                402: `The store's subscription is not active, or the store is deactivated. Every API-keyed request for that store answers \`402\` with \`subscription_expired\` until the subscription is renewed.`,
                403: `No B2B buyer account for this customer on this store (\`forbidden\`). A GC Connect key without the operation's scope receives \`insufficient_scope\`. A buyer whose account has been closed receives \`account_closed\`.`,
                404: `Resource not found`,
                500: `Internal server error. A 5xx response never carries \`details\`.`,
            },
        });
    }
    /**
     * Accept a quote
     * Accepts a sent quote and creates a purchase order from it. The purchase order
     * awaits the supplier's confirmation before an invoice is issued.
     *
     * @returns any Quote accepted and purchase order created. When the quote total reaches the store's approval threshold the response is `{ quote_id, approval_pending: true, approval_id }` and the purchase order is created once the approval is granted.
     * @throws ApiError
     */
    public acceptQuote({
        id,
        xAuthToken,
        xExternalAuth,
        xIdpToken,
    }: {
        id: string,
        /**
         * Buyer session token (GC-native). Provide this or x-external-auth.
         */
        xAuthToken?: string,
        /**
         * Bring-your-own-auth assertion identifying the buyer. Provide this or x-auth-token.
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
        data?: {
            quote_id?: string;
            purchase_order_id?: string;
            po_number?: string;
        };
    }> {
        return this.httpRequest.request({
            method: 'POST',
            url: '/v1/b2b/quotes/{id}/accept',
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
                402: `The store's subscription is not active, or the store is deactivated. Every API-keyed request for that store answers \`402\` with \`subscription_expired\` until the subscription is renewed.`,
                403: `Insufficient permissions for this key. A GC Connect key that was not granted the operation's scope (for example \`agent:read\` or \`orders:write\`) receives \`insufficient_scope\`, and the message names the scope. A request that needs a secret key (a publishable key on a write, whatever scopes it holds), or a marketplace operator key calling a single-store operation, receives \`forbidden\`. A store whose plan does not include the feature the route belongs to receives \`feature_not_available\`, whatever the key. A publishable key limited to the products that carry any of its tags receives \`out_of_scope\` for a product, variant, promotion, review or quote line outside its slice, and \`endpoint_not_allowed\` on a route that has no slice behaviour. A request that identifies a customer (\`x-auth-token\`, \`x-external-auth\` or \`x-idp-token\`) whose account has been closed receives \`account_closed\`.`,
                404: `Resource not found`,
                500: `Internal server error. A 5xx response never carries \`details\`.`,
            },
        });
    }
    /**
     * Reject a quote
     * @returns any Quote rejected
     * @throws ApiError
     */
    public rejectQuote({
        id,
        xAuthToken,
        xExternalAuth,
        xIdpToken,
    }: {
        id: string,
        /**
         * Buyer session token (GC-native). Provide this or x-external-auth.
         */
        xAuthToken?: string,
        /**
         * Bring-your-own-auth assertion identifying the buyer. Provide this or x-auth-token.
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
        data?: {
            quote_id?: string;
            status?: string;
        };
    }> {
        return this.httpRequest.request({
            method: 'POST',
            url: '/v1/b2b/quotes/{id}/reject',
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
                402: `The store's subscription is not active, or the store is deactivated. Every API-keyed request for that store answers \`402\` with \`subscription_expired\` until the subscription is renewed.`,
                403: `Insufficient permissions for this key. A GC Connect key that was not granted the operation's scope (for example \`agent:read\` or \`orders:write\`) receives \`insufficient_scope\`, and the message names the scope. A request that needs a secret key (a publishable key on a write, whatever scopes it holds), or a marketplace operator key calling a single-store operation, receives \`forbidden\`. A store whose plan does not include the feature the route belongs to receives \`feature_not_available\`, whatever the key. A publishable key limited to the products that carry any of its tags receives \`out_of_scope\` for a product, variant, promotion, review or quote line outside its slice, and \`endpoint_not_allowed\` on a route that has no slice behaviour. A request that identifies a customer (\`x-auth-token\`, \`x-external-auth\` or \`x-idp-token\`) whose account has been closed receives \`account_closed\`.`,
                404: `Resource not found`,
                500: `Internal server error. A 5xx response never carries \`details\`.`,
            },
        });
    }
    /**
     * List your purchase orders
     * @returns any Purchase orders retrieved
     * @throws ApiError
     */
    public listPurchaseOrders({
        xAuthToken,
        xExternalAuth,
        xIdpToken,
    }: {
        /**
         * Buyer session token (GC-native). Provide this or x-external-auth.
         */
        xAuthToken?: string,
        /**
         * Bring-your-own-auth assertion identifying the buyer. Provide this or x-auth-token.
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
        data?: Array<B2bPurchaseOrder>;
    }> {
        return this.httpRequest.request({
            method: 'GET',
            url: '/v1/b2b/purchase-orders',
            headers: {
                'x-auth-token': xAuthToken,
                'x-external-auth': xExternalAuth,
                'x-idp-token': xIdpToken,
            },
            errors: {
                401: `Missing or invalid API key, or a missing or invalid buyer credential (x-auth-token, x-external-auth or x-idp-token).`,
                402: `The store's subscription is not active, or the store is deactivated. Every API-keyed request for that store answers \`402\` with \`subscription_expired\` until the subscription is renewed.`,
                403: `No B2B buyer account for this customer on this store (\`forbidden\`). A buyer whose account has been closed receives \`account_closed\`.`,
                500: `Internal server error. A 5xx response never carries \`details\`.`,
            },
        });
    }
    /**
     * Get one of your purchase orders
     * @returns any Purchase order retrieved
     * @throws ApiError
     */
    public getPurchaseOrder({
        id,
        xAuthToken,
        xExternalAuth,
        xIdpToken,
    }: {
        id: string,
        /**
         * Buyer session token (GC-native). Provide this or x-external-auth.
         */
        xAuthToken?: string,
        /**
         * Bring-your-own-auth assertion identifying the buyer. Provide this or x-auth-token.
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
        data?: B2bPurchaseOrder;
    }> {
        return this.httpRequest.request({
            method: 'GET',
            url: '/v1/b2b/purchase-orders/{id}',
            path: {
                'id': id,
            },
            headers: {
                'x-auth-token': xAuthToken,
                'x-external-auth': xExternalAuth,
                'x-idp-token': xIdpToken,
            },
            errors: {
                401: `Missing or invalid API key, or a missing or invalid buyer credential (x-auth-token, x-external-auth or x-idp-token).`,
                402: `The store's subscription is not active, or the store is deactivated. Every API-keyed request for that store answers \`402\` with \`subscription_expired\` until the subscription is renewed.`,
                403: `No B2B buyer account for this customer on this store (\`forbidden\`). A GC Connect key without the operation's scope receives \`insufficient_scope\`. A buyer whose account has been closed receives \`account_closed\`.`,
                404: `Resource not found`,
                500: `Internal server error. A 5xx response never carries \`details\`.`,
            },
        });
    }
    /**
     * List your invoices
     * @returns any Invoices retrieved
     * @throws ApiError
     */
    public listInvoices({
        xAuthToken,
        xExternalAuth,
        xIdpToken,
    }: {
        /**
         * Buyer session token (GC-native). Provide this or x-external-auth.
         */
        xAuthToken?: string,
        /**
         * Bring-your-own-auth assertion identifying the buyer. Provide this or x-auth-token.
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
        data?: Array<B2bInvoice>;
    }> {
        return this.httpRequest.request({
            method: 'GET',
            url: '/v1/b2b/invoices',
            headers: {
                'x-auth-token': xAuthToken,
                'x-external-auth': xExternalAuth,
                'x-idp-token': xIdpToken,
            },
            errors: {
                401: `Missing or invalid API key, or a missing or invalid buyer credential (x-auth-token, x-external-auth or x-idp-token).`,
                402: `The store's subscription is not active, or the store is deactivated. Every API-keyed request for that store answers \`402\` with \`subscription_expired\` until the subscription is renewed.`,
                403: `No B2B buyer account for this customer on this store (\`forbidden\`). A buyer whose account has been closed receives \`account_closed\`.`,
                500: `Internal server error. A 5xx response never carries \`details\`.`,
            },
        });
    }
    /**
     * Get one of your invoices
     * @returns any Invoice retrieved
     * @throws ApiError
     */
    public getInvoice({
        id,
        xAuthToken,
        xExternalAuth,
        xIdpToken,
    }: {
        id: string,
        /**
         * Buyer session token (GC-native). Provide this or x-external-auth.
         */
        xAuthToken?: string,
        /**
         * Bring-your-own-auth assertion identifying the buyer. Provide this or x-auth-token.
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
        data?: B2bInvoice;
    }> {
        return this.httpRequest.request({
            method: 'GET',
            url: '/v1/b2b/invoices/{id}',
            path: {
                'id': id,
            },
            headers: {
                'x-auth-token': xAuthToken,
                'x-external-auth': xExternalAuth,
                'x-idp-token': xIdpToken,
            },
            errors: {
                401: `Missing or invalid API key, or a missing or invalid buyer credential (x-auth-token, x-external-auth or x-idp-token).`,
                402: `The store's subscription is not active, or the store is deactivated. Every API-keyed request for that store answers \`402\` with \`subscription_expired\` until the subscription is renewed.`,
                403: `No B2B buyer account for this customer on this store (\`forbidden\`). A GC Connect key without the operation's scope receives \`insufficient_scope\`. A buyer whose account has been closed receives \`account_closed\`.`,
                404: `Resource not found`,
                500: `Internal server error. A 5xx response never carries \`details\`.`,
            },
        });
    }
    /**
     * Start paying an invoice
     * Opens a payment for one of the buyer's own invoices and returns a hosted payment link. The
     * buyer follows `payment_url` to a page branded as the supplier, which shows the invoice and
     * hands off to one of the supplier's payment providers; no card details are entered on that
     * page.
     *
     * `amount` is optional. Without it the payment is for the whole open balance; with it, any
     * amount from `0.01` up to the open balance, so an invoice can be paid in parts. The currency is
     * the invoice's.
     *
     * The invoice is updated only when the payment provider confirms the money arrived, for exactly
     * the amount and currency of this payment: `amount_paid` rises, the status becomes
     * `partially_paid` or `paid`, and the `b2b.invoice.partially_paid` or `b2b.invoice.paid` event
     * fires. Opening a payment records nothing on the invoice.
     *
     * The link is valid for 24 hours. The `t` value in its fragment is the page's only credential;
     * treat the whole link as a secret and send it only to the buyer. Opening a new payment for the
     * same invoice replaces an earlier link that has not reached a payment provider yet.
     *
     * Requires a secret key and the buyer's identity (exactly one of x-auth-token, x-external-auth or
     * x-idp-token).
     *
     * @returns B2bInvoicePaymentResponse The payment was opened. Follow `payment_url` to pay.
     * @throws ApiError
     */
    public payInvoice({
        id,
        xAuthToken,
        xExternalAuth,
        xIdpToken,
        requestBody,
    }: {
        id: string,
        /**
         * Buyer session token (GC-native). Provide this or x-external-auth.
         */
        xAuthToken?: string,
        /**
         * Bring-your-own-auth assertion identifying the buyer. Provide this or x-auth-token.
         */
        xExternalAuth?: string,
        /**
         * A raw token from the store's own identity provider (e.g. a Firebase ID token). Galactic Core forwards it to the store's configured Auth verifier, which validates it and returns the identity.
         *
         * Verification is fail-closed: if the verifier rejects the token or is unreachable, the request is unauthenticated (`401`). Requires an Auth verifier to be configured for the store. Provide exactly one of `x-auth-token`, `x-external-auth`, or `x-idp-token`.
         *
         */
        xIdpToken?: string,
        requestBody?: {
            /**
             * Amount to pay now, from 0.01 up to the open balance. Omit to pay the whole balance.
             */
            amount?: number;
        },
    }): CancelablePromise<B2bInvoicePaymentResponse> {
        return this.httpRequest.request({
            method: 'POST',
            url: '/v1/b2b/invoices/{id}/pay',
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
                400: `The amount is not a number, is below 0.01, has more than two decimal places, or is more than the open balance.`,
                401: `Authentication failed - invalid or missing API key`,
                402: `The store's subscription is not active, or the store is deactivated. Every API-keyed request for that store answers \`402\` with \`subscription_expired\` until the subscription is renewed.`,
                403: `The key is publishable, or the customer has no wholesale account with this store. A buyer whose account has been closed receives \`account_closed\`.`,
                404: `Resource not found`,
                409: `The invoice is already paid or was voided.`,
                429: `Too many requests. Three distinct \`429\` codes: \`rate_limited\` (an abuse throttle — too many requests too fast; carries an \`X-RateLimit-Scope: abuse\` header and is NOT counted against your monthly quota), \`guest_limit_reached\` (the same per-address throttle, answered to a guest, a request with no shopper credential, whose per-address hourly budget at this store is lower than a signed-in shopper's) and \`quota_exceeded\` (your plan's monthly request allowance is reached).
                \`guest_limit_reached\` carries \`details\`: \`scope\` is \`guest\`, \`bucket\` is \`browse\`, \`limit\` is the guest budget, \`window_seconds\` is \`3600\`, \`remaining\` is \`0\`, \`reset\` and \`retry_after\` say when the hour ends, \`signed_in_limit\` is the signed-in shopper's budget and \`sign_in_raises_limit\` is \`true\`. A storefront shows its sign-in prompt for this code. A signed-in shopper, and a guest whose budget is not lower than the signed-in one, get \`rate_limited\`.
                On a throttle refusal (\`rate_limited\`, \`guest_limit_reached\`) \`X-RateLimit-Limit\`, \`X-RateLimit-Remaining\` and \`X-RateLimit-Reset\` describe the window that refused the request (the hour, the day or the per-address hour) and \`Retry-After\` is the time until it ends. On \`quota_exceeded\` they describe the monthly allowance.`,
                500: `Internal server error. A 5xx response never carries \`details\`.`,
            },
        });
    }
    /**
     * List the approvals the signed-in approver can decide
     * Returns the purchases waiting for a decision on the wholesale accounts the signed-in person is an
     * approver or admin of, for a buyer that orders through the API with no store of its own. Each
     * entry says whether this person may decide it now: the person who placed an order never can.
     *
     * A buyer that has its own store decides from that store instead, so its approvals are not listed.
     *
     * Requires the approver's identity (exactly one of x-auth-token, x-external-auth or x-idp-token).
     *
     * @returns B2bApprovalListResponse The approvals this person can see, newest first.
     * @throws ApiError
     */
    public listB2BApprovals({
        xAuthToken,
        xExternalAuth,
        xIdpToken,
    }: {
        /**
         * Buyer session token (GC-native). Provide this or x-external-auth.
         */
        xAuthToken?: string,
        /**
         * Bring-your-own-auth assertion identifying the approver. Provide this or x-auth-token.
         */
        xExternalAuth?: string,
        /**
         * A raw token from the store's own identity provider. Provide exactly one of `x-auth-token`, `x-external-auth`, or `x-idp-token`.
         */
        xIdpToken?: string,
    }): CancelablePromise<B2bApprovalListResponse> {
        return this.httpRequest.request({
            method: 'GET',
            url: '/v1/b2b/approvals',
            headers: {
                'x-auth-token': xAuthToken,
                'x-external-auth': xExternalAuth,
                'x-idp-token': xIdpToken,
            },
            errors: {
                400: `The request names more than one identity header, or its identity cannot be read.`,
                401: `Authentication failed - invalid or missing API key`,
                402: `The store's subscription is not active, or the store is deactivated. Every API-keyed request for that store answers \`402\` with \`subscription_expired\` until the subscription is renewed.`,
                403: `No B2B buyer account for this customer on this store (\`forbidden\`). A buyer whose account has been closed receives \`account_closed\`.`,
                404: `B2B is not enabled for this store (\`not_available\`).`,
                429: `Too many requests. Three distinct \`429\` codes: \`rate_limited\` (an abuse throttle — too many requests too fast; carries an \`X-RateLimit-Scope: abuse\` header and is NOT counted against your monthly quota), \`guest_limit_reached\` (the same per-address throttle, answered to a guest, a request with no shopper credential, whose per-address hourly budget at this store is lower than a signed-in shopper's) and \`quota_exceeded\` (your plan's monthly request allowance is reached).
                \`guest_limit_reached\` carries \`details\`: \`scope\` is \`guest\`, \`bucket\` is \`browse\`, \`limit\` is the guest budget, \`window_seconds\` is \`3600\`, \`remaining\` is \`0\`, \`reset\` and \`retry_after\` say when the hour ends, \`signed_in_limit\` is the signed-in shopper's budget and \`sign_in_raises_limit\` is \`true\`. A storefront shows its sign-in prompt for this code. A signed-in shopper, and a guest whose budget is not lower than the signed-in one, get \`rate_limited\`.
                On a throttle refusal (\`rate_limited\`, \`guest_limit_reached\`) \`X-RateLimit-Limit\`, \`X-RateLimit-Remaining\` and \`X-RateLimit-Reset\` describe the window that refused the request (the hour, the day or the per-address hour) and \`Retry-After\` is the time until it ends. On \`quota_exceeded\` they describe the monthly allowance.`,
                500: `Internal server error. A 5xx response never carries \`details\`.`,
            },
        });
    }
    /**
     * Approve or reject a held purchase
     * Records the decision of the signed-in approver on a purchase held at the supplier's approval
     * threshold, for a buyer that orders through the API with no store of its own. The decider is the
     * person behind the credential; nothing in the request names one.
     *
     * Only an active approver or admin of that wholesale account can decide it, and never the person who
     * placed the order. Approving a pay-now purchase makes the order payable; rejecting it releases
     * nothing. Deciding an approval that is already decided returns it unchanged.
     *
     * Requires a secret key and the approver's identity (exactly one of x-auth-token, x-external-auth or
     * x-idp-token).
     *
     * @returns B2bApprovalDecisionResponse The decision was recorded, or the approval had already been decided.
     * @throws ApiError
     */
    public decideB2BApproval({
        id,
        requestBody,
        xAuthToken,
        xExternalAuth,
        xIdpToken,
    }: {
        id: string,
        requestBody: {
            decision: 'approved' | 'rejected';
            /**
             * An optional note kept with the decision.
             */
            reason?: string;
        },
        /**
         * Buyer session token (GC-native). Provide this or x-external-auth.
         */
        xAuthToken?: string,
        /**
         * Bring-your-own-auth assertion identifying the approver. Provide this or x-auth-token.
         */
        xExternalAuth?: string,
        /**
         * A raw token from the store's own identity provider. Provide exactly one of `x-auth-token`, `x-external-auth`, or `x-idp-token`.
         */
        xIdpToken?: string,
    }): CancelablePromise<B2bApprovalDecisionResponse> {
        return this.httpRequest.request({
            method: 'POST',
            url: '/v1/b2b/approvals/{id}/decision',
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
                400: `The decision is neither \`approved\` nor \`rejected\`.`,
                401: `Authentication failed - invalid or missing API key`,
                402: `The store's subscription is not active, or the store is deactivated. Every API-keyed request for that store answers \`402\` with \`subscription_expired\` until the subscription is renewed.`,
                403: `The key is publishable, the person is not an approver of this account, or they placed the order themselves. A buyer whose account has been closed receives \`account_closed\`.`,
                404: `Resource not found`,
                429: `Too many requests. Three distinct \`429\` codes: \`rate_limited\` (an abuse throttle — too many requests too fast; carries an \`X-RateLimit-Scope: abuse\` header and is NOT counted against your monthly quota), \`guest_limit_reached\` (the same per-address throttle, answered to a guest, a request with no shopper credential, whose per-address hourly budget at this store is lower than a signed-in shopper's) and \`quota_exceeded\` (your plan's monthly request allowance is reached).
                \`guest_limit_reached\` carries \`details\`: \`scope\` is \`guest\`, \`bucket\` is \`browse\`, \`limit\` is the guest budget, \`window_seconds\` is \`3600\`, \`remaining\` is \`0\`, \`reset\` and \`retry_after\` say when the hour ends, \`signed_in_limit\` is the signed-in shopper's budget and \`sign_in_raises_limit\` is \`true\`. A storefront shows its sign-in prompt for this code. A signed-in shopper, and a guest whose budget is not lower than the signed-in one, get \`rate_limited\`.
                On a throttle refusal (\`rate_limited\`, \`guest_limit_reached\`) \`X-RateLimit-Limit\`, \`X-RateLimit-Remaining\` and \`X-RateLimit-Reset\` describe the window that refused the request (the hour, the day or the per-address hour) and \`Retry-After\` is the time until it ends. On \`quota_exceeded\` they describe the monthly allowance.`,
                500: `Internal server error. A 5xx response never carries \`details\`.`,
            },
        });
    }
    /**
     * Place a wholesale order directly (self-serve checkout)
     * Places a wholesale order for an approved buyer directly, without the request-for-quote
     * round-trip — the self-serve path for routine reorders at the buyer's own agreed prices.
     *
     * Send only the items and quantities; Galactic Core prices every line itself against the
     * buyer's wholesale price list (per-buyer, group, or default), enforces each item's minimum
     * order quantity, and computes the authoritative totals. Any price sent by the client is
     * ignored. An item with no wholesale price for this buyer, or a quantity below its minimum
     * order quantity, is rejected with a clear reason.
     *
     * The currency comes from the price list the buyer is on and cannot be chosen per order, so a
     * buyer on a list priced in one currency is always billed in it.
     *
     * How the order settles depends on the supplier's policy for this buyer:
     * - **On terms** — the order is confirmed and a terms invoice is issued (subject to the buyer's
     * credit limit). The response carries the invoice and its due date.
     * - **Pay now** — the order is created awaiting payment. The response carries an `order_id` and
     * `amount`; complete the payment through the standard payment flow (`/v1/payments/initialize`
     * then `/v1/payments/verify`) with that `order_id`, exactly as for a normal online order.
     *
     * Requires the buyer's session token (x-auth-token or x-external-auth) and an Idempotency-Key. The request
     * signature (X-Timestamp + X-Signature over the body with the store's signing secret) is required unless the
     * store has turned order signing off (on by default); when sent, the signature is always verified. A signing
     * failure answers 401 with `signature_missing`, `timestamp_missing`, `timestamp_malformed`,
     * `timestamp_out_of_window` or `signature_invalid`.
     *
     * @returns B2bDirectOrderResponse Order placed. The `settlement` field is `terms` (an invoice was issued) or `pay_now`
     * (an order awaiting payment). Fields present depend on which. `tax_amount` is always
     * resolved server-side; `total`/`amount` are tax-inclusive.
     *
     * @throws ApiError
     */
    public createDirectOrder({
        idempotencyKey,
        requestBody,
        xAuthToken,
        xExternalAuth,
        xIdpToken,
        xTimestamp,
        xSignature,
    }: {
        /**
         * A unique key so a retried order is not duplicated.
         */
        idempotencyKey: string,
        requestBody: {
            /**
             * The items to order. Prices are resolved by Galactic Core; do not send prices.
             */
            items: Array<{
                variant_id: string;
                quantity: number;
            }>;
            /**
             * An optional note on the order.
             */
            note?: string;
            /**
             * An optional free-text shipping address for this order.
             */
            shipping_address?: string;
            /**
             * An optional structured shipping address. When provided, tax is calculated accurately for the destination; otherwise the store's configured rate applies.
             */
            shipping_address_parts?: {
                line1?: string;
                city?: string;
                region?: string;
                /**
                 * ISO country code, e.g. US or GB.
                 */
                country?: string;
                postal_code?: string;
            };
        },
        /**
         * Buyer session token (GC-native). Provide this or x-external-auth.
         */
        xAuthToken?: string,
        /**
         * Bring-your-own-auth assertion identifying the buyer. Provide this or x-auth-token.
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
         * Unix timestamp (milliseconds) used in the request signature. Required unless the store has turned order signing off (on by default). Must be within 5 minutes of the server time.
         */
        xTimestamp?: string,
        /**
         * Base64 HMAC-SHA256 of `{X-Timestamp}.{raw JSON body}` using the store's signing secret. Required unless the store has turned order signing off (on by default); always verified when sent.
         */
        xSignature?: string,
    }): CancelablePromise<B2bDirectOrderResponse> {
        return this.httpRequest.request({
            method: 'POST',
            url: '/v1/b2b/orders',
            headers: {
                'x-auth-token': xAuthToken,
                'x-external-auth': xExternalAuth,
                'x-idp-token': xIdpToken,
                'Idempotency-Key': idempotencyKey,
                'X-Timestamp': xTimestamp,
                'X-Signature': xSignature,
            },
            body: requestBody,
            mediaType: 'application/json',
            errors: {
                400: `Invalid request - malformed data or missing required fields`,
                401: `Authentication failed - invalid or missing API key`,
                402: `The store's subscription is not active, or the store is deactivated. Every API-keyed request for that store answers \`402\` with \`subscription_expired\` until the subscription is renewed.`,
                403: `Insufficient permissions for this key. A GC Connect key that was not granted the operation's scope (for example \`agent:read\` or \`orders:write\`) receives \`insufficient_scope\`, and the message names the scope. A request that needs a secret key (a publishable key on a write, whatever scopes it holds), or a marketplace operator key calling a single-store operation, receives \`forbidden\`. A store whose plan does not include the feature the route belongs to receives \`feature_not_available\`, whatever the key. A publishable key limited to the products that carry any of its tags receives \`out_of_scope\` for a product, variant, promotion, review or quote line outside its slice, and \`endpoint_not_allowed\` on a route that has no slice behaviour. A request that identifies a customer (\`x-auth-token\`, \`x-external-auth\` or \`x-idp-token\`) whose account has been closed receives \`account_closed\`.`,
                500: `Internal server error. A 5xx response never carries \`details\`.`,
            },
        });
    }
}
