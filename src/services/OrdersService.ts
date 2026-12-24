/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { Order } from '../models/Order';
import type { OrderAccepted } from '../models/OrderAccepted';
import type { OrderSummary } from '../models/OrderSummary';
import type { CancelablePromise } from '../core/CancelablePromise';
import type { BaseHttpRequest } from '../core/BaseHttpRequest';
export class OrdersService {
    constructor(public readonly httpRequest: BaseHttpRequest) {}
    /**
     * List orders
     * Retrieve a paginated list of orders for the store, newest first.
     *
     * The list view returns order headers **without line items** for efficiency —
     * fetch `GET /v1/orders/{id}` for the full order including its items.
     *
     * **Response signature**
     *
     * A call made with a secret key returns `X-Signature` and `X-Signature-Timestamp` when the store has a
     * signing secret, so the caller can verify that the list is the one the platform produced. Verification is described under
     * Get order (`GET /v1/orders/{id}`).
     *
     * **Key Type Support:**
     * - ✅ Secret keys (full access)
     * - ❌ Publishable keys (forbidden — returns 403)
     *
     * Supports cursor pagination (`limit` + `cursor`) and optional filters by
     * `payment_status`, `order_status`, and `customer_id`.
     *
     * @returns any Paginated list of orders (newest first)
     * @throws ApiError
     */
    public listOrders({
        limit = 50,
        cursor,
        paymentStatus,
        orderStatus,
        customerId,
        fields,
    }: {
        /**
         * Maximum number of orders to return (1–200, default 50)
         */
        limit?: number,
        /**
         * Opaque pagination cursor returned as `pagination.next_cursor` from a prior call
         */
        cursor?: string,
        /**
         * Filter by payment status
         */
        paymentStatus?: 'pending' | 'paid' | 'failed' | 'refunded',
        /**
         * Filter by order fulfillment status
         */
        orderStatus?: 'pending' | 'confirmed' | 'processing' | 'shipped' | 'delivered' | 'cancelled',
        /**
         * Filter to orders for a specific customer
         */
        customerId?: string,
        /**
         * Comma-separated list of fields to include per order. The same allowed fields as
         * `GET /v1/orders/{id}`, minus the ones fetched per order rather than read from the order
         * row: `items`, `status_notes` and `custom_fields` are returned by the detail endpoint, and
         * requesting one of them here is a `400`.
         *
         */
        fields?: string,
    }): CancelablePromise<{
        orders?: Array<OrderSummary>;
        pagination?: {
            limit?: number;
            next_cursor?: string | null;
            has_more?: boolean;
        };
    }> {
        return this.httpRequest.request({
            method: 'GET',
            url: '/v1/orders',
            query: {
                'limit': limit,
                'cursor': cursor,
                'payment_status': paymentStatus,
                'order_status': orderStatus,
                'customer_id': customerId,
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
     * Create order
     * Create a new order with HMAC signature verification and idempotency protection.
     *
     * **🔐 HMAC Signing (REQUIRED)**
     *
     * All order creation requests MUST include HMAC-SHA256 signature for security:
     *
     * 1. **Generate Timestamp**: Get current Unix timestamp in seconds
     * 2. **Create Payload**: Concatenate `timestamp + "." + JSON_body`
     * 3. **Sign Payload**: `HMAC-SHA256(hmac_secret, payload)` → base64 encode
     * 4. **Include Headers**:
     * - `X-Timestamp`: Unix time in seconds or milliseconds (within 5 minutes of server time)
     * - `X-Signature`: Base64-encoded HMAC signature
     *
     * **Example (Node.js):**
     *
     * **🔄 Idempotency Protection**
     *
     * Include `Idempotency-Key` header to prevent duplicate orders on retry.
     * A replay with the same key and body returns the original order (200) and creates no second order.
     *
     * **⚠️ Security Notes:**
     * - HMAC secret is displayed in the Integrations page (Developer section)
     * - Never expose HMAC secret in client-side code
     * - Regenerate secret immediately if compromised
     * - Requests with invalid/missing signatures return 401 Unauthorized
     * - Timestamps older than 5 minutes are rejected to prevent replay attacks
     *
     * **Orders with nothing to ship**
     *
     * An order whose items are all downloads, codes, event tickets or services needs no delivery address
     * and is quoted no delivery charge. The method is derived from the items (`fulfillment_method` `none`),
     * so `shipping_address` can be left out and `shipping_amount` is 0. A mixed basket is quoted for its
     * shipped items only. Each item's kind is stored on the line as `fulfilment_kind`, and the delivery of
     * each purchased unit is tracked after payment.
     *
     * - **Billing location.** Because nothing ships, `billing_address.country_code` and
     * `billing_address.postal_code` decide the tax; without them the order is refused with
     * `400 billing_location_required`.
     * - **Event tickets.** Checkout refuses a ticket whose sale has not opened or has closed
     * (`409 ticket_sale_closed`), an event that has ended (`409 ticket_event_ended`), more units than
     * `max_per_order` (`400 ticket_limit_exceeded`) and a sold-out ticket type or full venue
     * (`409 insufficient_stock`). `409 not_available` marks an item that can no longer be sold by the
     * store. `items[].attendee_names` names the people on group tickets.
     * - **Per-order limits.** A variant can carry `min_per_order` and `max_per_order`. The quantities of
     * one variant across the order's items are summed and checked against them: above the maximum is
     * `400 quantity_above_maximum` (`details.max_per_order`), below the minimum is
     * `400 quantity_below_minimum` (`details.min_per_order`), each with `details.variant_id`.
     * - **Line fields.** `items[].custom_fields` answers the merchant's fields for the line. A required
     * field that is empty on an event ticket or a code is refused with `400 line_field_required`, with
     * `details.item_index` and `details.field_name`.
     * - **Free orders.** A zero-total order of downloads and event tickets is created paid with
     * `payment_method` `free`, for a signed-in shopper identified by `x-auth-token`,
     * `x-external-auth` or a `customer_id` linked to a shopper account. Otherwise it is refused with
     * `409 account_required`.
     *
     * **🛡️ Server-side price validation (anti-tampering)**
     *
     * HMAC proves the body wasn't altered in transit; it does **not** prove the amounts are honest.
     * So the server independently recomputes the order from authoritative data and rejects any
     * mismatch — you cannot set your own prices or discounts:
     *
     * - **Item prices** are recomputed from the live catalog. The catalog price of a line is the
     * variant's online sale price when one applies, otherwise its online price (its in-store price
     * when no online price is set). `unit_price` / `total_price` that don't
     * match the catalog price → **`400 price_mismatch`**. (The stored order always uses the catalog
     * price, never the value you send.)
     * - **`subtotal`, `tax_amount`, `total_amount`** must reconcile to `subtotal + tax + shipping −
     * discount` over those catalog prices → otherwise **`400 price_mismatch`**.
     * - **`tax_amount`** is calculated by the server when you omit it: for the `shipping_address` when
     * the store has automatic tax (the shipping charge is rated as its own line), otherwise at the
     * store's own rate — on the line totals, plus the shipping charge when the store charges tax on
     * shipping. At the store's own rate a `tax_amount` you send must match that figure to the cent →
     * otherwise **`400 price_mismatch`**. When the store's prices include tax, the tax is taken from
     * what the shopper pays (line totals − discount, plus shipping when taxed) and `subtotal` is the
     * line totals minus that tax. `POST /v1/tax/preview` returns the same figure before checkout.
     * - **`discount_amount`** is validated against the discount the promotions / gift card you claim
     * actually grant (computed server-side from `promotion_usages` + `gift_card_redemption`). A
     * `discount_amount` greater than that legitimate maximum → **`400 discount_invalid`**. A discount
     * with no real promotion/gift card behind it → max is `0`. (You may apply *less* than the maximum.)
     * - **`shipping_amount`** is checked on every order, $0 included, and may not be negative:
     * - With a carrier option (`shipping_rate_id` + `shipping_rate_source`, or `shippo_rate_id`),
     * the option is fetched again from its source — the store's carrier account, or its custom
     * shipping extension re-quoted for `shipping_address` and `shipping_parcel`. An unknown,
     * expired or foreign option, one in another currency, or a test-mode option on a live order →
     * **`400 shipping_rate_invalid`**; an amount that differs from the option →
     * **`400 price_mismatch`**.
     * - Otherwise, when the store has delivery rates and the destination is known
     * (`shipping_latitude`/`shipping_longitude`, or a `shipping_address` that can be located), the
     * amount must equal the store's charge for that address, free-delivery thresholds measured
     * against the line totals after `discount_amount` → otherwise **`400 price_mismatch`**. A
     * destination the store does not deliver to → **`400 shipping_not_deliverable`**.
     * - With a named delivery option (`shipping_option_id` of the form `opt:<id>`), the amount must
     * equal that option's fee for the address and basket → otherwise **`400 price_mismatch`**. An
     * option the order does not qualify for → **`400 shipping_option_unavailable`**.
     * - On a pickup order (`fulfillment_method: pickup`), the amount must equal the location's pickup
     * fee → otherwise **`400 price_mismatch`**. A location that is not one of the store's pickup
     * locations, or an order below its minimum → **`400 pickup_unavailable`**. Tax is calculated
     * at the pickup location.
     * - A store with no delivery rates (it ships through its own arrangements) accepts the amount
     * sent; so does an order whose destination cannot be located. Such an order is recorded as
     * not checked.
     * - When shipping cannot be checked because the service is unreachable →
     * **`502 shipping_unavailable`**; the order is not created.
     *
     * In short: send the **real catalog prices** and the **actual promotions/gift card** the shopper is
     * entitled to. Don't compute or invent prices/discounts client-side — the server is the authority.
     *
     * @returns Order The `Idempotency-Key` has already been used for this store, so the order it created is
     * returned instead of a new one being made. The body is the order resource, exactly as
     * `GET /v1/orders/{id}` would return it — note this differs from the `201` envelope, which
     * nests the order under an `order` property.
     *
     * Retrying a create with the same key is always safe: concurrent retries resolve to the
     * same order, and only the first request receives `201`.
     *
     * @returns any Order created successfully
     * @returns OrderAccepted Accepted for processing under load: the order was **not** created before the response. It is
     * created a moment later under the `Idempotency-Key` you sent, and the response body does **not**
     * contain the order.
     *
     * A deployment answers `202` only when deferred order writes are enabled for it and the store's
     * own backlog or order rate is high; deployments that run a marketplace have them enabled by
     * default and others opt in. Below that load, and on deployments without them enabled, order
     * creation is synchronous and returns `201`. Deferral turns an order spike into a brief delay for
     * the store that caused it instead of errors for everyone.
     *
     * **Reading the accepted order.** Send the same `POST /v1/orders` again with the same
     * `Idempotency-Key` and the same body. It answers `200` with the order once the order exists,
     * and `202` again while it is still waiting; wait a few seconds between attempts. `GET /v1/orders/{id}`
     * reads the order when its id is known by other means. A client that does not handle `202` should not enable deferred order writes.
     *
     * @throws ApiError
     */
    public createOrder({
        idempotencyKey,
        xTimestamp,
        xSignature,
        requestBody,
        xAuthToken,
        xExternalAuth,
        xIdpToken,
    }: {
        /**
         * Unique key to prevent duplicate orders (e.g., order-{timestamp}-{random})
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
             * Customer UUID. Optional: an order without one is a guest checkout. Required when `subscribe_save` is sent, because a subscription belongs to a signed-in shopper.
             */
            customer_id?: string;
            /**
             * Customer email address. Required.
             */
            customer_email: string;
            /**
             * Customer full name. Required.
             */
            customer_name: string;
            /**
             * Customer phone number (optional)
             */
            customer_phone?: string;
            /**
             * Billing address. Required. On an order with nothing to ship (`fulfillment_method` `none`) it is the tax destination, so `country_code` (two letters) and `postal_code` are required, and the store may also ask for `street` and `city`; a request without them is refused with `400 billing_location_required`.
             */
            billing_address: {
                /**
                 * Two-letter country code. Also read from `country` when that is two letters.
                 */
                country_code?: string;
                /**
                 * Postal code. Also read from `zip`.
                 */
                postal_code?: string;
                street?: string;
                city?: string;
                state?: string;
                zip?: string;
                country?: string;
            };
            /**
             * Shipping address. Required for a delivery order. On a pickup order it is not needed: the collection location's address is stored as the order's shipping address, with `type: pickup`. It is not needed either when nothing in the order ships, and none is stored.
             */
            shipping_address?: {
                street?: string;
                city?: string;
                state?: string;
                zip?: string;
                country?: string;
            };
            /**
             * Order line items (at least one, at most 100)
             */
            items: Array<{
                /**
                 * Variant (SKU) UUID. Preferred. Identifies the exact variant to order. If omitted, the product's default variant is used.
                 */
                variant_id?: string;
                /**
                 * Product UUID. Optional when `variant_id` is given (it is resolved from the variant); when sent alone, the product's default variant is ordered.
                 */
                product_id?: string;
                /**
                 * Product name captured on the line item. Optional — if omitted, it is resolved from the product automatically.
                 */
                product_name?: string;
                /**
                 * Ignored. The line's SKU is read from the variant.
                 * @deprecated
                 */
                product_sku?: string;
                /**
                 * Quantity to order
                 */
                quantity?: number;
                /**
                 * Price per unit at time of order
                 */
                unit_price?: number;
                /**
                 * Total price for this line item (quantity × unit_price)
                 */
                total_price?: number;
                /**
                 * Ignored. The line's options are read from the variant.
                 * @deprecated
                 */
                product_options?: any | null;
                /**
                 * Values for the merchant's fields on this line, as `{ field_name: value }`: an attendee's details on an event ticket, the holder of a licence. At most 50 fields. A required field the line leaves empty on an event ticket or a code is refused with `400 line_field_required`.
                 */
                custom_fields?: any | null;
                /**
                 * Event tickets only. The name printed on each ticket. A `per_person` group ticket needs one name for every person admitted (`quantity` times `admits_per_unit`); a `one_code` ticket needs one holder name per unit. When omitted, the buyer's name is used. Each name is 1 to 200 characters.
                 */
                attendee_names?: any[] | null;
                /**
                 * Services booked for a time only. The `id` of a time held for this buyer with `POST /v1/bookings/holds`, for this line's variant, with `seats` equal to the line's `quantity`. The hold belongs to the order's `customer_id`, or to the email the hold or the customer carries when it matches `customer_email`. The line is charged the booking's amount per place: the deposit when the service takes one, otherwise the full price (`unit_price`, when sent, must match it). The time stays held through the store's payment window and the booking is confirmed when the order is paid; a failed payment releases the time and a refunded order cancels the booking. The booking's questions are answered in `custom_fields`; a missing answer is refused with `400 line_field_required`. A service that takes requests rather than instant bookings cannot be bought at checkout (`400 booking_request_only`); an instant-booking service line without a hold is refused with `400 booking_hold_required`, a hold on a line that is not such a service with `400 booking_not_applicable`, and a hold for another variant or number of places with `400 booking_hold_mismatch`. A hold that is not this buyer's, this store's or this environment's answers `404 booking_hold_not_found`.
                 */
                booking_hold_id?: string | null;
            }>;
            /**
             * Payment method identifier (required): one of `card`, `stripe`, `paypal`, `paystack`, `mpesa`, `mpesa_c2b`, `cash`, `bank_transfer`, `free`, or the identifier of one of the store's own payment providers as listed by `GET /v1/payments/methods`. On a live key the order may name only a method the store has switched on (`card` and `free` aside); any other value answers 400 with the list the store accepts. A test key is not held to the store's switches. `free` is for an order whose `total_amount` is 0 and whose items are all downloads or event tickets; the order is created paid, for a signed-in shopper (see `x-auth-token`). It may be omitted on such an order. Any other zero-total order is refused.
             */
            payment_method: string;
            /**
             * Payment status on create (defaults to pending). Only `pending` and `paid` are accepted; later states are reached by `PATCH /v1/orders/{id}`. An order created as `paid` needs the `payment_reference` of the payment that settled it (counter-settled `cash` and `card`, and a free order, are exempt); without it the call answers 400 `payment_reference_required`.
             */
            payment_status?: 'pending' | 'paid';
            /**
             * Order status on create (defaults to pending). Only `pending`, `confirmed` and `processing` are accepted; later states are reached by `PATCH /v1/orders/{id}`.
             */
            order_status?: 'pending' | 'confirmed' | 'processing';
            /**
             * Subtotal before tax and shipping. Required.
             */
            subtotal: number;
            /**
             * Tax amount
             */
            tax_amount?: number;
            /**
             * Shipping cost
             */
            shipping_amount?: number;
            /**
             * Discount amount
             */
            discount_amount?: number;
            /**
             * Order amount excluding tips, before applying store credit.
             */
            total_amount: number;
            /**
             * Optional tip in major units on a pending, payable pickup or verified local delivery order. Check the tipping settings returned by the payment methods endpoint. Exclude tips from subtotal, tax, shipping, discounts and total_amount. Charge the returned grand_total. The tip cannot be changed after creation.
             */
            tip_amount?: number;
            /**
             * Additional order notes
             */
            notes?: string;
            /**
             * Shipping tracking number (optional, usually set on PATCH)
             */
            tracking_number?: string;
            /**
             * Estimated delivery date and time (optional)
             */
            estimated_delivery?: string;
            /**
             * External payment reference (e.g., Stripe charge ID, M-Pesa receipt)
             */
            payment_reference?: string;
            /**
             * Values for the merchant's own custom fields on this order, as
             * `{ field_name: value }`. Use this to carry a reference the merchant asked for at
             * checkout — a buyer's purchase-order number, a cost centre, a delivery instruction.
             *
             * Each value is validated against the merchant's definition: a name that is not defined,
             * a value outside a `select` field's options, or a number that will not parse is
             * **rejected**. A rejected field does **not** fail the order — the order is created and
             * the reason is returned in `post_processing_warnings`, because the payment has already
             * been taken by that point. Read `GET /v1/products/{id}/custom-fields` or the order
             * response's `custom_fields` to discover which fields a merchant has defined.
             *
             */
            custom_fields?: any | null;
            /**
             * Shipping calculation details from /v1/shipping/calculate for audit trail
             */
            shipping_metadata?: any | null;
            /**
             * Optional gift card to redeem towards this order
             */
            gift_card_redemption?: any | null;
            /**
             * Promotion usages applied to this order (tracked when payment_status is paid)
             */
            promotion_usages?: any[] | null;
            /**
             * Campaigns to apply to this order, by id. The discount each one grants is computed
             * server-side against the campaign's own rules and its remaining budget, so a
             * campaign that has spent its budget adds nothing. Once the order is paid, what
             * each campaign granted is drawn from its budget.
             *
             */
            campaign_ids?: any[] | null;
            /**
             * Apply the customer's redeemable store credit to this order. When
             * true (and the order has a `customer_id`), store credit is spent
             * against the order total, capped at the total. The amount actually
             * applied is returned as `store_credit_applied`. Requires a customer.
             *
             */
            apply_store_credit?: boolean;
            /**
             * Optional cap on how much store credit to apply. When omitted (and
             * `apply_store_credit` is true) up to the full order total is applied.
             * The applied amount never exceeds the available balance or the total.
             *
             */
            store_credit_amount?: number;
            /**
             * Your own order reference. When omitted, Galactic Core generates one. Use this to keep order numbers aligned with a system you already run.
             */
            order_number?: string;
            /**
             * ISO 4217 currency code the order is priced in. When omitted, the store's default storefront currency is used. Set it when you present prices in a currency the shopper selected, so the order is recorded in the same currency it was paid in.
             */
            currency?: string;
            /**
             * Stock reservation ids returned by `POST /v1/checkout/reserve`. Supplying them commits the stock already held for this shopper instead of decrementing it again, which is what keeps a high-demand drop from overselling between reservation and payment. On a `pending` order the ids are kept with the order: they are committed when the order is paid and released when it is cancelled or its payment fails. Only holds on the order's own items are committed. At most 100 ids.
             */
            reservation_ids?: Array<string>;
            /**
             * Delivery latitude, used to resolve the delivery zone or distance tier that prices shipping. Send it with `shipping_longitude` when the shopper's coordinates are known; the server re-derives the shipping cost from them rather than trusting a client total.
             */
            shipping_latitude?: number;
            /**
             * Delivery longitude. See `shipping_latitude`.
             */
            shipping_longitude?: number;
            /**
             * The id of a carrier option from the store's connected carrier account. Equivalent to `shipping_rate_id` with `shipping_rate_source: shippo`. The option is fetched again and checked before it is charged, so a modified, stale or foreign option is rejected.
             */
            shippo_rate_id?: string;
            /**
             * The id of the carrier option the shopper chose, as returned in `rates[]` by `POST /v1/shipping/calculate`. Send with `shipping_rate_source`.
             */
            shipping_rate_id?: string;
            /**
             * Where the chosen option came from — its `source` in `rates[]`: the store's carrier account (`shippo`, or the neutral spelling `carrier`) or its custom shipping extension (`custom`).
             */
            shipping_rate_source?: 'shippo' | 'carrier' | 'custom';
            /**
             * The parcel the option was quoted for. Required with `shipping_rate_source: custom`, because the extension is asked for its options again to check the one chosen.
             */
            shipping_parcel?: {
                length?: string;
                width?: string;
                height?: string;
                distance_unit?: string;
                weight?: string;
                mass_unit?: string;
            };
            /**
             * How the shopper receives the order: delivered to `shipping_address` (`delivery`, the default when something ships), collected at one of the store's locations (`pickup`), or `none` when nothing ships. The server derives the method from the items. When every item is a download, a code, an event ticket or a service, the order is stored as `none` whatever was sent; when any item ships, `none` is refused with `400 fulfillment_method_invalid`.
             */
            fulfillment_method?: 'delivery' | 'pickup' | 'none';
            /**
             * The location to collect from, on a pickup order — a location `id` from `pickup_locations` (`GET /v1/shipping/zones`) or from a pickup option's `location` (`POST /v1/shipping/calculate`). When omitted on a pickup order, the store's primary pickup location is used.
             */
            pickup_location_id?: string;
            /**
             * The `id` of the option the shopper chose from `options[]` in `POST /v1/shipping/calculate` — `place` for standard delivery, `opt:<id>` for a named delivery option such as Express, or `pickup:<location id>` on a pickup order. `shipping_amount` must equal that option's fee for this order.
             */
            shipping_option_id?: string;
            /**
             * The ship-from address the option was quoted with, when one was sent to `POST /v1/shipping/calculate` as `address_from`.
             */
            shipping_address_from?: Record<string, any>;
            /**
             * Where this order came from, recorded for the merchant's analytics. Accepts the fields below; the same fields are also read from the top level of the request body if you already send them there. Promotions that actually applied are recorded from the server-validated result, so `promotion_ids` never inflates what a shopper received.
             */
            attribution?: any | null;
            /**
             * Google ad click id, when the shopper arrived from a Google ad. On a paid order this lets the merchant's Google advertising get credit for the sale, and is kept on the order so the merchant's own reports can attribute revenue and profit to the ad that earned it rather than relying on the ad platform's account. Forward the true captured value; omit if not present.
             */
            gclid?: string | null;
            /**
             * Meta (Facebook & Instagram) ad click id, when the shopper arrived from a Meta ad. On a paid order this lets the merchant's Meta advertising get credit for the sale. The conversion is sent server-side (Conversions API) and de-duplicated against the storefront's Meta Pixel by the order id, so it counts even when the browser blocks the Pixel. It is kept on the order so the merchant's own reports can attribute revenue and profit to the ad that earned it. Forward the true captured value; omit if not present.
             */
            fbclid?: string | null;
            /**
             * Advertising privacy-consent state captured at checkout, used to decide whether a conversion may be reported to an ad platform for this shopper's region (required for EEA shoppers; UK/Swiss records are not dropped for a missing signal). Always forward the true captured values — never guess.
             */
            ad_consent?: any | null;
            /**
             * Subscribes the shopper to the lines of this order that a Subscribe & Save offer covers.
             * The order is priced and charged as a normal order with the offer's first-order discount.
             * The subscription starts when the order is paid, never before, and its later deliveries
             * are created as separate orders on the interval the shopper chose.
             *
             * - A subscription belongs to a signed-in shopper: send the shopper's `customer_id`. An
             * order without one is refused with `409 account_required`.
             * - The offer decides which lines are subscribed; an offer that is not live, or that
             * covers none of the order's lines, is refused with `400 subscribe_save_not_applicable`.
             * Use `POST /v1/subscribe-save/quote` to show the shopper the price before ordering.
             * - `discount_amount` is checked against the discount the offer grants, together with any
             * promotions the offer allows to stack. It may be lower, never higher
             * (`400 discount_invalid`).
             * - When the offer includes free shipping, `shipping_amount` is `0`.
             * - To save the shopper's card for the later deliveries, request it when the payment is
             * started (`save_payment_method` on `POST /v1/payments/initialize`).
             *
             */
            subscribe_save?: {
                /**
                 * The offer the shopper chose, from `GET /v1/subscribe-save/offers`.
                 */
                offer_id: string;
                /**
                 * The unit of the delivery interval. The interval must be one the offer lists.
                 */
                interval_unit: 'week' | 'month';
                /**
                 * How many units between deliveries. `interval_unit` `month` with `interval_count` `1` is every month.
                 */
                interval_count: number;
                /**
                 * The shopper's explicit acceptance of the Subscribe & Save terms. Store it exactly as shown to the shopper; it is kept with the subscription as the record of what was agreed. The box is never pre-ticked.
                 */
                consent: {
                    /**
                     * The wording the shopper saw next to the subscribe button.
                     */
                    text: string;
                    /**
                     * Your identifier for this version of the wording.
                     */
                    text_version: string;
                    /**
                     * When the shopper accepted. Must not be in the future.
                     */
                    accepted_at: string;
                };
            };
        },
        /**
         * The signed-in shopper's session token. Identifies the buyer of a free order (`total_amount` 0), which is created for a signed-in shopper only. The shopper must be the order's `customer_id` when one is sent. Send at most one shopper credential.
         */
        xAuthToken?: string,
        /**
         * A shopper assertion signed with the store's signing secret, for stores that run their own sign-in: `external_id`, `iat` and `exp` (at most 300 seconds apart). Identifies the buyer of a free order like `x-auth-token`. Send at most one shopper credential; sending more than one returns `400`.
         */
        xExternalAuth?: string,
        /**
         * A raw token from the store's own identity provider, verified through the store's Auth verifier (fail-closed: a rejected or unreachable verifier is `401`). Identifies the buyer of a free order like `x-auth-token`. Send at most one shopper credential.
         */
        xIdpToken?: string,
    }): CancelablePromise<Order | {
        order: Order;
        /**
         * Present only on the response that creates a guest order whose customer record this order
         * created. A one-time credential for `POST /v1/auth/claim-account`, which lets the guest set a
         * password on the order confirmation and own the order in a new account. It is returned
         * once, is not returned when a create is replayed with the same `Idempotency-Key`, and
         * expires at `claim_token_expires_at`. Treat it as a secret: keep it on the confirmation page
         * and send it nowhere else.
         *
         */
        claim_token?: string;
        /**
         * When `claim_token` stops working. Present with it.
         */
        claim_token_expires_at?: string;
        /**
         * Present only when store credit was applied to this order. The
         * amount of the customer's store credit spent against the order.
         *
         */
        store_credit_applied?: number;
        /**
         * Optional. Present only when one or more post-order processing
         * steps (gift card redemption, stock reduction, etc.) failed.
         * The order itself was created successfully, but a downstream
         * side effect needs human follow-up. Each warning indicates the
         * stage that failed and a human-readable message.
         *
         */
        post_processing_warnings?: Array<{
            /**
             * The post-processing stage that emitted the warning
             */
            stage: string;
            /**
             * Human-readable description of the failure
             */
            message: string;
        }>;
    } | OrderAccepted> {
        return this.httpRequest.request({
            method: 'POST',
            url: '/v1/orders',
            headers: {
                'Idempotency-Key': idempotencyKey,
                'X-Timestamp': xTimestamp,
                'X-Signature': xSignature,
                'x-auth-token': xAuthToken,
                'x-external-auth': xExternalAuth,
                'x-idp-token': xIdpToken,
            },
            body: requestBody,
            mediaType: 'application/json',
            errors: {
                400: `Invalid request (missing required fields, invalid data)`,
                401: `Authentication failed. Either the API key is missing, invalid or expired (\`unauthorized\`), or the request signature failed verification (\`signature_missing\`, \`timestamp_missing\`, \`timestamp_malformed\`, \`timestamp_out_of_window\`, \`signature_invalid\`). \`X-Timestamp\` is Unix time in seconds or milliseconds, within 5 minutes of server time.`,
                402: `The store's subscription is not active, or the store is deactivated. Every API-keyed request for that store answers \`402\` with \`subscription_expired\` until the subscription is renewed.`,
                403: `Insufficient permissions for this key. A GC Connect key that was not granted the operation's scope (for example \`agent:read\` or \`orders:write\`) receives \`insufficient_scope\`, and the message names the scope. A request that needs a secret key (a publishable key on a write, whatever scopes it holds), or a marketplace operator key calling a single-store operation, receives \`forbidden\`. A store whose plan does not include the feature the route belongs to receives \`feature_not_available\`, whatever the key. A publishable key limited to the products that carry any of its tags receives \`out_of_scope\` for a product, variant, promotion, review or quote line outside its slice, and \`endpoint_not_allowed\` on a route that has no slice behaviour. A request that identifies a customer (\`x-auth-token\`, \`x-external-auth\` or \`x-idp-token\`) whose account has been closed receives \`account_closed\`.`,
                404: `Resource not found`,
                409: `The \`Idempotency-Key\` was already used with a different request body (\`idempotency_key_reused\`), or the request conflicts with an existing order number (\`conflict\`). Send a new key for a different request.
                Creating an order as already paid also checks the payment: the verified payment belongs to another order, is in another currency, or its \`payment_reference\` is already attached to another order of the store (\`payment_order_mismatch\`, \`payment_currency_mismatch\`, \`payment_reference_in_use\`). No order is created. The payment method must also be in the mode of the key's environment: a live order is never marked paid by a payment made on test credentials (\`provider_not_live\`), and a sandbox order is never checked against live credentials (\`provider_not_test_mode\`).
                A \`subscribe_save\` order without a \`customer_id\` is refused with \`account_required\`: a subscription needs a signed-in shopper, so have the shopper sign in or create an account and send their \`customer_id\`. A free order (\`total_amount\` 0) without a signed-in shopper is refused the same way.
                An event ticket that cannot be bought is refused with \`ticket_sale_closed\` (sales not open or closed), \`ticket_event_ended\`, or \`insufficient_stock\` (the ticket type is sold out or the venue is full); \`not_available\` marks an item the store can no longer sell. A gift card that has less available than the order needs, because another checkout is using it, is refused with \`gift_card_unavailable\`; the card is held for an order until it is paid or closed unpaid. A campaign whose budget no longer covers the order's discount, because other open orders have reserved it, is refused with \`campaign_budget_exhausted\`; re-price the cart and send the order again.
                A store that has chosen not to take orders while it is closed refuses an order placed outside its opening hours with \`store_closed\`. A store that refuses orders while its online store is switched off answers with the same code. For a pickup order the hours are those of the pickup location. \`details.next_open_time\` is when the store next opens (a timestamp with the store's UTC offset, looking up to 14 days ahead), or null when there is none. No order is created and nothing is held.
                A line with a \`booking_hold_id\` is refused when the held time has expired (\`booking_hold_expired\`), is already on another order (\`booking_hold_in_use\`), can no longer be kept (\`booking_hold_unavailable\`), or the store has stopped taking bookings (\`bookings_off\`). No order is created.`,
                422: `The store runs its own order-validation rule and that rule rejected the order (\`order_rejected\`). The \`message\` carries the reason the store gave. No order is created. This is also returned when the store requires validation but the rule could not be reached, so an order is never created unchecked.
                Creating an order as already paid with a \`payment_reference\` also verifies the payment with the provider: a reference the provider does not report as paid is refused (\`payment_not_verified\`), and so is a verified payment that does not cover the order total (\`amount_mismatch\`).`,
                429: `Too many requests. Three distinct \`429\` codes: \`rate_limited\` (an abuse throttle — too many requests too fast; carries an \`X-RateLimit-Scope: abuse\` header and is NOT counted against your monthly quota), \`guest_limit_reached\` (the same per-address throttle, answered to a guest, a request with no shopper credential, whose per-address hourly budget at this store is lower than a signed-in shopper's) and \`quota_exceeded\` (your plan's monthly request allowance is reached).
                \`guest_limit_reached\` carries \`details\`: \`scope\` is \`guest\`, \`bucket\` is \`browse\`, \`limit\` is the guest budget, \`window_seconds\` is \`3600\`, \`remaining\` is \`0\`, \`reset\` and \`retry_after\` say when the hour ends, \`signed_in_limit\` is the signed-in shopper's budget and \`sign_in_raises_limit\` is \`true\`. A storefront shows its sign-in prompt for this code. A signed-in shopper, and a guest whose budget is not lower than the signed-in one, get \`rate_limited\`.
                On a throttle refusal (\`rate_limited\`, \`guest_limit_reached\`) \`X-RateLimit-Limit\`, \`X-RateLimit-Remaining\` and \`X-RateLimit-Reset\` describe the window that refused the request (the hour, the day or the per-address hour) and \`Retry-After\` is the time until it ends. On \`quota_exceeded\` they describe the monthly allowance.`,
                500: `Internal error, or \`config_error\` when the store has no HMAC secret configured ("Store HMAC secret not configured. Contact support.").`,
                502: `Shipping could not be checked right now (\`shipping_unavailable\`). No order is created.`,
                503: `Creating the order as already paid needs the payment verified, and the payment could not be verified at this moment (\`verification_unavailable\`). No order is created; retry shortly with the same \`Idempotency-Key\`.`,
            },
        });
    }
    /**
     * Get order details
     * Retrieve detailed information about a specific order including line items and status.
     *
     * **Response signature**
     *
     * A call made with a secret key returns `X-Signature` and `X-Signature-Timestamp` when the store has a
     * signing secret, so the caller can verify that the body is the one the platform produced and was not
     * changed in transit. A call made with a publishable key is not signed. A key issued to a connected app is
     * signed with that app's own signing secret; any other key with the store's signing secret.
     *
     * To verify:
     * 1. Read `X-Signature-Timestamp` (Unix seconds) and `X-Signature` from the response.
     * 2. Take the decoded response body: the exact bytes received after transport decompression, without
     * parsing or re-serialising them.
     * 3. Compute `HMAC-SHA256(signing_secret, "{timestamp}.{body}")` and encode the digest as base64.
     * 4. Compare it with `X-Signature` in constant time, and reject a response whose timestamp is more than
     * five minutes from the current time.
     *
     * This is the recipe used to sign requests, applied to the response.
     *
     * Example verification (Node.js):
     *
     * ```js
     * import { createHmac, timingSafeEqual } from 'node:crypto';
     *
     * const headers = { Authorization: `Bearer ${secretKey}` };
     * const res = await fetch(`${baseUrl}/v1/orders/${orderId}`, { headers });
     * const body = await res.text();
     * const timestamp = res.headers.get('X-Signature-Timestamp');
     * const received = Buffer.from(res.headers.get('X-Signature') ?? '');
     * const expected = Buffer.from(
         * createHmac('sha256', signingSecret).update(`${timestamp}.${body}`).digest('base64'),
         * );
         * const fresh = Math.abs(Date.now() / 1000 - Number(timestamp)) <= 300;
         * const valid = fresh && received.length === expected.length && timingSafeEqual(received, expected);
         * ```
         *
         * @returns Order Successfully retrieved order
         * @throws ApiError
         */
        public getOrder({
            id = '880e8400-e29b-41d4-a716-446655440003',
            fields,
        }: {
            /**
             * Order UUID
             */
            id?: string,
            /**
             * Comma-separated list of fields to include in the response.
             *
             * **Allowed Fields:**
             * - `id`, `order_number`, `customer_id`, `customer_email`, `customer_phone`, `customer_name`
             * - `billing_address`, `shipping_address`
             * - `subtotal`, `tax_amount`, `shipping_amount`, `discount_amount`, `total_amount`, `tip_amount`, `grand_total`
             * - `payment_method`, `payment_status`, `order_status`, `payment_reference`
             * - `notes`, `tracking_number`, `estimated_delivery`
             * - `shipped_at`, `delivered_at`
             * - `created_at`, `updated_at`
             * - `shipping_metadata`
             * - `fulfillment_method`, `pickup_location_id`, `fulfillment_location_id`, `shipping_option_id`
             * - `items`
             *
             */
            fields?: string,
        }): CancelablePromise<Order> {
            return this.httpRequest.request({
                method: 'GET',
                url: '/v1/orders/{id}',
                path: {
                    'id': id,
                },
                query: {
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
        /**
         * Update order
         * Update specific fields of an existing order with HMAC signature verification and idempotency protection.
         *
         * **🔐 HMAC Signing (REQUIRED)**
         *
         * All order update requests MUST include HMAC-SHA256 signature:
         *
         * 1. **Generate Timestamp**: Get current Unix timestamp in seconds
         * 2. **Create Payload**: Concatenate `timestamp + "." + JSON_body`
         * 3. **Sign Payload**: `HMAC-SHA256(hmac_secret, payload)` → base64 encode
         * 4. **Include Headers**:
         * - `X-Timestamp`: Unix time in seconds or milliseconds (within 5 minutes of server time)
         * - `X-Signature`: Base64-encoded HMAC signature
         *
         * **🔄 Idempotency Protection**
         *
         * Include `Idempotency-Key` header to prevent duplicate updates on retry.
         * Each PATCH operation is tracked separately - if you retry with the same key,
         * the original order state is returned without re-processing side effects.
         *
         * **Important:** Use a unique idempotency key for each distinct update operation.
         * - ✅ Good: `update-shipping-{order_id}-{timestamp}`, `mark-paid-{order_id}-{timestamp}`
         * - ❌ Bad: Reusing the same key for different updates to the same order
         *
         * This prevents duplicate processing of critical operations like:
         * - Double-triggering accounting entries when marking as paid
         * - Re-reducing inventory stock
         * - Duplicate gift card redemptions
         * - Multiple promotion usage recordings
         *
         * **Updatable Fields:**
         * - `payment_status`: Payment status (pending, paid, failed)
         * - `order_status`: Order fulfillment status (pending, confirmed, processing, shipped, delivered, cancelled)
         * - `notes`: Additional order notes
         * - `tracking_number`: Shipping tracking number
         * - `estimated_delivery`: Estimated delivery date/time
         * - `shipped_at`: Timestamp when order was shipped
         * - `delivered_at`: Timestamp when order was delivered
         * - `shipping_metadata`: Fulfilment details such as carrier and tracking, merged into the stored object (purchased-label details are locked)
         *
         * **Status transitions:**
         * - `payment_status`: `pending` → `paid` or `failed`; `failed` → `paid`. A `paid` order
         * does not move back, and `refunded` is set by processing a refund, not by this endpoint.
         * - `order_status` moves forward only (`pending` → `confirmed` → `processing` → `shipped` →
         * `delivered`). `cancelled` is available until the order ships, and only while the order is
         * unpaid: a `paid` order is refused with `409 refund_required` until it is refunded.
         * `cancelled` and `delivered` are final, and a cancelled order cannot be marked paid.
         * - An order that its marketplace sends moves only with the marketplace: a change of
         * `order_status` from the seller's key is refused with `409 marketplace_fulfilled`.
         * - Sending a field with the value it already has is not a transition: the request succeeds
         * and nothing is repeated. Any other move is refused with `409 invalid_transition`.
         * - A status change applies only if the order is still in the state it was in when the
         * request began. When two requests change it at once, one succeeds and the other receives
         * `409 order_changed`.
         *
         * **Automatic Accounting:**
         * When `payment_status` is updated to `paid`, the system automatically, and once:
         * - Triggers accounting entry creation (production only)
         * - Reduces inventory stock for all order items, committing the order's own stock holds
         * - Updates customer purchase metrics
         * - Redeems the gift card applied at checkout (if applicable)
         * - Records promotion usage and campaign spend (if applicable)
         * Anything that does not complete is listed in `post_processing_warnings` on the response; the
         * order stays paid.
         *
         * When an unpaid order is cancelled or its payment fails, its stock holds are released and any
         * store credit applied to it is returned to the customer.
         *
         * **Key Type Support:**
         * - ✅ Secret keys (full access)
         * - ❌ Publishable keys (forbidden - returns 403)
         *
         * @returns any Order updated successfully
         * @throws ApiError
         */
        public updateOrder({
            id,
            idempotencyKey,
            xTimestamp,
            xSignature,
            requestBody,
        }: {
            /**
             * Order UUID
             */
            id: string,
            /**
             * Unique key to prevent duplicate updates (e.g., update-{operation}-{order_id}-{timestamp})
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
                 * Payment status. See the allowed transitions above.
                 */
                payment_status?: 'pending' | 'paid' | 'failed';
                /**
                 * Order fulfillment status. See the allowed transitions above.
                 */
                order_status?: 'pending' | 'confirmed' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
                /**
                 * Additional order notes
                 */
                notes?: string;
                /**
                 * Shipping tracking number
                 */
                tracking_number?: string;
                /**
                 * Estimated delivery date and time
                 */
                estimated_delivery?: string;
                /**
                 * Timestamp when order was shipped
                 */
                shipped_at?: string;
                /**
                 * Timestamp when order was delivered
                 */
                delivered_at?: string;
                /**
                 * The reference your payment provider issued for this payment. Send it when marking an order paid that was charged outside Galactic Core, so the payment can be traced back to the provider's own record. When the store has added its own payment method, the reference is checked with that provider before the order is accepted as paid.
                 */
                payment_reference?: string;
                /**
                 * Stock reservation ids returned by `POST /v1/checkout/reserve`. Supplying them commits the stock already held for this shopper rather than decrementing it a second time.
                 */
                reservation_ids?: Array<string>;
                /**
                 * Fulfilment details to add to the order, such as the carrier, service and tracking number. The keys sent are merged into the stored `shipping_metadata`; keys not sent are kept. The details of a label purchased through the platform (`shippo`, `label`, `label_url`, `transaction_id`, `rate_id`) cannot be set here and answer 409 `shipping_label_locked`.
                 */
                shipping_metadata?: Record<string, any>;
            },
        }): CancelablePromise<(Order & {
            /**
             * Present only when the update marked the order paid and one or more of the
             * steps that follow (stock, gift card, store credit, promotion usage) did not
             * complete. The order stays paid; each warning names the step and what needs
             * follow-up.
             *
             */
            post_processing_warnings?: Array<{
                /**
                 * The step that did not complete
                 */
                stage: string;
                /**
                 * Human-readable description of the failure
                 */
                message: string;
            }>;
        })> {
            return this.httpRequest.request({
                method: 'PATCH',
                url: '/v1/orders/{id}',
                path: {
                    'id': id,
                },
                headers: {
                    'Idempotency-Key': idempotencyKey,
                    'X-Timestamp': xTimestamp,
                    'X-Signature': xSignature,
                },
                body: requestBody,
                mediaType: 'application/json',
                errors: {
                    400: `Invalid request (no updatable fields provided, invalid field values)`,
                    401: `Authentication failed. Either the API key is missing, invalid or expired (\`unauthorized\`), or the request signature failed verification (\`signature_missing\`, \`timestamp_missing\`, \`timestamp_malformed\`, \`timestamp_out_of_window\`, \`signature_invalid\`). \`X-Timestamp\` is Unix time in seconds or milliseconds, within 5 minutes of server time.`,
                    402: `The store's subscription is not active, or the store is deactivated. Every API-keyed request for that store answers \`402\` with \`subscription_expired\` until the subscription is renewed.`,
                    403: `Insufficient permissions for this key. A GC Connect key that was not granted the operation's scope (for example \`agent:read\` or \`orders:write\`) receives \`insufficient_scope\`, and the message names the scope. A request that needs a secret key (a publishable key on a write, whatever scopes it holds), or a marketplace operator key calling a single-store operation, receives \`forbidden\`. A store whose plan does not include the feature the route belongs to receives \`feature_not_available\`, whatever the key. A publishable key limited to the products that carry any of its tags receives \`out_of_scope\` for a product, variant, promotion, review or quote line outside its slice, and \`endpoint_not_allowed\` on a route that has no slice behaviour.`,
                    404: `Resource not found`,
                    409: `The requested status change is not allowed from the order's current state (\`invalid_transition\`), or the order is paid and must be refunded before it is cancelled (\`refund_required\`), or the order changed while the request was being applied (\`order_changed\`), or the \`Idempotency-Key\` was already used with a different request body or for a different order (\`idempotency_key_reused\`), or the verified payment belongs to another order, is in another currency or is already attached to another order (\`payment_order_mismatch\`, \`payment_currency_mismatch\`, \`payment_reference_in_use\`), or the payment method is in the other mode from the key's environment (\`provider_not_live\` for a live order on test credentials, \`provider_not_test_mode\` for a sandbox order on live credentials), or \`shipping_metadata\` tries to set purchased-label details (\`shipping_label_locked\`), or the order is sent by the marketplace it was bought in, which alone changes its status (\`marketplace_fulfilled\`). The order is left as it was.`,
                    422: `You marked the order paid with a \`payment_reference\`, but the payment provider does not report that reference as paid (\`payment_not_verified\`), or the verified payment does not cover the order total (\`amount_mismatch\`). The order is left unchanged rather than accepted on an unverified claim.`,
                    429: `Too many requests. Three distinct \`429\` codes: \`rate_limited\` (an abuse throttle — too many requests too fast; carries an \`X-RateLimit-Scope: abuse\` header and is NOT counted against your monthly quota), \`guest_limit_reached\` (the same per-address throttle, answered to a guest, a request with no shopper credential, whose per-address hourly budget at this store is lower than a signed-in shopper's) and \`quota_exceeded\` (your plan's monthly request allowance is reached).
                    \`guest_limit_reached\` carries \`details\`: \`scope\` is \`guest\`, \`bucket\` is \`browse\`, \`limit\` is the guest budget, \`window_seconds\` is \`3600\`, \`remaining\` is \`0\`, \`reset\` and \`retry_after\` say when the hour ends, \`signed_in_limit\` is the signed-in shopper's budget and \`sign_in_raises_limit\` is \`true\`. A storefront shows its sign-in prompt for this code. A signed-in shopper, and a guest whose budget is not lower than the signed-in one, get \`rate_limited\`.
                    On a throttle refusal (\`rate_limited\`, \`guest_limit_reached\`) \`X-RateLimit-Limit\`, \`X-RateLimit-Remaining\` and \`X-RateLimit-Reset\` describe the window that refused the request (the hour, the day or the per-address hour) and \`Retry-After\` is the time until it ends. On \`quota_exceeded\` they describe the monthly allowance.`,
                    500: `Internal server error. A 5xx response never carries \`details\`.`,
                    503: `The payment reference could not be checked at this moment (\`verification_unavailable\`). The order is left unchanged; retry shortly.`,
                },
            });
        }
        /**
         * Reserve stock for checkout
         * **Optional.** Holds stock for the items a customer is checking out so the
         * units can't be sold to someone else while they complete payment.
         *
         * Use this when there is a gap between "customer commits to buy" and "payment
         * confirms" — card redirects, 3‑D Secure, or mobile‑money push prompts — so
         * the stock is claimed *before* the customer pays and a second shopper racing
         * for the last unit is turned away up front. For instant‑capture or fully
         * synchronous flows you can skip it and call `POST /v1/orders` directly;
         * Galactic Core still prevents stock from going negative at order time. In
         * other words, reserving is a stronger guarantee for async payments, not a
         * mandatory step before every order.
         *
         * Reservations are all‑or‑nothing: if any item lacks available stock, nothing
         * is reserved and the response is `409`. Each hold expires automatically after
         * a window (15 minutes by default). Pass the returned `reservation_ids` to
         * `POST /v1/orders` (or when you `PATCH` an order to `paid`) and Galactic Core
         * converts the hold into the actual stock deduction. If the customer abandons
         * checkout, the hold simply expires and the stock returns to availability —
         * you don't need to release it explicitly.
         *
         * Works with both publishable and secret keys (checkout originates in the
         * browser).
         *
         * **Limits per request:** with a publishable key, at most 25 items and 25 units
         * of any one variant (quantities for a repeated variant are added together);
         * with a secret key, at most 100 items and 1,000 units of any one variant. A
         * request over a limit is refused with `400` and nothing is reserved.
         *
         * **Rate limit:** the per-key hourly limit depends on the store's plan. With a publishable key,
         * each visitor address is also limited to 60 requests per hour.
         *
         * A key issued through GC Connect needs the `orders:write` scope; without it
         * the request returns `403`.
         *
         * @returns any Stock reserved
         * @throws ApiError
         */
        public reserveStock({
            requestBody,
        }: {
            requestBody: {
                /**
                 * The variants and quantities to hold.
                 */
                items: Array<{
                    /**
                     * The product variant to reserve.
                     */
                    variant_id: string;
                    /**
                     * How many units to hold.
                     */
                    quantity: number;
                }>;
                /**
                 * Optional hold duration in seconds. Defaults to 900 (15 minutes);
                 * values below 60 are raised to 60. Values above 1800 (publishable key) or 3600 (secret key)
                 * are capped to those values. The `expires_in_seconds` in the response is the value applied.
                 *
                 */
                ttl_seconds?: number;
                /**
                 * Optional - associate the hold with a customer (used for checkout recovery). Honoured only with a secret key; with a publishable key the hold is recorded without a customer.
                 */
                customer_id?: string;
                /**
                 * Optional - associate the hold with an anonymous browser session.
                 */
                session_id?: string;
            },
        }): CancelablePromise<{
            reservations: Array<{
                reservation_id?: string;
                variant_id?: string;
                quantity?: number;
            }>;
            /**
             * Pass these to order creation to convert the hold into a sale.
             */
            reservation_ids: Array<string>;
            /**
             * Seconds until the hold expires if not converted.
             */
            expires_in_seconds: number;
        }> {
            return this.httpRequest.request({
                method: 'POST',
                url: '/v1/checkout/reserve',
                body: requestBody,
                mediaType: 'application/json',
                errors: {
                    400: `Invalid request - malformed data or missing required fields`,
                    401: `Authentication failed - invalid or missing API key`,
                    402: `The store's subscription is not active, or the store is deactivated. Every API-keyed request for that store answers \`402\` with \`subscription_expired\` until the subscription is renewed.`,
                    403: `Insufficient permissions for this key. A GC Connect key that was not granted the operation's scope (for example \`agent:read\` or \`orders:write\`) receives \`insufficient_scope\`, and the message names the scope. A request that needs a secret key (a publishable key on a write, whatever scopes it holds), or a marketplace operator key calling a single-store operation, receives \`forbidden\`. A store whose plan does not include the feature the route belongs to receives \`feature_not_available\`, whatever the key. A publishable key limited to the products that carry any of its tags receives \`out_of_scope\` for a product, variant, promotion, review or quote line outside its slice, and \`endpoint_not_allowed\` on a route that has no slice behaviour.`,
                    409: `Insufficient stock - nothing was reserved`,
                    429: `Too many requests. Three distinct \`429\` codes: \`rate_limited\` (an abuse throttle — too many requests too fast; carries an \`X-RateLimit-Scope: abuse\` header and is NOT counted against your monthly quota), \`guest_limit_reached\` (the same per-address throttle, answered to a guest, a request with no shopper credential, whose per-address hourly budget at this store is lower than a signed-in shopper's) and \`quota_exceeded\` (your plan's monthly request allowance is reached).
                    \`guest_limit_reached\` carries \`details\`: \`scope\` is \`guest\`, \`bucket\` is \`browse\`, \`limit\` is the guest budget, \`window_seconds\` is \`3600\`, \`remaining\` is \`0\`, \`reset\` and \`retry_after\` say when the hour ends, \`signed_in_limit\` is the signed-in shopper's budget and \`sign_in_raises_limit\` is \`true\`. A storefront shows its sign-in prompt for this code. A signed-in shopper, and a guest whose budget is not lower than the signed-in one, get \`rate_limited\`.
                    On a throttle refusal (\`rate_limited\`, \`guest_limit_reached\`) \`X-RateLimit-Limit\`, \`X-RateLimit-Remaining\` and \`X-RateLimit-Reset\` describe the window that refused the request (the hour, the day or the per-address hour) and \`Retry-After\` is the time until it ends. On \`quota_exceeded\` they describe the monthly allowance.`,
                    500: `Internal server error. A 5xx response never carries \`details\`.`,
                },
            });
        }
    }
