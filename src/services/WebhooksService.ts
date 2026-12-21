/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { Pagination } from '../models/Pagination';
import type { WebhookEndpoint } from '../models/WebhookEndpoint';
import type { WebhookEndpointWithSecret } from '../models/WebhookEndpointWithSecret';
import type { WebhookEndpointWithStats } from '../models/WebhookEndpointWithStats';
import type { WebhookEvent } from '../models/WebhookEvent';
import type { WebhookEventWithDeliveries } from '../models/WebhookEventWithDeliveries';
import type { CancelablePromise } from '../core/CancelablePromise';
import type { BaseHttpRequest } from '../core/BaseHttpRequest';
export class WebhooksService {
    constructor(public readonly httpRequest: BaseHttpRequest) {}
    /**
     * Create a webhook endpoint
     * Register a new HTTPS endpoint to receive outbound event notifications.
     * The `signing_secret` is returned **once** at creation — store it
     * immediately. It cannot be retrieved again; rotate it via a DELETE +
     * re-create if lost.
     *
     * Failed deliveries are retried automatically with exponential backoff. If an
     * endpoint fails 20 deliveries in a row (each after exhausting its retries),
     * it is automatically disabled (`enabled: false`) and stamped with a
     * `disabled_reason`. Re-enable it with a `PATCH` once the endpoint is healthy
     * again; re-enabling resets the failure counter.
     *
     * An endpoint belongs to the environment of the key that created it
     * (`environment`): an endpoint created with a test key receives only sandbox
     * events, and one created with a live key receives only production events.
     * Endpoints are listed, read, updated, deleted and tested only with a key of
     * the same environment; with a key of the other environment they return `404`.
     *
     * Delivery follows redirects, and each redirect target is held to the same
     * rules as the registered URL (HTTPS, public address). A redirect to a
     * disallowed target fails the delivery.
     *
     * @returns any Endpoint created
     * @throws ApiError
     */
    public createWebhookEndpoint({
        requestBody,
    }: {
        requestBody: {
            /**
             * HTTPS destination URL. HTTP is rejected.
             */
            url: string;
            /**
             * Array of event types to subscribe to. Use `["*"]` for all events.
             *
             * **Order lifecycle:** `order.created`, `order.paid`, `order.fulfilled`,
             * `order.shipped`, `order.cancelled`, `order.refunded`, `order.updated`
             *
             * Order status events fire whoever changes the status: `order.paid` when the
             * payment status becomes `paid` (including an order created unpaid and later
             * confirmed by the payment provider, a subscription renewal or a wholesale
             * payment), `order.fulfilled` when the order status becomes `shipped` or
             * `delivered`, `order.cancelled` when it becomes `cancelled`, and `order.updated`
             * for any other status change or an edit that changes neither status.
             * `order.refunded` and `payment.refunded` fire when an order is refunded in full
             * and its payment status becomes `refunded`; a return that refunds only part of an
             * order sends `order.refunded` with `partial: true`, `refund_amount` (this
             * return), `refunded_to_date` and `return_id`, and the payment status stays `paid`.
             *
             * **Card disputes:** `order.disputed` (the shopper's bank disputed the card payment
             * for an order or an in-store sale), `order.dispute_updated` (an open dispute moved to
             * another status, for example from `needs_response` to `under_review`; the payload
             * carries the new status and `previous_attributes.status`) and
             * `order.dispute_closed` (the dispute ended).
             * The order stays `paid`: a dispute does not change its payment status. The payload
             * object carries `id`, `order_id`, `sale_id` (one of the two is set), `amount`,
             * `currency`, `reason`, `status` (`needs_response` or `under_review` while open,
             * `won`, `lost` or `closed` once ended), `evidence_due_at` (when the evidence is due,
             * or `null`), `opened_at`, `closed_at` and `outcome` (`won`, `lost` or `closed`, or
             * `null` while open). A dispute on a marketplace order is also announced to each
             * seller's own endpoints for that seller's share, with `marketplace: true`,
             * `split_id` and `share_ratio` on the payload object.
             *
             * **In-store sales:** `sale.completed`, `sale.refunded` — a sale rung up at the
             * point of sale rather than online. Subscribe to these alongside the order events
             * to receive every sale a store makes, whichever channel it came through.
             *
             * **Your connection:** `connection.revoked` — the key pair your application holds
             * for this store was revoked, rotated, deactivated or expired. Only reaches
             * applications connected through Login with GC, and carries `pair_id` so you revoke
             * the affected connection rather than every one you hold for the store.
             *
             * `connection.superseded` — the merchant reconnected from the same application
             * account (the same `account_ref`), so the earlier key pair stays valid for a
             * 24-hour grace period. The payload object carries `pair_id`, `superseded_by_pair_id`,
             * `expires_at`, `account_ref` and `client_id`; switch to the credentials of
             * `superseded_by_pair_id` before `expires_at`.
             *
             * **Store access:** `store.access_suspended` (the store's API access was paused: the
             * store was deactivated, suspended by an operator, or its subscription lapsed past
             * the grace period) and `store.access_restored` (access is back). Requests made with
             * the store's keys are refused while access is suspended; no key is revoked or
             * changed, so treat it as a pause and resume on `store.access_restored`, unlike
             * `connection.revoked`, which ends the connection. The payload object carries
             * `store_id`, `reason` and `occurred_at`. On `store.access_suspended`, `reason` is
             * `deactivated` (the store was switched off), `subscription_lapsed` (the
             * subscription ended or payment was not recovered) or `super_admin` (suspended or
             * banned by the platform operator); on `store.access_restored` it names the reason
             * that was lifted. One event is sent per change, never repeated while the state
             * holds.
             *
             * **Payment lifecycle:** `payment.succeeded`, `payment.failed`, `payment.refunded`
             *
             * **Agent checkouts:** `agent.checkout_intent.created`,
             * `agent.checkout_intent.confirmed`, `agent.checkout_intent.expired` — a checkout
             * an assistant prepared through the Agent API, the shopper's confirmation of it
             * (the order now exists), and one that lapsed unconfirmed. `agent.mandate.triggered`
             * — a shopper's standing instruction found its condition met and a checkout was
             * prepared; the payload carries `confirmation_url` for the shopper to confirm it.
             *
             * **Customer lifecycle:** `customer.created`, `customer.updated`, `customer.deleted`
             *
             * **Newsletter:** `newsletter.subscribed` (a new signup, or a returning subscriber
             * who signs up again), `newsletter.unsubscribed` (the shopper used the one-click
             * unsubscribe link, or the merchant removed them). The payload object carries
             * `id`, `email`, `source` (the label of the signup box, or null), `status`, and
             * `subscribed_at` or `unsubscribed_at`; a status change adds
             * `previous_attributes.status`. A subscriber who signed up through a lead form also
             * carries `name`, `phone` (only with SMS consent), `form_slug` and `answers`.
             *
             * **Lead forms:** `lead_form.submitted` (every submission of a lead form, including a
             * repeat from the same person). The payload object carries `id`, `form_slug`,
             * `email`, `name`, `phone` (only with SMS consent), `answers` (the fields the form
             * shares with apps), `consents`, `source` and `submitted_at`.
             *
             * Endpoints opt in explicitly to the newsletter and lead form events; they are not
             * part of the default subscription.
             *
             * **Inventory & catalog:** `product.created`, `product.updated` (including a
             * product switched off, with `is_active: false`),
             * `product.stock_low`, `product.out_of_stock`
             *
             * **Cart & checkout:** `cart.created`, `cart.updated`, `cart.abandoned` (a signed-in
             * shopper's cart left idle for three hours; sent once per abandonment, so a cart
             * that is changed and abandoned again is announced again), `checkout.abandoned`
             * (not sent when the shopper went on to pay for an order), `wishlist.added`
             *
             * **Gift cards:** `gift_card.issued`, `gift_card.redeemed` (each time the card is
             * used, with the new `balance`, `redemption_count` and `amount_redeemed`),
             * `gift_card.expired`
             *
             * **Promotions:** `promotion.applied` (a promotion was applied to a checkout),
             * `promotion.created`, `promotion.activated` (a promotion went live or was
             * scheduled to), `promotion.deactivated` (a live promotion ended, was paused, or
             * expired). A promotion awaiting approval is not yet a promotion: no event fires
             * while it is a draft, and `promotion.created` arrives when it is approved.
             *
             * **Pricing:** `pricing_rule.created`, `pricing_rule.activated` (a dynamic-pricing
             * rule went live), `pricing_rule.updated` (a live rule's discount, scope, targets,
             * priority, hours, weekdays, channel, currency, conditions or window changed — the
             * prices it produces are now different), and
             * `pricing_rule.deactivated`. Like promotions, a rule awaiting approval emits
             * nothing until it goes live. Subscribe to these if you render prices and need to
             * re-read when the rules behind them change.
             *
             * **Subscribe & Save subscriptions:** `shopper_subscription.created` (a shopper
             * subscribed), `shopper_subscription.activated` (the subscription became active),
             * `shopper_subscription.paused`, `shopper_subscription.resumed`,
             * `shopper_subscription.skipped` (one delivery was skipped),
             * `shopper_subscription.renewal_upcoming` (the shopper was reminded that a renewal is
             * due, with `due_on`), `shopper_subscription.renewed` (a renewal was paid; carries
             * `order_id`, `amount` (major currency units) and `currency`), `shopper_subscription.renewal_failed`
             * (a renewal payment failed; carries `attempts`, `last_error_code` and
             * `next_attempt_at`), `shopper_subscription.action_required` (the shopper must
             * confirm and pay a renewal), `shopper_subscription.past_due` (renewals kept failing),
             * `shopper_subscription.cancelled`, `shopper_subscription.ended` (the subscription
             * reached its end) and `shopper_subscription.updated` (the interval, address, payment
             * method, pause date or cancellation request changed, or a past-due subscription
             * recovered). The payload object carries `id`, `customer_id`, `offer_id`, `status`,
             * `interval_unit`, `interval_count`, `next_run_on`, `renewal_mode`,
             * `cycles_completed`, `cancel_effective_on` and `created_source`; events about a single
             * renewal carry `subscription_id` and `cycle_no` instead. Payment details are never
             * included. Each renewal order also emits the ordinary `order.*` events.
             *
             * **Subscribe & Save offers:** `subscribe_save_offer.created`,
             * `subscribe_save_offer.activated` (the offer went live or resumed),
             * `subscribe_save_offer.paused` and `subscribe_save_offer.archived`. An offer awaiting
             * approval emits nothing while it is a draft; `subscribe_save_offer.created` arrives
             * when it leaves draft. The payload object carries `id`, `name`, `display_label`,
             * `status`, `discount_type`, `discount_value`, `first_order_discount_value`,
             * `intervals`, `applies_to`, `starts_at`, `ends_at`, `free_shipping` and `min_cycles`.
             *
             * **Product fulfilment:** `order_item.fulfilled` (one unit of a download, code,
             * event-ticket or service line was delivered; carries `delivered_at`),
             * `order_item.fulfilment_failed` (a delivery did not complete after repeated attempts;
             * carries `attempts`) and `order_item.fulfilment_voided` (a unit was cancelled, for
             * example by a refund; carries `voided_at` and `void_reason`). A line of quantity 3
             * emits one event per unit. The payload object carries `id`, `order_id`,
             * `order_item_id`, `sale_id`, `sale_item_id` (the order pair for an online order, the
             * sale pair for an in-store sale; the other pair is `null`), `unit_no`, `kind`,
             * `product_id` and `variant_id`. `event_ticket.checked_in` (a ticket was admitted at the
             * door; a multi-day pass fires once per day) carries `id`, `order_id`, `fulfilment_id`,
             * `variant_id`, `event_name`, `entry_label`, `holder_name`, `admits`, `check_in_count`
             * and `checked_in_at`. `code_pool.low` (a code pool is at or below its alert level, at
             * most once a day) carries `name`, `remaining`, `low_stock_alert` and `alerted_at`. Links,
             * codes, files and ticket tokens are never included. These events fire for production
             * orders only.
             *
             * **Bookings:** `booking.created` (a booked time for a service first exists: a request
             * waiting for the store's approval, a booking the store made, or a held time confirmed by
             * its order's payment; a held time is not announced on its own), `booking.updated` (any
             * other change of status: a request approved, declined or lapsed, a check-in, a no-show;
             * or a move to a new start time or provider, which carries `changed_fields` and the old
             * values in `previous_attributes`), `booking.cancelled` (carries `reason`,
             * `within_free_window`, `fee_amount`, `refund_amount` and `fee_outstanding`) and
             * `booking.completed`. The payload object carries `id`, `status`, `product_id`,
             * `variant_id`, `resource_id`, `location_id`, `customer_id`, `customer_name`,
             * `customer_email`, `starts_at`, `ends_at`, `seats`, `source`, `currency`, `price`,
             * `deposit_amount`, `amount_paid`, `order_id`, `order_item_id`, `sale_id`,
             * `reschedule_count`, `confirmed_at`, `checked_in_at`, `completed_at`, `closed_at` and
             * `created_at`. Amounts are in major units (60.00). A booking made with a test key
             * fires in the sandbox environment.
             *
             * **Content & collections:** `collection.created`, `collection.updated`
             * (a product collection was added, its homepage placement / banner changed, **or
             * its membership changed** — products added, removed, or re-ordered). A membership
             * change carries `members_changed: true`, and fires once per collection per change,
             * not once per product.
             *
             * `post.published`, `lookbook.published`, `review.approved` (a review passed
             * moderation and is now visible)
             *
             * **Deletion & restore:** `product.deleted`, `product_variant.deleted`,
             * `promotion.deleted`, `collection.deleted`, `post.deleted`, `lookbook.deleted`,
             * `pricing_rule.deleted`, `customer.deleted`, `subcategory.deleted` — the record
             * has left the API. It no longer appears in any list, cannot be fetched by id, and
             * stops taking effect (a deleted promotion stops discounting; a deleted product
             * cannot be bought). Each carries the record's `id` and `name`, plus `deleted_at`
             * and `restorable_until`.
             *
             * Deleting is reversible for 90 days, so every one of these has a matching
             * `.restored` event (`product.restored`, `promotion.restored`, and so on) that
             * fires when the merchant brings the record back. `restorable_until` tells you how
             * long you have: you may tear down your copy immediately and rebuild it on
             * `.restored`, or hold it until the window closes.
             *
             * Deleting a product also deletes its variants, so a `product.deleted` is followed
             * by a `product_variant.deleted` for each one. Restoring the product restores them
             * together.
             *
             * **Visibility:** `category.activated`, `category.deactivated`,
             * `subcategory.activated`, `subcategory.deactivated`. A category that is switched
             * off is filtered out of every catalog read, so it disappears from your storefront
             * exactly as a deleted one would — these events tell you when that happens.
             * Categories cannot be deleted (they are a fixed platform set a merchant enables or
             * disables), so this is the only lifecycle signal they produce. Subscribe if you
             * render navigation, a category strip, or any layout built from the taxonomy.
             *
             * **Store lifecycle & configuration:** `store.updated` (the store's name,
             * logo, branding, contact details, address, base currency, store settings, or the shopping assistant's name or
             * logo changed — carries a `changed_fields` list, which names
             * `agent_assistant_name` and `agent_assistant_logo_url` for the assistant),
             * `payment_provider.connected` (a payment provider was
             * connected), `shipping_provider.connected` (a shipping-rate provider was
             * connected), `channel.connected` (a sales channel was connected)
             *
             * **Store profile & policies:** `store.profile_updated` (the store's support
             * contact details, addresses, legal identity or social profiles changed — carries
             * `changed_fields`; read the new values from `GET /v1/store/profile`),
             * `store.policy_published` (a legal document was published or republished —
             * carries `slug`, `title`, `version`, `effective_date`, `published_at` and
             * `external_url`), `store.policy_unpublished` (a document was taken down and
             * `GET /v1/store/policies/{slug}` now returns `404` — carries `slug`, `title`,
             * `version` and `unpublished_at`)
             *
             * **Design system:** `store.design_system_updated` (the store's design system
             * changed, or was switched on or off — carries `store_id`, `changed_fields` and
             * `updated_at`; read the new values from `store.brand` in `GET /v1/store/info`)
             *
             * **Feature availability:** `feature.status_changed` — a capability's
             * `feature_status` in `GET /v1/store/info` changed, e.g. the store publishes its
             * first post and `cms` becomes `available`. Carries `feature`,
             * `status`, and `previous_status`, each status one of `available`,
             * `awaiting_data`, `not_in_plan` or `unavailable`. `feature` includes
             * `agentic_commerce` and `agent_hosted_helpers`, so a shopping assistant can
             * follow when the hosted helper tools become available or unavailable. Use this
             * to light up a storefront surface the moment its data exists. See the
             * `automation-webhooks` guide.
             *
             * **Catalog sync & syndication:** `feed.sync.completed` (a scheduled
             * inbound feed-pull finished — carries `source_id`, `source_name`, `format`,
             * `status`, `rows_total`, `rows_created`, `rows_updated`, `rows_skipped`,
             * `rows_failed` and an `errors` list),
             * `channel.sync.completed` (a sales-channel push to Google/Meta/… finished —
             * carries `channel_id`, `provider`, `status`, `items_total`, `items_pushed` and
             * `items_rejected`)
             *
             * **Wholesale (B2B):** for stores with wholesale enabled — the trade itself:
             * `b2b.rfq.created`, `b2b.quote.sent`, `b2b.quote.accepted`, `b2b.quote.rejected`,
             * `b2b.po.issued`, `b2b.po.confirmed`, `b2b.po.fulfilled`,
             * `b2b.invoice.issued`, `b2b.invoice.partially_paid` (a payment arrived and a
             * balance remains — fires for each such payment), `b2b.invoice.paid`,
             * `b2b.invoice.overdue`. On a wholesale marketplace each of these also names the
             * marketplace: a purchase order's `marketplace_order_group_id` (the buyer's order
             * across suppliers), a request for quote's `marketplace_rfq_group_id`, and
             * `paid_through_marketplace: true` on an invoice the marketplace collects
             *
             * **Wholesale credit and approvals:** `b2b.credit.threshold_reached` and
             * `b2b.credit.exhausted` fire when a buyer crosses a share of their credit limit,
             * and `b2b.buyer.on_hold` / `b2b.buyer.released` when they are stopped or let go
             * again. Each fires on the CROSSING, not the level, so a buyer who stays above a
             * threshold produces one event rather than one per order. `b2b.approval.requested`,
             * `b2b.approval.approved` and `b2b.approval.rejected` follow an order the buying
             * organisation routes for internal sign-off before it reaches the supplier.
             *
             * **Wholesale replenishment:** `b2b.replenishment.needed` fires when stock falls to
             * its reorder point, and is the one wholesale event that fires in the BUYER's own
             * store about their own stock rather than in the supplier's. It carries the supplier
             * that line was last bought from, so an automation can raise the reorder rather than
             * only report the need.
             *
             * The store-lifecycle, content, and feature-availability events are designed
             * for automation tools that keep a storefront in step with the store as it
             * grows — the moment a promotion goes live, a collection becomes
             * homepage-eligible, or a licensed capability gains its first data.
             *
             */
            events: Array<string>;
            /**
             * Whether the endpoint is active. Disabled endpoints are skipped on delivery.
             */
            enabled?: boolean;
            /**
             * Opaque key-value pairs for your own reference (not sent in deliveries).
             */
            metadata?: Record<string, any>;
        },
    }): CancelablePromise<{
        webhook_endpoint?: WebhookEndpointWithSecret;
    }> {
        return this.httpRequest.request({
            method: 'POST',
            url: '/v1/webhook_endpoints',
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
     * List webhook endpoints
     * Returns all webhook endpoints for the authenticated store. Soft-deleted endpoints are excluded.
     * @returns any Success
     * @throws ApiError
     */
    public listWebhookEndpoints({
        limit = 50,
        cursor,
    }: {
        limit?: number,
        /**
         * Cursor for pagination (base64-encoded `created_at`)
         */
        cursor?: string,
    }): CancelablePromise<{
        webhook_endpoints?: Array<WebhookEndpoint>;
        pagination?: Pagination;
    }> {
        return this.httpRequest.request({
            method: 'GET',
            url: '/v1/webhook_endpoints',
            query: {
                'limit': limit,
                'cursor': cursor,
            },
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
     * Get a webhook endpoint
     * Returns full details for a single endpoint including delivery statistics.
     * @returns any Success
     * @throws ApiError
     */
    public getWebhookEndpoint({
        id,
    }: {
        id: string,
    }): CancelablePromise<{
        webhook_endpoint?: WebhookEndpointWithStats;
    }> {
        return this.httpRequest.request({
            method: 'GET',
            url: '/v1/webhook_endpoints/{id}',
            path: {
                'id': id,
            },
            errors: {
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
     * Update a webhook endpoint
     * Partially update a webhook endpoint. All fields are optional.
     * @returns any Endpoint updated
     * @throws ApiError
     */
    public updateWebhookEndpoint({
        id,
        requestBody,
    }: {
        id: string,
        requestBody: {
            /**
             * New HTTPS destination URL.
             */
            url?: string;
            /**
             * Updated event subscription list. Replaces existing list entirely.
             */
            events?: Array<string>;
            /**
             * Enable or disable the endpoint.
             */
            enabled?: boolean;
            /**
             * Updated metadata. Replaces existing metadata entirely.
             */
            metadata?: Record<string, any>;
        },
    }): CancelablePromise<{
        webhook_endpoint?: WebhookEndpoint;
    }> {
        return this.httpRequest.request({
            method: 'PATCH',
            url: '/v1/webhook_endpoints/{id}',
            path: {
                'id': id,
            },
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
     * Delete a webhook endpoint
     * Soft-deletes the endpoint. In-flight deliveries are not cancelled.
     * @returns any Endpoint deleted
     * @throws ApiError
     */
    public deleteWebhookEndpoint({
        id,
    }: {
        id: string,
    }): CancelablePromise<{
        success?: boolean;
        message?: string;
    }> {
        return this.httpRequest.request({
            method: 'DELETE',
            url: '/v1/webhook_endpoints/{id}',
            path: {
                'id': id,
            },
            errors: {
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
     * Send a test event
     * Sends a synthetic test payload to the endpoint immediately. Useful for verifying
     * signature verification and endpoint connectivity during integration. The
     * `data.object` contains placeholder values, not real store data.
     *
     * The envelope carries two flags your handler can branch on:
     * - **`test: true`** — marks this as a synthetic payload with fake data; skip
     * any side effects (don't fulfil, charge, or persist). Only events from this
     * endpoint carry it.
     * - **`livemode`** — `false` when this request is authenticated with a test
     * key, `true` with a live key. Independent of `test`: it reflects the key's
     * environment, not whether the payload is synthetic.
     *
     * @returns any Test delivery attempted
     * @throws ApiError
     */
    public sendTestWebhookEvent({
        id,
        requestBody,
    }: {
        id: string,
        requestBody?: {
            /**
             * The event type to simulate.
             */
            event_type?: 'order.created' | 'order.paid' | 'order.fulfilled' | 'order.shipped' | 'order.cancelled' | 'payment.succeeded' | 'payment.failed' | 'customer.created' | 'newsletter.subscribed' | 'lead_form.submitted' | 'product.created' | 'product.stock_low' | 'cart.abandoned' | 'checkout.abandoned' | 'wishlist.added' | 'gift_card.issued' | 'promotion.applied' | 'b2b.po.confirmed' | 'b2b.invoice.issued' | 'b2b.credit.exhausted' | 'b2b.approval.approved' | 'b2b.replenishment.needed' | 'promotion.activated' | 'pricing_rule.activated' | 'collection.created' | 'post.published' | 'review.approved' | 'store.updated' | 'store.profile_updated' | 'store.policy_published' | 'store.policy_unpublished' | 'store.design_system_updated' | 'payment_provider.connected' | 'feature.status_changed' | 'product.deleted' | 'product.restored' | 'promotion.deleted' | 'sale.completed' | 'sale.refunded' | 'connection.revoked' | 'connection.superseded' | 'store.access_suspended' | 'store.access_restored' | 'shopper_subscription.created' | 'shopper_subscription.renewed' | 'shopper_subscription.renewal_failed' | 'shopper_subscription.cancelled' | 'subscribe_save_offer.activated' | 'order_item.fulfilled' | 'order_item.fulfilment_failed' | 'order_item.fulfilment_voided' | 'event_ticket.checked_in' | 'code_pool.low' | 'order.disputed' | 'order.dispute_updated' | 'order.dispute_closed' | 'booking.created' | 'booking.updated' | 'booking.cancelled' | 'booking.completed';
        },
    }): CancelablePromise<{
        success?: boolean;
        event_id?: string;
        event_type?: string;
        endpoint_url?: string;
        status_code?: number | null;
        response_body?: string | null;
    }> {
        return this.httpRequest.request({
            method: 'POST',
            url: '/v1/webhook_endpoints/{id}/test',
            path: {
                'id': id,
            },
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
     * List webhook events
     * Returns the event log for your store in reverse-chronological order.
     * Use this for debugging delivery failures or auditing event history.
     *
     * A test key returns only sandbox events and a live key only production
     * events. Requesting the other environment returns `403`.
     *
     * @returns any Success
     * @throws ApiError
     */
    public listWebhookEvents({
        type,
        environment,
        limit = 50,
        cursor,
    }: {
        /**
         * Filter by event type (e.g. `order.paid`)
         */
        type?: string,
        /**
         * Must match the calling key's environment (`sandbox` for a test key,
         * `production` for a live key). The key's environment is applied whether or
         * not this parameter is sent; a different value returns `403`.
         *
         */
        environment?: 'production' | 'sandbox',
        limit?: number,
        /**
         * Cursor for pagination (base64-encoded `created_at`)
         */
        cursor?: string,
    }): CancelablePromise<{
        webhook_events?: Array<WebhookEvent>;
        pagination?: Pagination;
    }> {
        return this.httpRequest.request({
            method: 'GET',
            url: '/v1/webhook_events',
            query: {
                'type': type,
                'environment': environment,
                'limit': limit,
                'cursor': cursor,
            },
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
     * Get a webhook event
     * Returns a single event with all its delivery attempts across all endpoints.
     * An event from the other environment than the calling key returns `404`.
     *
     * @returns any Success
     * @throws ApiError
     */
    public getWebhookEvent({
        id,
    }: {
        /**
         * Event ID (e.g. `evt_2026-05-20-abc123`)
         */
        id: string,
    }): CancelablePromise<{
        webhook_event?: WebhookEventWithDeliveries;
    }> {
        return this.httpRequest.request({
            method: 'GET',
            url: '/v1/webhook_events/{id}',
            path: {
                'id': id,
            },
            errors: {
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
     * Retry a webhook event
     * Queues a re-delivery of the event to every enabled endpoint of the same environment that is
     * subscribed to its event type, and answers `202` at once; the deliveries are sent in the
     * background and do not hold the request. Each re-delivery is recorded as a new attempt in the
     * delivery log, where its outcome appears (`GET /v1/webhook_events/{id}`). An endpoint whose
     * delivery is already due is not queued a second time, so sending the request again is safe.
     * An event from the other environment than the calling key returns `404`.
     *
     * @returns any Retry accepted; the deliveries are queued.
     * @throws ApiError
     */
    public retryWebhookEvent({
        id,
    }: {
        /**
         * Event ID
         */
        id: string,
    }): CancelablePromise<{
        event_id: string;
        status: 'accepted';
        /**
         * Number of endpoints queued.
         */
        queued?: number;
        /**
         * Number of enabled endpoints subscribed to the event type.
         */
        total_endpoints?: number;
        /**
         * Always `null`; a single request queues every subscribed endpoint.
         */
        next_offset?: number | null;
    }> {
        return this.httpRequest.request({
            method: 'POST',
            url: '/v1/webhook_events/{id}/retry',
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
