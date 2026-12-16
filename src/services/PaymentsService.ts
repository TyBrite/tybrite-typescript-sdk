/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { PaymentInitializeResponse } from '../models/PaymentInitializeResponse';
import type { PaymentMethod } from '../models/PaymentMethod';
import type { CancelablePromise } from '../core/CancelablePromise';
import type { BaseHttpRequest } from '../core/BaseHttpRequest';
export class PaymentsService {
    constructor(public readonly httpRequest: BaseHttpRequest) {}
    /**
     * Get available payment methods
     * Retrieve all configured payment methods for the store, including their supported currencies,
     * integration types, and environment status.
     *
     * **Supported Providers:**
     * - **Cash**: Manual payment method
     * - **Bank Transfer**: Manual payment method
     * - **Stripe**: Card payments with redirect to Stripe Checkout
     * - **PayPal**: Popup checkout — the buyer approves the payment in a PayPal window
     * - **Paystack**: Card payments with popup integration (Africa-focused)
     * - **M-Pesa**: Mobile money STK Push (Kenya)
     *
     * **Key Type Support:**
     * - ✅ Secret keys (full access)
     * - ✅ Publishable keys
     *
     * @returns any Successfully retrieved payment methods
     * @throws ApiError
     */
    public getPaymentMethods({
        fields,
    }: {
        /**
         * Comma-separated list of fields to include in the response.
         *
         * **Allowed Fields:**
         * - `provider`, `display_name`, `type`
         * - `environment`, `is_configured`, `custom_provider`, `modes`, `publishable_key`
         *
         */
        fields?: string,
    }): CancelablePromise<{
        /**
         * Optional suggestions for pickup and verified local delivery orders. Omitted when tipping is unavailable. Apply the eligible line share of the discounted subtotal before gift cards and store credit. Include tax only for post_tax. Never include shipping. Empty eligibility lists include all items. Otherwise a product or category match qualifies. Always offer a zero tip.
         */
        tipping?: {
            percentages?: Array<number>;
            max_percent?: number;
            allow_custom?: boolean;
            basis?: 'pre_tax' | 'post_tax';
            /**
             * Use fixed amounts below this eligible subtotal when provided.
             */
            fixed_threshold?: number;
            fixed_amounts?: Array<number>;
            product_ids?: Array<string>;
            category_ids?: Array<string>;
        };
        methods?: Array<PaymentMethod>;
    }> {
        return this.httpRequest.request({
            method: 'GET',
            url: '/v1/payments/methods',
            query: {
                'fields': fields,
            },
            errors: {
                400: `Invalid request (invalid field names in \`fields\` query parameter)`,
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
     * Initialize payment
     * Initialize a payment transaction with HMAC signature verification and idempotency protection.
     *
     * **🔐 HMAC Signing (REQUIRED)**
     *
     * All payment initialization requests MUST include HMAC-SHA256 signature:
     *
     * 1. **Generate Timestamp**: Get current Unix timestamp in seconds
     * 2. **Create Payload**: Concatenate `timestamp + "." + JSON_body`
     * 3. **Sign Payload**: `HMAC-SHA256(hmac_secret, payload)` → base64 encode
     * 4. **Include Headers**:
     * - `X-Timestamp`: Unix time in seconds or milliseconds (within 5 minutes of server time)
     * - `X-Signature`: Base64-encoded HMAC signature
     * - `Idempotency-Key`: Unique key to prevent duplicate payments
     *
     * **🔄 Idempotency Protection (REQUIRED)**
     *
     * Include `Idempotency-Key` header to prevent duplicate payment initialization.
     * If the same key is used, the original payment initialization is returned.
     *
     * - Recommended format: `payment-{timestamp}-{random}`
     * - Must be unique per payment attempt
     * - Prevents duplicate charges on network retries
     * - Returns existing payment if key already used
     * - A request refused before it reaches a payment provider (an invalid body, an unknown order, an
     * amount that does not match the order) does not use up the key: the corrected request can be
     * sent with the same key
     * - While another request with the same key is still being initialized, the response is
     * `409 idempotency_in_progress`; retry shortly with the same key
     *
     * **🛡️ Amount validation (anti-tampering)**
     *
     * When you pass an `order_id`, the server validates `amount` against that order's **authoritative
     * total** — a `amount` that doesn't match the order total is rejected with **`400 amount_mismatch`**.
     * The order total was itself validated against the catalog + the shopper's real promotions/gift card
     * at order creation (see the order endpoint's server-side price validation), so you cannot charge
     * less than the order is worth. Pass the order's returned `grand_total` (including any tip); don't compute or alter it
     * client-side.
     *
     * An order that is already paid is refused with **`409 order_already_paid`**, and a cancelled order
     * with **`409 order_not_payable`**. An order is charged only in its own currency: omit `currency`
     * to use it, and a different `currency` is rejected with **`400 payment_currency_mismatch`**.
     *
     * **Provider-Specific Flows:**
     *
     * **Stripe (redirect):**
     * 1. Initialize payment with amount, currency, email
     * 2. Redirect customer to `checkout_url`
     * 3. Customer completes payment on Stripe
     * 4. Stripe redirects to success/cancel URL
     * 5. Verify payment status with `/v1/payments/verify`
     *
     * **Stripe (embedded):**
     * 1. Initialize payment with `mode: "embedded"`, amount, currency, email and the `order_id`
     * 2. Mount the Stripe payment form in your page with the returned `publishable_key` and `client_secret`
     * 3. The customer pays in place (card, Apple Pay, Google Pay or Link)
     * 4. The order settles from Stripe's confirmation; verify with `/v1/payments/verify` using the
     * `reference` or the `payment_intent_id`
     * 5. Repeating the request with the same `Idempotency-Key` while the payment is still open returns the
     * same `client_secret` with `idempotent: true`
     *
     * The `publishable_key` and `client_secret` are for the browser; they are never the secret key. A
     * publishable key from a different mode than the secret key (test and live) is refused with
     * `409 provider_misconfigured`. Apple Pay appears on the hosts registered for the store in Payments settings.
     *
     * **Store payment rules:** the company that runs the store's platform can limit which providers the store accepts online, require one,
     * or make it the only one. A provider the store may not use is left out of `GET /v1/payments/methods` and refused here with
     * **`403 provider_not_allowed`** (`details.required_provider` names the provider the store must use, when there is one). When the rules
     * cannot be read the response is **`500 policy_unavailable`**; retry. A store that takes card payments through its platform's payment
     * account is charged by redirect only: `mode: "embedded"` returns `400 invalid_request`, and `save_payment_method` on an order that
     * keeps a card for renewals returns `409 rail_saved_card_unsupported`. Card checkout can also be refused with
     * `409 rail_connection_required` (the store has not connected its payment account yet), `409 rail_account_not_ready` (the account
     * has details outstanding) or `409 rail_paused` (the platform has paused card payments); the `message` says what to do.
     *
     * **PayPal (popup):**
     * 1. Initialize payment with amount and currency
     * 2. Use the returned `client_id` and `paypal_order_id` to render the PayPal Buttons popup in your frontend
     * 3. Customer approves the payment in the PayPal window
     * 4. Verify payment status with `/v1/payments/verify` — this captures the approved order
     *
     * **Paystack (popup):**
     * 1. Initialize payment with amount, currency, email
     * 2. Use returned `public_key` and `reference` to open Paystack popup
     * 3. Customer completes payment in popup
     * 4. Verify payment status with `/v1/payments/verify`
     *
     * **M-Pesa (STK Push):**
     * 1. Initialize payment with amount and phone (254XXXXXXXXX format)
     * 2. Customer receives STK Push prompt on their phone
     * 3. Customer enters M-Pesa PIN
     * 4. Verify payment status with `/v1/payments/verify`
     *
     * **Security Notes:**
     * - HMAC secret is displayed in the Integrations page (Developer section)
     * - Never expose HMAC secret in client-side code
     * - Regenerate secret immediately if compromised
     * - Requests with invalid/missing signatures return 401 Unauthorized
     * - Timestamps older than 5 minutes are rejected (prevents replay attacks)
     *
     * **Rate Limiting:**
     * - Additional 100 requests/hour limit for payment initialization
     * - Separate from global API rate limits
     *
     * **Key Type Support:**
     * - ✅ Secret keys (full access)
     * - ❌ Publishable keys (forbidden - returns 403)
     *
     * @returns any Payment initialized successfully
     * @throws ApiError
     */
    public initializePayment({
        idempotencyKey,
        xTimestamp,
        xSignature,
        requestBody,
    }: {
        /**
         * Unique key to prevent duplicate payment initialization (e.g., payment-{timestamp}-{random}).
         * If you retry a request with the same key, the original payment initialization is returned.
         *
         */
        idempotencyKey: string,
        /**
         * Unix time in seconds or milliseconds, within 5 minutes of server time.
         * Used to prevent replay attacks.
         *
         */
        xTimestamp: number,
        /**
         * HMAC-SHA256 signature of the payload (timestamp + "." + request_body), base64-encoded.
         * Sign using your HMAC secret from the Integrations page (Developer section).
         *
         */
        xSignature: string,
        requestBody: {
            /**
             * Payment provider to use. The built-in providers are `stripe`, `paypal`, `paystack`,
             * and `mpesa`. A store that has connected its own payment provider can also pass that
             * provider's identifier here — the same value returned as `provider` (with
             * `custom_provider: true`) by `GET /v1/payments/methods`.
             *
             */
            provider: string;
            /**
             * Payment amount in MAJOR currency units — `100.00` is one hundred dollars, not one
             * dollar. This matches every other amount in the API: catalog prices, order totals
             * and refunds are all major units. The processor's own smallest-denomination amounts (Stripe
             * cents, Paystack kobo) are converted server-side; never send those here.
             *
             * When `order_id` is supplied the amount must equal that order's total to the cent,
             * or the request is rejected with `amount_mismatch`. Sending `10000` for a `100.00`
             * order fails that check rather than charging a hundred times over.
             *
             */
            amount: number;
            /**
             * Currency code (ISO 4217). Case-insensitive — it is normalised to whatever the
             * chosen processor expects, so `usd` and `USD` behave identically.
             * Required for Stripe and Paystack.
             * - Stripe: Defaults to store's default currency
             * - PayPal: Defaults to store's default currency
             * - Paystack: Must be one of NGN, GHS, ZAR, KES, USD
             * - M-Pesa: Always KES (ignored)
             *
             */
            currency?: string;
            /**
             * Customer email (required for Stripe and Paystack)
             */
            email?: string;
            /**
             * Customer phone number (required for M-Pesa)
             * - M-Pesa: Format 254XXXXXXXXX (Kenya)
             *
             */
            phone?: string;
            /**
             * ISO 3166-1 alpha-2 country code for the payer. Passed through to a payment method the merchant has added themselves, which may use it to offer the local payment options for that country. The built-in methods ignore it.
             */
            country?: string;
            /**
             * Optional order ID to link payment to an order
             */
            order_id?: string;
            /**
             * Optional metadata to attach to the payment
             */
            metadata?: Record<string, string>;
            /**
             * Redirect URL after successful payment (Stripe only)
             */
            success_url?: string;
            /**
             * Redirect URL after cancelled payment (Stripe only)
             */
            cancel_url?: string;
            /**
             * Webhook callback URL (Paystack only)
             */
            callback_url?: string;
            /**
             * Keep the shopper's card so the store can charge it for the later deliveries of a Subscribe &
             * Save subscription. Honoured only when `order_id` names an order that carries `subscribe_save`
             * and was placed by a signed-in shopper, and only for `stripe` and `paystack`; it is
             * ignored otherwise. The shopper sees the processor's own page and agrees to the card being
             * kept there; the card details never reach your site or this API. The response's
             * `renewal_mode` says how the later deliveries will be paid.
             *
             */
            save_payment_method?: boolean;
            /**
             * Stripe only. `redirect` (the default) returns a hosted `checkout_url`. `embedded` returns a `client_secret` and `publishable_key` so the storefront can take the payment on its own page (cards, Apple Pay, Google Pay, Link) and needs no `success_url` or `cancel_url`. Any other provider rejects `embedded` with `400 invalid_request`.
             */
            mode?: 'redirect' | 'embedded';
        },
    }): CancelablePromise<(PaymentInitializeResponse | Record<string, any> | {
        provider: string;
        reference: string;
        redirect_url?: string;
        status?: string;
        settled?: boolean;
        settlement_code?: string;
        order_id?: string;
        custom_provider: boolean;
    })> {
        return this.httpRequest.request({
            method: 'POST',
            url: '/v1/payments/initialize',
            headers: {
                'Idempotency-Key': idempotencyKey,
                'X-Timestamp': xTimestamp,
                'X-Signature': xSignature,
            },
            body: requestBody,
            mediaType: 'application/json',
            errors: {
                400: `Invalid request (missing required fields, invalid provider, unsupported currency, etc.)`,
                401: `Authentication failed. Either the API key is missing, invalid or expired (\`unauthorized\`), or the request signature failed verification (\`signature_missing\`, \`timestamp_missing\`, \`timestamp_malformed\`, \`timestamp_out_of_window\`, \`signature_invalid\`). \`X-Timestamp\` is Unix time in seconds or milliseconds, within 5 minutes of server time.`,
                402: `The store's subscription is not active, or the store is deactivated. Every API-keyed request for that store answers \`402\` with \`subscription_expired\` until the subscription is renewed.`,
                403: `Insufficient permissions for this key. A GC Connect key that was not granted the operation's scope (for example \`agent:read\` or \`orders:write\`) receives \`insufficient_scope\`, and the message names the scope. A request that needs a secret key (a publishable key on a write, whatever scopes it holds), or a marketplace operator key calling a single-store operation, receives \`forbidden\`. A store whose plan does not include the feature the route belongs to receives \`feature_not_available\`, whatever the key. A publishable key limited to the products that carry any of its tags receives \`out_of_scope\` for a product, variant, promotion, review or quote line outside its slice, and \`endpoint_not_allowed\` on a route that has no slice behaviour.`,
                404: `Resource not found`,
                409: `\`provider_not_live\` — the payment method is still configured with test credentials and cannot take a real payment; the store must switch it to live mode first (a sandbox request is not affected). \`provider_not_test_mode\` — a sandbox request names a payment method that is connected with live credentials, so a test key cannot use it; use a live key, or connect the method in test mode. \`idempotency_in_progress\` — another request with the same \`Idempotency-Key\` is still being initialized; retry shortly with the same key. \`rail_connection_required\`, \`rail_account_not_ready\`, \`rail_paused\` and \`rail_saved_card_unsupported\` — the store takes card payments through its platform's payment account and that account cannot take this payment yet (see the store payment rules above); a store on test credentials, or a test key on a live account, receives \`provider_not_live\` or \`provider_not_test_mode\`.`,
                429: `Too many requests. Three distinct \`429\` codes: \`rate_limited\` (an abuse throttle — too many requests too fast; carries an \`X-RateLimit-Scope: abuse\` header and is NOT counted against your monthly quota), \`guest_limit_reached\` (the same per-address throttle, answered to a guest, a request with no shopper credential, whose per-address hourly budget at this store is lower than a signed-in shopper's) and \`quota_exceeded\` (your plan's monthly request allowance is reached).
                \`guest_limit_reached\` carries \`details\`: \`scope\` is \`guest\`, \`bucket\` is \`browse\`, \`limit\` is the guest budget, \`window_seconds\` is \`3600\`, \`remaining\` is \`0\`, \`reset\` and \`retry_after\` say when the hour ends, \`signed_in_limit\` is the signed-in shopper's budget and \`sign_in_raises_limit\` is \`true\`. A storefront shows its sign-in prompt for this code. A signed-in shopper, and a guest whose budget is not lower than the signed-in one, get \`rate_limited\`.
                On a throttle refusal (\`rate_limited\`, \`guest_limit_reached\`) \`X-RateLimit-Limit\`, \`X-RateLimit-Remaining\` and \`X-RateLimit-Reset\` describe the window that refused the request (the hour, the day or the per-address hour) and \`Retry-After\` is the time until it ends. On \`quota_exceeded\` they describe the monthly allowance.`,
                500: `Internal server error. A 5xx response never carries \`details\`.`,
                502: `The payment provider refused or failed the request (\`provider_error\`: a rejected credential, a rejected payload or an outage at the provider), or a payment method the merchant added themselves did not complete it (\`provider_unavailable\`). The \`provider_error\` message is a fixed sentence; the provider's own text is never returned. Retry, or fall back to another method.`,
                504: `The payment provider did not respond in time. Safe to retry.`,
            },
        });
    }
    /**
     * Verify payment status
     * Verify the status of a payment transaction using the payment reference.
     * This endpoint queries the payment provider's API to get the current status.
     *
     * **⚠️ SECRET KEY REQUIRED**
     *
     * This endpoint requires a secret key (tybrite_sk_*). Publishable keys will return 403 Forbidden.
     *
     * **Why Secret Key?** Payment verification accesses sensitive transaction data and provider APIs
     * that should only be called from secure server-side environments. This prevents unauthorized
     * access to payment status information.
     *
     * **Provider-Specific Verification:**
     *
     * **Stripe:**
     * - Pass the `reference` returned by initialize, or its `session_id`; a PaymentIntent
     * id (`pi_...`) or charge id (`ch_...`) from a Stripe event is also accepted
     * - Returns `success` once the Checkout Session is paid, otherwise Stripe's own
     * `payment_status` (for example `unpaid`)
     * - Includes the Checkout Session id, the order it was opened for, and the PaymentIntent
     *
     * **PayPal:**
     * - Pass the PayPal order id as the `reference`
     * - Captures the buyer-approved order
     * - Returns status `success` once the capture completes
     *
     * **Paystack:**
     * - Queries Paystack Transaction Verification API
     * - Returns payment status and transaction details
     * - Includes the channel, customer email and payment time.
     *
     * **M-Pesa:**
     * - Queries M-Pesa STK Push Query API
     * - Returns the transaction status from Safaricom
     * - Returns the STK query result code and description
     *
     * **A store's own payment provider:**
     * - Pass the `reference` returned by initialize
     * - Asks the provider for the payment's status and relays it as `status`
     * - When the provider reports the payment as paid, the order the reference was opened for is marked paid, exactly as for
     * the built-in providers. The order is the one recorded when the payment was initialized, never one named by the
     * provider. It is marked paid only when the provider confirms an amount that covers the order total in the order's
     * currency; otherwise `status` is `amount_mismatch` and the order stays unpaid. Repeating the call changes nothing.
     *
     * **Note:** Despite using POST method (for request body), this is a read operation for most
     * providers; for PayPal it captures the approved order.
     *
     * **Response signature**
     *
     * A call made with a secret key returns `X-Signature` and `X-Signature-Timestamp` when the store has a
     * signing secret, so the caller can verify that the payment status is the one the platform produced. Verification is described under
     * Get order (`GET /v1/orders/{id}`).
     *
     * **Key Type Support:**
     * - ✅ Secret keys (full access)
     * - ❌ Publishable keys (forbidden - returns 403)
     * - ❌ Marketplace operator keys (forbidden - returns 403). Verification reads one store's payment providers;
     * a marketplace checkout is settled by the processor's notification, and the shopper's orders and their
     * payment status are on `GET /v1/customers/me`.
     *
     * @returns any Payment verification successful
     * @throws ApiError
     */
    public verifyPayment({
        requestBody,
    }: {
        requestBody: {
            /**
             * A built-in provider (`stripe`, `paypal`, `paystack`, `mpesa`) or the identifier of the store's own payment provider, as returned in the `provider` field by `GET /v1/payments/methods`.
             */
            provider: string;
            /**
             * Payment reference returned from initialization
             */
            reference: string;
        },
    }): CancelablePromise<(Record<string, any> | {
        provider: string;
        reference: string;
        /**
         * The status the provider reported, or `unknown` when it reported none. A provider's `paid` is
         * returned as `paid` only once the order it was opened for is paid. Otherwise: `amount_mismatch`
         * (the provider confirmed less than the order total, another currency, or no amount), `pending`
         * (the payment could not be confirmed yet; verify again), or `not_settled` (the order cannot be
         * paid, for example because it was cancelled).
         *
         */
        status: string;
        /**
         * Present when the provider reported the payment as paid for an order. `true` once that order is paid under this reference.
         */
        settled?: boolean;
        /**
         * Present with `settled: false`. Why the order was not marked paid.
         */
        settlement_code?: string;
        /**
         * The order this reference was opened for.
         */
        order_id?: string;
        /**
         * Always `true` for a store's own payment provider.
         */
        custom_provider: boolean;
    })> {
        return this.httpRequest.request({
            method: 'POST',
            url: '/v1/payments/verify',
            body: requestBody,
            mediaType: 'application/json',
            errors: {
                400: `Invalid request (missing required fields, invalid provider, provider misconfigured, or upstream provider rejected verification)`,
                401: `Authentication failed - invalid or missing API key`,
                402: `The store's subscription is not active, or the store is deactivated. Every API-keyed request for that store answers \`402\` with \`subscription_expired\` until the subscription is renewed.`,
                403: `Forbidden - Publishable keys cannot verify payments. Use a secret key (tybrite_sk_*).`,
                404: `Resource not found`,
                409: `The payment method is in the other mode from the key's environment, so the provider is not asked. \`provider_not_live\`: a live key names a method configured with test credentials (a live order is never marked paid by a test payment). \`provider_not_test_mode\`: a test key names a method connected with live credentials (a test key never reads the live account).`,
                429: `Too many requests. Three distinct \`429\` codes: \`rate_limited\` (an abuse throttle — too many requests too fast; carries an \`X-RateLimit-Scope: abuse\` header and is NOT counted against your monthly quota), \`guest_limit_reached\` (the same per-address throttle, answered to a guest, a request with no shopper credential, whose per-address hourly budget at this store is lower than a signed-in shopper's) and \`quota_exceeded\` (your plan's monthly request allowance is reached).
                \`guest_limit_reached\` carries \`details\`: \`scope\` is \`guest\`, \`bucket\` is \`browse\`, \`limit\` is the guest budget, \`window_seconds\` is \`3600\`, \`remaining\` is \`0\`, \`reset\` and \`retry_after\` say when the hour ends, \`signed_in_limit\` is the signed-in shopper's budget and \`sign_in_raises_limit\` is \`true\`. A storefront shows its sign-in prompt for this code. A signed-in shopper, and a guest whose budget is not lower than the signed-in one, get \`rate_limited\`.
                On a throttle refusal (\`rate_limited\`, \`guest_limit_reached\`) \`X-RateLimit-Limit\`, \`X-RateLimit-Remaining\` and \`X-RateLimit-Reset\` describe the window that refused the request (the hour, the day or the per-address hour) and \`Retry-After\` is the time until it ends. On \`quota_exceeded\` they describe the monthly allowance.`,
                500: `Internal server error. A 5xx response never carries \`details\`.`,
                502: `The payment provider refused or failed the lookup (\`provider_error\`, with a fixed sentence), or a payment method the merchant added themselves did not complete the verification (\`provider_unavailable\`). The payment's real state is unchanged; retry.`,
                504: `The payment provider did not respond in time. Safe to retry.`,
            },
        });
    }
}
