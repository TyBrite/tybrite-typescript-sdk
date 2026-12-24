/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { AdEventResponse } from '../models/AdEventResponse';
import type { AdSlotResponse } from '../models/AdSlotResponse';
import type { MarketplaceB2bApplication } from '../models/MarketplaceB2bApplication';
import type { MarketplaceB2bBuyer } from '../models/MarketplaceB2bBuyer';
import type { MarketplaceB2bCheckout } from '../models/MarketplaceB2bCheckout';
import type { MarketplaceB2bInvoice } from '../models/MarketplaceB2bInvoice';
import type { MarketplaceB2bLines } from '../models/MarketplaceB2bLines';
import type { MarketplaceB2bOrder } from '../models/MarketplaceB2bOrder';
import type { MarketplaceB2bPrices } from '../models/MarketplaceB2bPrices';
import type { MarketplaceB2bQuoteAcceptance } from '../models/MarketplaceB2bQuoteAcceptance';
import type { MarketplaceB2bRfq } from '../models/MarketplaceB2bRfq';
import type { MarketplaceB2bRfqResult } from '../models/MarketplaceB2bRfqResult';
import type { MarketplaceCheckoutQuote } from '../models/MarketplaceCheckoutQuote';
import type { MarketplaceCheckoutResponse } from '../models/MarketplaceCheckoutResponse';
import type { MarketplaceCollectionDetail } from '../models/MarketplaceCollectionDetail';
import type { MarketplaceCollectionListResponse } from '../models/MarketplaceCollectionListResponse';
import type { MarketplaceInfoResponse } from '../models/MarketplaceInfoResponse';
import type { MarketplaceMerchantDirectory } from '../models/MarketplaceMerchantDirectory';
import type { MarketplaceShippingDestination } from '../models/MarketplaceShippingDestination';
import type { MarketplaceShippingSelection } from '../models/MarketplaceShippingSelection';
import type { StoreInfoResponse } from '../models/StoreInfoResponse';
import type { UnifiedCustomerProfile } from '../models/UnifiedCustomerProfile';
import type { CancelablePromise } from '../core/CancelablePromise';
import type { BaseHttpRequest } from '../core/BaseHttpRequest';
export class MarketplaceService {
    constructor(public readonly httpRequest: BaseHttpRequest) {}
    /**
     * Check out a multi-merchant cart
     * Create a single order for a cart that contains items from multiple merchants
     * in the marketplace, and start a payment for the whole basket. Each item names
     * the merchant it belongs to; items are validated against the marketplace catalog,
     * commission is resolved per merchant, and one payment covers the entire order.
     *
     * The response includes a `client_secret` to complete the payment on the
     * storefront and a per-merchant breakdown of gross, discount, commission, and net
     * amounts. Once payment succeeds, the order finalizes automatically — no further
     * call is required.
     *
     * **Who sells to the shopper.** The marketplace decides whether it sells to shoppers or each
     * merchant does, and `seller_of_record` reports which. Either way the shopper makes one payment
     * to the marketplace for the whole basket, so the card statement shows the marketplace, and the
     * marketplace pays each merchant after fulfilment. When each merchant sells, the order and
     * receipt read "Sold by" that merchant, and refunds and tax follow the marketplace's settings.
     * Item prices are the same in both cases.
     *
     * **Tax.** The marketplace also decides who charges tax, and `tax_collector` reports which.
     * When the marketplace collects it, every merchant's items and delivery are taxed through the
     * marketplace's automatic tax calculation for the shopper's address when it has one, otherwise at
     * the marketplace's own flat rate. When each merchant collects it, each merchant's part is taxed at that
     * merchant's own store tax settings and each merchant's order carries its own tax. Tax added on
     * top of prices is in `tax_total` and in `total_amount`; tax already included in prices is not
     * added again. The same tax is shown before payment on `POST /v1/cart/checkout/quote`, per
     * merchant in `sellers[].tax`. Tax that cannot be worked out at that moment never refuses the
     * sale: the marketplace's flat rate applies when it collects, and a merchant's part is charged
     * no tax when that merchant collects.
     *
     * **Which key sees what.** A publishable operator key (a storefront's browser) and a secret
     * operator key (the operator's server) can both check out. The operator's terms in
     * `merchant_breakdown` (`commission_amount`, `net_amount`, `commission_rule_id`,
     * `shipping_amount`, `shipping_retained`, `shipping_commission`) are returned to the secret key
     * only, including on an idempotent replay.
     *
     * **Discounts.** Pass the optional `discounts` array to apply a merchant's own
     * promotion or gift card to that merchant's portion of the basket — each entry
     * names the `merchant_store_id` and an optional `promotion_id` and/or
     * `gift_card_code`, and the discount reduces only that merchant's subtotal.
     * Marketplace-wide promotions run by the operator apply automatically; you do not
     * pass them. The response reports `discount_total`, the
     * `operator_funded_discount` (the share the operator funded), a per-merchant
     * `discount_breakdown`, and `discount_amount` plus `merchant_gross` on each
     * `merchant_breakdown` entry.
     *
     * 🛡️ **The server is the price authority (anti-tampering).** You never send money
     * amounts on this call — only identifiers. Each item's price is recomputed from the
     * marketplace catalog, and a `discounts` entry only *names* a `promotion_id` /
     * `gift_card_code`; the server independently resolves the actual discount that
     * merchant's promotion or gift card grants (and the operator-funded share),
     * computes every `gross`, `discount_amount`, `merchant_gross`, commission, and the
     * payment total from those resolved values, and charges exactly that. A named
     * discount that doesn't validate (expired, ineligible, wrong store) is rejected with
     * `400 discount_invalid` rather than silently applied. There is no client-supplied
     * `discount_amount` or per-item price to tamper with — a manipulated basket cannot
     * lower what is charged. The resolved breakdown is then held server-side and used
     * verbatim to finalize the order after payment succeeds; nothing the client sends
     * after checkout can change what each merchant is paid.
     *
     * **Shipping.** Each merchant's items are delivered, and priced, separately: one shipping
     * line per merchant. By default each merchant's own delivery rates price their line, from
     * the `shipping_destination` (or the `shipping_address`, which is located when no
     * destination is sent). The marketplace may instead charge a flat rate per merchant, and may
     * set a free-shipping threshold: a merchant whose items total at least that much ships free.
     * To offer carrier options, send a street `shipping_address` and a `parcel` per merchant in
     * `shipping_selections` to `POST /v1/cart/checkout/quote`; to choose one, send its `rate_id`
     * here. Shipping is paid to whoever ships the items — the merchant, or the marketplace when
     * it ships on the merchant's behalf. `total_amount` includes shipping, `shipping_total`
     * reports it, and `shipping_breakdown` lists each merchant's line. A shipping amount is never
     * read from the request. The same computation runs on `POST /v1/cart/checkout/quote`, so the
     * shopper can see each line before paying.
     *
     * Stock is reserved at checkout: the items are held against each merchant's
     * inventory immediately so concurrent shoppers cannot oversell the last units,
     * and the hold becomes a real stock reduction when payment succeeds. If an item
     * cannot be held, the call returns `400 insufficient_stock` and no order or
     * payment is created. Holds expire automatically if payment is never completed,
     * returning the stock to availability.
     *
     * **The shopper.** Send the shopper's credential to tie the purchase to them: a
     * Galactic Core shopper session in `x-auth-token` (also accepted as
     * `x-customer-token`), or an assertion signed by the marketplace's own backend in
     * `x-external-auth`. With neither, the checkout is a guest checkout. The purchase is
     * recorded against that credential, which is what later lets the shopper see it in
     * `GET /v1/customers/me`, return it, and dispute it. A guest purchase becomes
     * visible to an account once that account has verified its email address with a
     * one-time code.
     *
     * **Wallet.** A signed-in shopper can spend their marketplace wallet balance: send
     * `wallet_amount` to spend up to that much, or `use_wallet: true` to spend as much
     * as the checkout allows. The balance is held while payment is pending and returned
     * if the payment fails or is abandoned. The charge never falls below the payment
     * provider's minimum for the currency, so a wallet cannot pay for a whole basket.
     * The response reports `wallet_applied`, and `total_amount` is the amount charged
     * after it. Each merchant is still paid their full net: the marketplace operator
     * funds the wallet.
     *
     * Currency: every price is charged in the marketplace's currency. A merchant who prices in
     * another currency is converted with the exchange rate the marketplace sets for that currency —
     * items, the merchant's discounts, gift-card amounts and delivery fees alike, each rounded to
     * the marketplace currency's decimal places. A merchant whose currency has no rate in the
     * marketplace cannot be bought from there (`400 item_currency_unsupported`).
     *
     * Shipping: each merchant's items are priced by that merchant's delivery rates, converted to
     * the marketplace's currency with the marketplace's exchange rate; items the marketplace ships
     * itself are priced by the marketplace's own delivery rates (`pricing: operator_rate`). A
     * marketplace flat rate or free-shipping threshold overrides both.
     *
     * Shipping errors: `400 shipping_destination_required` when a merchant's delivery rate needs
     * a location and none can be found, `400 shipping_not_deliverable` when a merchant (or the
     * marketplace, for items it ships) does not deliver to the address, `400
     * shipping_currency_unsupported` when the marketplace has no exchange rate for the currency a
     * merchant's delivery rates are set in, `400 shipping_rate_invalid` when a chosen carrier option is unknown,
     * expired, not in the marketplace's currency, or chosen for items the marketplace ships itself,
     * and `502 shipping_unavailable` when shipping cannot be priced right now.
     *
     * Requires the marketplace operator key.
     *
     * Send an `Idempotency-Key` header to make a retry safe: a repeat of the same request with the
     * same key returns the purchase the first attempt created (`200`, the same `order_group_id` and
     * PaymentIntent) instead of creating a second order, holding stock twice or raising a second
     * charge. Keys are unique per marketplace and environment.
     *
     * @returns MarketplaceCheckoutResponse A repeat of an earlier checkout with the same `Idempotency-Key` and body. The body is the original checkout's result, with the same `order_group_id` and `payment_intent_id`.
     * @throws ApiError
     */
    public marketplaceCheckout({
        requestBody,
        idempotencyKey,
        xAuthToken,
        xCustomerToken,
        xExternalAuth,
    }: {
        requestBody: {
            /**
             * The cart line items to check out.
             */
            items: Array<{
                product_id?: string;
                variant_id: string;
                /**
                 * The merchant that sells this item.
                 */
                merchant_store_id: string;
                quantity: number;
            }>;
            customer_email: string;
            customer_name?: string;
            customer_phone?: string;
            /**
             * ISO currency code for the order. Defaults to USD.
             */
            currency?: string;
            /**
             * Where the order is going (`line1`, `line2`, `city`, `state`, `postal_code`, `country`). Located to price shipping when `shipping_destination` is omitted.
             */
            shipping_address?: Record<string, any>;
            shipping_destination?: MarketplaceShippingDestination;
            /**
             * Optional per-merchant shipping choices: a carrier option (`rate_id`) returned by `POST /v1/cart/checkout/quote`. Without one, the merchant's own delivery rate applies.
             */
            shipping_selections?: Array<MarketplaceShippingSelection>;
            billing_address?: Record<string, any>;
            /**
             * Spend up to this much of the signed-in shopper's marketplace wallet on this checkout. Capped by the balance and by the payment provider's minimum charge.
             */
            wallet_amount?: number;
            /**
             * Spend as much of the signed-in shopper's wallet as the checkout allows.
             */
            use_wallet?: boolean;
            /**
             * Optional per-merchant discounts. Each entry applies a merchant's own promotion and/or gift card to that merchant's portion of the basket, reducing only that merchant's subtotal. Marketplace-wide promotions run by the operator apply automatically and are not passed here.
             */
            discounts?: Array<{
                /**
                 * The merchant whose portion of the basket this discount applies to.
                 */
                merchant_store_id: string;
                /**
                 * The merchant's own promotion to apply.
                 */
                promotion_id?: string;
                /**
                 * A gift card code to redeem against this merchant's portion.
                 */
                gift_card_code?: string;
            }>;
            /**
             * Where the shopper came from, recorded so the sale is credited to the right traffic source in the merchant's reports, and to the advertising campaign that earned it. The same fields are also accepted at the top level of this request body if you already send them that way. Every field is optional; values that are not recognisable as what the field names are ignored. Each seller's order in the basket keeps a copy.
             */
            attribution?: {
                /**
                 * The shopper's storefront session, linking the order to their visit.
                 */
                session_id?: string;
                utm_source?: string;
                utm_medium?: string;
                /**
                 * The campaign tag the shopper arrived with. For a marketplace's own advertising it is the campaign id carried on the ad's link.
                 */
                utm_campaign?: string;
                /**
                 * The paid keyword the shopper searched.
                 */
                utm_term?: string;
                /**
                 * The creative or placement the shopper clicked.
                 */
                utm_content?: string;
                /**
                 * The Google ad click id captured on landing. Forward the captured value unchanged.
                 */
                gclid?: string;
                /**
                 * The Google ad click id for iOS app-to-web traffic, captured on landing.
                 */
                gbraid?: string;
                /**
                 * The Google ad click id for iOS web-to-app traffic, captured on landing.
                 */
                wbraid?: string;
                /**
                 * The Meta (Facebook and Instagram) ad click id captured on landing.
                 */
                fbclid?: string;
                /**
                 * The value of the shopper's `_fbc` browser cookie (`fb.<n>.<timestamp>.<click id>`).
                 */
                fbc?: string;
                /**
                 * The value of the shopper's `_fbp` browser cookie (`fb.<n>.<timestamp>.<random number>`).
                 */
                fbp?: string;
                /**
                 * When the shopper last clicked the ad. A click is credited to a campaign only while it is inside that campaign's click window; without this field the order is credited on the tag alone.
                 */
                clicked_at?: string;
                /**
                 * What the shopper agreed to for advertising. Conversions are reported to an advertising platform only where this permits it: in the European Economic Area and where the country is unknown, `ad_user_data` must be `granted`.
                 */
                ad_consent?: {
                    ad_user_data?: 'granted' | 'denied' | 'unspecified';
                    ad_personalization?: 'granted' | 'denied' | 'unspecified';
                    /**
                     * The shopper's region (`EEA`, `UK`, `CH`, or an ISO country code) when the storefront resolves it; otherwise the delivery country decides.
                     */
                    jurisdiction?: string;
                };
                referrer?: string;
            };
        },
        /**
         * A unique key for this checkout attempt. Repeating the request with the same key and the same body returns the original result with `200`; the same key with a different body is refused with `409 idempotency_conflict`.
         */
        idempotencyKey?: string,
        /**
         * Session token of a shopper signed in through Galactic Core, tying the checkout to their account rather than treating it as a guest checkout. Optional; send at most one shopper credential.
         */
        xAuthToken?: string,
        /**
         * Alias of `x-auth-token`.
         */
        xCustomerToken?: string,
        /**
         * A shopper assertion signed by the marketplace's own backend with the marketplace's signing secret, for marketplaces that run their own sign-in. The claim carries `external_id`, `iat` and `exp` (at most 300 seconds apart), and optionally `email` with `email_verified: true`. Optional; send at most one shopper credential.
         */
        xExternalAuth?: string,
    }): CancelablePromise<MarketplaceCheckoutResponse> {
        return this.httpRequest.request({
            method: 'POST',
            url: '/v1/cart/checkout',
            headers: {
                'Idempotency-Key': idempotencyKey,
                'x-auth-token': xAuthToken,
                'x-customer-token': xCustomerToken,
                'x-external-auth': xExternalAuth,
            },
            body: requestBody,
            mediaType: 'application/json',
            errors: {
                400: `Invalid request - malformed data or missing required fields`,
                401: `Authentication failed. \`unauthorized\` means the API key is missing or invalid, or the \`x-auth-token\` header is absent. \`invalid_token\` means the \`x-auth-token\` is not a valid sign-in token for this store and environment: expired, revoked, issued by another store, or malformed. A storefront refreshes the session once with \`POST /v1/auth/refresh\` and treats the shopper as signed out if that fails.`,
                402: `The store's subscription is not active, or the store is deactivated. Every API-keyed request for that store answers \`402\` with \`subscription_expired\` until the subscription is renewed.`,
                403: `Insufficient permissions for this key. A GC Connect key that was not granted the operation's scope (for example \`agent:read\` or \`orders:write\`) receives \`insufficient_scope\`, and the message names the scope. A request that needs a secret key (a publishable key on a write, whatever scopes it holds), or a marketplace operator key calling a single-store operation, receives \`forbidden\`. A store whose plan does not include the feature the route belongs to receives \`feature_not_available\`, whatever the key. A publishable key limited to the products that carry any of its tags receives \`out_of_scope\` for a product, variant, promotion, review or quote line outside its slice, and \`endpoint_not_allowed\` on a route that has no slice behaviour. A request that identifies a customer (\`x-auth-token\`, \`x-external-auth\` or \`x-idp-token\`) whose account has been closed receives \`account_closed\`.`,
                404: `Resource not found`,
                409: `The marketplace has not finished connecting its payment account, so it cannot take payment yet (\`provider_not_live\`); or the \`Idempotency-Key\` was already used with a different body (\`idempotency_conflict\`), names a checkout still being processed (\`idempotency_in_progress\`), or names a checkout that did not complete (\`idempotency_failed\` — retry with a new key); or a seller in the basket is not taking orders (\`store_closed\`, with the sellers in \`details.merchant_store_ids\`). Nothing is held or charged.`,
                500: `Internal server error. A 5xx response never carries \`details\`.`,
                502: `The payment provider could not be reached or rejected the request (\`provider_error\`), or shipping could not be priced (\`shipping_unavailable\`). No order is created.`,
            },
        });
    }
    /**
     * Quote a multi-merchant checkout
     * What `POST /v1/cart/checkout` will charge for this basket, per merchant, before the
     * shopper pays — including each merchant's shipping line. It takes the same body and runs
     * the same computation as the checkout, but holds no stock, creates no order and starts no
     * payment, so it can be called as the shopper edits their basket or their address.
     *
     * Each merchant's items are priced for delivery separately: by that merchant's own delivery
     * rates for the destination, or by the marketplace's flat rate per merchant, and free when
     * the merchant's items reach the marketplace's free-shipping threshold. When the request
     * carries a street `shipping_address` and a `parcel` for a merchant in
     * `shipping_selections`, that merchant's carrier options are listed in `rates`; send the
     * chosen option's `rate_id` (and `rate_source`) to the checkout. Carrier options are not
     * offered for items the marketplace ships itself.
     *
     * The quote never includes commission or what a merchant is paid.
     *
     * Requires the marketplace operator key (a publishable key is enough).
     *
     * @returns MarketplaceCheckoutQuote The basket's price, per merchant, including shipping.
     * @throws ApiError
     */
    public marketplaceCheckoutQuote({
        requestBody,
    }: {
        requestBody: {
            items: Array<{
                product_id?: string;
                variant_id: string;
                merchant_store_id: string;
                quantity: number;
            }>;
            currency?: string;
            /**
             * Used as the recipient name on carrier options.
             */
            customer_name?: string;
            /**
             * Where the order is going (`line1`, `line2`, `city`, `state`, `postal_code`, `country`). Located to price shipping when `shipping_destination` is omitted, and needed for carrier options.
             */
            shipping_address?: Record<string, any>;
            shipping_destination?: MarketplaceShippingDestination;
            shipping_selections?: Array<MarketplaceShippingSelection>;
            /**
             * The same per-merchant discounts the checkout accepts.
             */
            discounts?: Array<{
                merchant_store_id: string;
                promotion_id?: string;
                gift_card_code?: string;
            }>;
        },
    }): CancelablePromise<MarketplaceCheckoutQuote> {
        return this.httpRequest.request({
            method: 'POST',
            url: '/v1/cart/checkout/quote',
            body: requestBody,
            mediaType: 'application/json',
            errors: {
                400: `The basket is invalid (\`invalid_request\`, \`insufficient_stock\`, \`currency_mismatch\`, \`discount_invalid\`), a merchant's currency has no exchange rate in the marketplace (\`item_currency_unsupported\`), no location could be found for a merchant priced by location (\`shipping_destination_required\`), a merchant or the marketplace does not deliver to the address (\`shipping_not_deliverable\`), the marketplace has no exchange rate for a merchant's delivery-rate currency (\`shipping_currency_unsupported\`), or a chosen carrier option cannot be used (\`shipping_rate_invalid\`).`,
                401: `Authentication failed - invalid or missing API key`,
                402: `The store's subscription is not active, or the store is deactivated. Every API-keyed request for that store answers \`402\` with \`subscription_expired\` until the subscription is renewed.`,
                403: `Insufficient permissions for this key. A GC Connect key that was not granted the operation's scope (for example \`agent:read\` or \`orders:write\`) receives \`insufficient_scope\`, and the message names the scope. A request that needs a secret key (a publishable key on a write, whatever scopes it holds), or a marketplace operator key calling a single-store operation, receives \`forbidden\`. A store whose plan does not include the feature the route belongs to receives \`feature_not_available\`, whatever the key. A publishable key limited to the products that carry any of its tags receives \`out_of_scope\` for a product, variant, promotion, review or quote line outside its slice, and \`endpoint_not_allowed\` on a route that has no slice behaviour.`,
                404: `Resource not found`,
                409: `The marketplace has not finished connecting its payment account, or a live key names a marketplace whose payment account is a test one (\`provider_not_live\`), or a sandbox key names one that takes live payments (\`provider_not_test_mode\`), or a gift card has less available than the basket needs because another checkout is using it (\`gift_card_unavailable\`), or a seller in the basket is not taking orders (\`store_closed\`, with the sellers in \`details.merchant_store_ids\`).`,
                429: `Too many requests. Three distinct \`429\` codes: \`rate_limited\` (an abuse throttle — too many requests too fast; carries an \`X-RateLimit-Scope: abuse\` header and is NOT counted against your monthly quota), \`guest_limit_reached\` (the same per-address throttle, answered to a guest, a request with no shopper credential, whose per-address hourly budget at this store is lower than a signed-in shopper's) and \`quota_exceeded\` (your plan's monthly request allowance is reached).
                \`guest_limit_reached\` carries \`details\`: \`scope\` is \`guest\`, \`bucket\` is \`browse\`, \`limit\` is the guest budget, \`window_seconds\` is \`3600\`, \`remaining\` is \`0\`, \`reset\` and \`retry_after\` say when the hour ends, \`signed_in_limit\` is the signed-in shopper's budget and \`sign_in_raises_limit\` is \`true\`. A storefront shows its sign-in prompt for this code. A signed-in shopper, and a guest whose budget is not lower than the signed-in one, get \`rate_limited\`.
                On a throttle refusal (\`rate_limited\`, \`guest_limit_reached\`) \`X-RateLimit-Limit\`, \`X-RateLimit-Remaining\` and \`X-RateLimit-Reset\` describe the window that refused the request (the hour, the day or the per-address hour) and \`Retry-After\` is the time until it ends. On \`quota_exceeded\` they describe the monthly allowance.`,
                500: `Internal server error. A 5xx response never carries \`details\`.`,
                502: `Shipping could not be priced right now (\`shipping_unavailable\`).`,
            },
        });
    }
    /**
     * Get the signed-in shopper's unified marketplace profile
     * Return a marketplace shopper's profile and their order history across every
     * merchant in this marketplace.
     *
     * A purchase belongs to the shopper when it was placed with their credential. A
     * purchase made as a guest belongs to them once they have verified the email address
     * it was bought with, by verifying a one-time code or following a sign-in link;
     * registering an account with that address is not enough. `customer.email_verified`
     * reports which applies. A marketplace shopper holds no customer record with any
     * merchant, so `customer.ids` is empty.
     *
     * The name, phone and marketing-consent answer given at sign-up are the shopper's profile from the moment
     * their account exists: a shopper who has not ordered yet receives `200` with that profile and empty
     * `stores` and `orders`, and a name or phone on the profile takes precedence over what a later checkout
     * carried. `404` means the shopper has neither a profile nor a purchase in this marketplace (for example a
     * shopper signed in through the marketplace's own sign-in with `x-external-auth` who has not ordered).
     *
     * Requires the marketplace operator key plus exactly one shopper credential:
     * `x-auth-token` (a Galactic Core shopper session, also accepted as
     * `X-Customer-Token`) or `x-external-auth` (an assertion signed with the
     * marketplace's signing secret).
     *
     * @returns UnifiedCustomerProfile The shopper's marketplace profile.
     * @throws ApiError
     */
    public getMarketplaceCustomer({
        xAuthToken,
        xCustomerToken,
        xExternalAuth,
    }: {
        /**
         * The signed-in shopper's session token, obtained when the shopper logs in.
         */
        xAuthToken?: string,
        /**
         * Alias of `x-auth-token`.
         */
        xCustomerToken?: string,
        /**
         * A shopper assertion signed by the marketplace's own backend with the marketplace's signing secret: `external_id`, `iat` and `exp` (at most 300 seconds apart), and optionally `email` with `email_verified: true`.
         */
        xExternalAuth?: string,
    }): CancelablePromise<UnifiedCustomerProfile> {
        return this.httpRequest.request({
            method: 'GET',
            url: '/v1/customers/me',
            headers: {
                'x-auth-token': xAuthToken,
                'X-Customer-Token': xCustomerToken,
                'x-external-auth': xExternalAuth,
            },
            errors: {
                400: `Invalid request - malformed data or missing required fields`,
                401: `Authentication failed. \`unauthorized\` means the API key is missing or invalid, or the \`x-auth-token\` header is absent. \`invalid_token\` means the \`x-auth-token\` is not a valid sign-in token for this store and environment: expired, revoked, issued by another store, or malformed. A storefront refreshes the session once with \`POST /v1/auth/refresh\` and treats the shopper as signed out if that fails.`,
                402: `The store's subscription is not active, or the store is deactivated. Every API-keyed request for that store answers \`402\` with \`subscription_expired\` until the subscription is renewed.`,
                403: `Insufficient permissions for this key. A GC Connect key that was not granted the operation's scope (for example \`agent:read\` or \`orders:write\`) receives \`insufficient_scope\`, and the message names the scope. A request that needs a secret key (a publishable key on a write, whatever scopes it holds), or a marketplace operator key calling a single-store operation, receives \`forbidden\`. A store whose plan does not include the feature the route belongs to receives \`feature_not_available\`, whatever the key. A publishable key limited to the products that carry any of its tags receives \`out_of_scope\` for a product, variant, promotion, review or quote line outside its slice, and \`endpoint_not_allowed\` on a route that has no slice behaviour. A request that identifies a customer (\`x-auth-token\`, \`x-external-auth\` or \`x-idp-token\`) whose account has been closed receives \`account_closed\`.`,
                404: `Resource not found`,
                500: `Internal server error. A 5xx response never carries \`details\`.`,
            },
        });
    }
    /**
     * Get the signed-in shopper's marketplace wallet
     * Return the shopper's marketplace wallet: the balance the marketplace has credited
     * them (for example when a dispute is decided as credit rather than a refund) and the
     * credits that make it up. The balance is spendable at this marketplace's checkout
     * with `wallet_amount` or `use_wallet`. It is held by the marketplace, not by any
     * merchant, and is separate in sandbox and production.
     *
     * Requires the marketplace operator key plus exactly one shopper credential, as for
     * `GET /v1/customers/me`.
     *
     * @returns any The shopper's wallet.
     * @throws ApiError
     */
    public getMarketplaceWallet({
        xAuthToken,
        xCustomerToken,
        xExternalAuth,
    }: {
        /**
         * The signed-in shopper's session token.
         */
        xAuthToken?: string,
        /**
         * Alias of `x-auth-token`.
         */
        xCustomerToken?: string,
        /**
         * A shopper assertion signed with the marketplace's signing secret.
         */
        xExternalAuth?: string,
    }): CancelablePromise<{
        data?: {
            /**
             * Spendable balance, in `currency`.
             */
            balance?: number;
            /**
             * The marketplace's settlement currency.
             */
            currency?: string | null;
            /**
             * The most recent credits, newest first (up to 50).
             */
            credits?: Array<{
                id?: string;
                /**
                 * The amount credited.
                 */
                amount?: number;
                /**
                 * What remains of this credit.
                 */
                balance?: number;
                currency?: string | null;
                status?: 'active' | 'depleted' | 'expired' | 'void';
                /**
                 * Why the credit was issued, for example `dispute`.
                 */
                source?: string;
                expires_at?: string | null;
                created_at?: string;
            }>;
        };
    }> {
        return this.httpRequest.request({
            method: 'GET',
            url: '/v1/customers/me/wallet',
            headers: {
                'x-auth-token': xAuthToken,
                'X-Customer-Token': xCustomerToken,
                'x-external-auth': xExternalAuth,
            },
            errors: {
                400: `Invalid request - malformed data or missing required fields`,
                401: `Authentication failed. \`unauthorized\` means the API key is missing or invalid, or the \`x-auth-token\` header is absent. \`invalid_token\` means the \`x-auth-token\` is not a valid sign-in token for this store and environment: expired, revoked, issued by another store, or malformed. A storefront refreshes the session once with \`POST /v1/auth/refresh\` and treats the shopper as signed out if that fails.`,
                402: `The store's subscription is not active, or the store is deactivated. Every API-keyed request for that store answers \`402\` with \`subscription_expired\` until the subscription is renewed.`,
                403: `Insufficient permissions for this key. A GC Connect key that was not granted the operation's scope (for example \`agent:read\` or \`orders:write\`) receives \`insufficient_scope\`, and the message names the scope. A request that needs a secret key (a publishable key on a write, whatever scopes it holds), or a marketplace operator key calling a single-store operation, receives \`forbidden\`. A store whose plan does not include the feature the route belongs to receives \`feature_not_available\`, whatever the key. A publishable key limited to the products that carry any of its tags receives \`out_of_scope\` for a product, variant, promotion, review or quote line outside its slice, and \`endpoint_not_allowed\` on a route that has no slice behaviour. A request that identifies a customer (\`x-auth-token\`, \`x-external-auth\` or \`x-idp-token\`) whose account has been closed receives \`account_closed\`.`,
                404: `Resource not found`,
                500: `Internal server error. A 5xx response never carries \`details\`.`,
            },
        });
    }
    /**
     * Get marketplace information
     * Returns information about a marketplace. **Requires a marketplace operator key.**
     *
     * This endpoint has two modes:
     *
     * - **No `store_id`** — returns the marketplace's own identity and branding: name, logo,
     * primary color, tagline, contact details, and whether unified checkout and commission are
     * enabled. Use this to render the marketplace's storefront branding.
     * - **With `?store_id=<merchant>`** — returns the same comprehensive store information as
     * `GET /v1/store/info`, but for that one merchant within the marketplace. Useful for a
     * single-merchant "shop page" or for giving an AI agent context about one merchant. The
     * merchant must be active in the marketplace, otherwise `404` is returned. Combine with
     * `sections` to request only specific sections of that merchant's information.
     *
     * A single-store (non-operator) key receives `403`; use `GET /v1/store/info` instead.
     *
     * **Caching:** Responses may be cached for up to 5 minutes.
     *
     * @returns any Marketplace identity and branding (no `store_id`), or a merchant's comprehensive store
     * information (`store_id` provided).
     *
     * @throws ApiError
     */
    public getMarketplaceInfo({
        storeId,
        sections,
    }: {
        /**
         * A merchant's store identifier. When provided, returns that merchant's comprehensive
         * store information (same shape as `GET /v1/store/info`). Omit to return the marketplace's
         * own identity and branding.
         *
         */
        storeId?: string,
        /**
         * Only used together with `store_id`. Comma-separated list of sections of the merchant's
         * information to include. Omit to return all sections.
         *
         * **Available sections:** `catalog`, `pricing`, `promotions`, `payments`, `shipping`,
         * `cms`, `features`, `custom_fields`. The `store` section is always included.
         *
         */
        sections?: string,
    }): CancelablePromise<(MarketplaceInfoResponse | StoreInfoResponse)> {
        return this.httpRequest.request({
            method: 'GET',
            url: '/v1/marketplace/info',
            query: {
                'store_id': storeId,
                'sections': sections,
            },
            errors: {
                400: `Invalid request - malformed data or missing required fields`,
                401: `Authentication failed - invalid or missing API key`,
                403: `Insufficient permissions - operation requires secret key`,
                404: `Resource not found`,
                429: `Too many requests. Three distinct \`429\` codes: \`rate_limited\` (an abuse throttle — too many requests too fast; carries an \`X-RateLimit-Scope: abuse\` header and is NOT counted against your monthly quota), \`guest_limit_reached\` (the same per-address throttle, answered to a guest, a request with no shopper credential, whose per-address hourly budget at this store is lower than a signed-in shopper's) and \`quota_exceeded\` (your plan's monthly request allowance is reached).
                \`guest_limit_reached\` carries \`details\`: \`scope\` is \`guest\`, \`bucket\` is \`browse\`, \`limit\` is the guest budget, \`window_seconds\` is \`3600\`, \`remaining\` is \`0\`, \`reset\` and \`retry_after\` say when the hour ends, \`signed_in_limit\` is the signed-in shopper's budget and \`sign_in_raises_limit\` is \`true\`. A storefront shows its sign-in prompt for this code. A signed-in shopper, and a guest whose budget is not lower than the signed-in one, get \`rate_limited\`.
                On a throttle refusal (\`rate_limited\`, \`guest_limit_reached\`) \`X-RateLimit-Limit\`, \`X-RateLimit-Remaining\` and \`X-RateLimit-Reset\` describe the window that refused the request (the hour, the day or the per-address hour) and \`Retry-After\` is the time until it ends. On \`quota_exceeded\` they describe the monthly allowance.`,
                500: `Internal server error. A 5xx response never carries \`details\`.`,
            },
        });
    }
    /**
     * List the marketplace's merchants
     * Returns every merchant selling in the marketplace, sorted by name, with its logo, description and the number of
     * products it sells online. A storefront uses it for a "Shops" directory, a merchant filter and merchant pages;
     * pass a merchant's `store_id` to `GET /v1/products?store_id=`, `GET /v1/categories?store_id=`,
     * `GET /v1/brands?store_id=` and `GET /v1/marketplace/info?store_id=` for its catalogue and full profile.
     *
     * Requires a marketplace operator key or a marketplace key. Only merchants active in that marketplace are listed.
     *
     * @returns MarketplaceMerchantDirectory The marketplace's merchants.
     * @throws ApiError
     */
    public listMarketplaceMerchants(): CancelablePromise<MarketplaceMerchantDirectory> {
        return this.httpRequest.request({
            method: 'GET',
            url: '/v1/marketplace/info/merchants',
            errors: {
                401: `Authentication failed - invalid or missing API key`,
                403: `Insufficient permissions - operation requires secret key`,
                404: `Resource not found`,
                500: `Internal server error. A 5xx response never carries \`details\`.`,
            },
        });
    }
    /**
     * Get placements for several slots
     * Returns the placements for up to ten slots in one call, for a page that renders several slots
     * (for example a home page with a hero, a spotlight and a promotion banner). Each entry in
     * `slots` is the same answer `GET /v1/marketplace/ad-slots/{slot_key}` gives for that slot, in
     * the order the keys were given; a repeated key is answered once. **Requires a marketplace
     * operator key.** The disclosure and beacon rules of the single-slot operation apply to every
     * placement returned.
     *
     * @returns any The placements for each slot, in the order asked.
     * @throws ApiError
     */
    public getAdSlots({
        keys,
        context,
        limit,
    }: {
        /**
         * Comma-separated slot keys, at most 10.
         */
        keys: string,
        /**
         * Optional context applied to every slot — a category identifier or a search term.
         */
        context?: string,
        /**
         * Maximum number of placements to return per slot.
         */
        limit?: number,
    }): CancelablePromise<{
        context?: string | null;
        slots?: Array<AdSlotResponse>;
    }> {
        return this.httpRequest.request({
            method: 'GET',
            url: '/v1/marketplace/ad-slots',
            query: {
                'keys': keys,
                'context': context,
                'limit': limit,
            },
            errors: {
                400: `Invalid request - malformed data or missing required fields`,
                401: `Authentication failed - invalid or missing API key`,
                403: `Insufficient permissions - operation requires secret key`,
                500: `Internal server error. A 5xx response never carries \`details\`.`,
            },
        });
    }
    /**
     * Get placements for a slot
     * Returns the active placements to render in a named slot on a marketplace storefront (for
     * example a hero banner, a category strip, or search results). **Requires a marketplace
     * operator key.**
     *
     * A slot can return two kinds of placement. **Sponsored** placements (`sponsored: true`) are
     * paid advertising and **must be rendered with their `disclosure_label`** (for example
     * "Sponsored") so shoppers can tell them apart from organic results. **Curated fallback**
     * placements (`curated: true, sponsored: false`) are hand-picked by the marketplace operator
     * to fill the slot when no paid placement is available; they are **not** labelled as sponsored.
     * Only sponsored placements require the disclosure label.
     *
     * Blend placements with your organic listings or recommendations as appropriate for the slot.
     *
     * Use the optional `context` parameter to request placements scoped to a category or a search
     * term, and `limit` to cap how many placements come back.
     *
     * After rendering, log a beacon with `POST /v1/marketplace/ad-events`: one `impression` per
     * placement when it becomes visible, and a `click` when the shopper clicks it.
     *
     * @returns AdSlotResponse The active placements for the slot.
     * @throws ApiError
     */
    public getAdSlot({
        slotKey,
        context,
        limit,
    }: {
        /**
         * The slot to fill, for example `home_hero` or `category_top`.
         */
        slotKey: string,
        /**
         * Optional context for context-scoped slots — a category identifier or a search term — used to pick placements relevant to what the shopper is viewing.
         */
        context?: string,
        /**
         * Maximum number of placements to return.
         */
        limit?: number,
    }): CancelablePromise<AdSlotResponse> {
        return this.httpRequest.request({
            method: 'GET',
            url: '/v1/marketplace/ad-slots/{slot_key}',
            path: {
                'slot_key': slotKey,
            },
            query: {
                'context': context,
                'limit': limit,
            },
            errors: {
                400: `Invalid request - malformed data or missing required fields`,
                401: `Authentication failed - invalid or missing API key`,
                403: `Insufficient permissions - operation requires secret key`,
                500: `Internal server error. A 5xx response never carries \`details\`.`,
            },
        });
    }
    /**
     * Log an ad impression or click
     * Records an impression or click beacon for a sponsored placement. **Requires a marketplace
     * operator key.**
     *
     * This is fire-and-forget: fire one `impression` per placement when it becomes visible, and a
     * `click` when the shopper clicks it. Pass the placement's `impression_token` as `token`: it
     * proves the placement was served, names the placement the event belongs to, and counts once per
     * event type, so a repeated or invented beacon is not recorded. A click is accepted only after
     * the impression for the same token was recorded.
     *
     * The response returns `202 Accepted` with `billable` indicating whether the event counted
     * toward billing after de-duplication and invalid-traffic filtering. This is informational —
     * the storefront does not need to act on it.
     *
     * @returns AdEventResponse The beacon was accepted.
     * @throws ApiError
     */
    public logAdEvent({
        requestBody,
    }: {
        requestBody: {
            /**
             * The `impression_token` returned with the placement. A missing, altered or expired token answers `400 invalid_request`.
             */
            token: string;
            /**
             * Optional — the placement's identifier; when sent it must match the token.
             */
            booking_id?: string;
            /**
             * Whether the placement was shown (`impression`) or clicked (`click`).
             */
            event_type: 'impression' | 'click';
            /**
             * Optional — the specific product within the placement the event relates to. A value that is not a UUID answers `400 invalid_request`.
             */
            product_id?: string;
            /**
             * Optional — an opaque storefront session identifier used to de-duplicate events.
             */
            session_id?: string;
        },
    }): CancelablePromise<AdEventResponse> {
        return this.httpRequest.request({
            method: 'POST',
            url: '/v1/marketplace/ad-events',
            body: requestBody,
            mediaType: 'application/json',
            errors: {
                400: `Invalid request - malformed data or missing required fields`,
                401: `Authentication failed - invalid or missing API key`,
                403: `Insufficient permissions - operation requires secret key`,
                500: `Internal server error. A 5xx response never carries \`details\`.`,
            },
        });
    }
    /**
     * Apply to buy wholesale on the marketplace
     * Records the signed-in shopper's business as a buyer on the wholesale marketplace. Depending on the marketplace's
     * setting the business is approved by the marketplace (`approval: operator`, the default; `status` is `pending`
     * until then), approved at once (`auto`), or approved by each supplier at its first order (`supplier`).
     * Applying again answers with the existing application and changes nothing (`200`, `created: false`).
     *
     * @returns any The business had already applied; the existing application is returned
     * @throws ApiError
     */
    public applyMarketplaceB2BBuyer({
        requestBody,
        xAuthToken,
        xExternalAuth,
    }: {
        requestBody: {
            company_name: string;
            tax_id?: string | null;
            country?: string | null;
        },
        /**
         * The buyer's marketplace shopper session. Send exactly one of `x-auth-token` or `x-external-auth`; a request with both
         * is refused (`400`) and one with neither is `401`.
         *
         */
        xAuthToken?: string,
        /**
         * For a marketplace that signs in its shoppers itself: an assertion signed with the marketplace's signing secret,
         * `<base64url claim>.<base64url HMAC-SHA256 of the claim>`, the claim being `{ external_id, iat, exp, email?, email_verified? }`
         * with a lifetime of at most 300 seconds. A business applying this way must carry `email`; `email_verified: true` states
         * that the marketplace has verified it, which a supplier needs before an existing customer record of that address is
         * linked to the business. Send exactly one of `x-auth-token` or `x-external-auth`.
         *
         */
        xExternalAuth?: string,
    }): CancelablePromise<{
        data?: MarketplaceB2bApplication;
    }> {
        return this.httpRequest.request({
            method: 'POST',
            url: '/v1/marketplace/b2b/buyer-application',
            headers: {
                'x-auth-token': xAuthToken,
                'x-external-auth': xExternalAuth,
            },
            body: requestBody,
            mediaType: 'application/json',
            errors: {
                400: `The request is malformed (\`invalid_request\`), or the key's marketplace sells retail (\`wrong_commerce_model\`).
                `,
                401: `A missing or invalid API key, or a missing, expired or wrongly signed shopper credential.`,
                403: `A write made with a publishable key, a store key or a connected app's key (\`forbidden\`, \`insufficient_scope\`), or a
                business that has not applied or is not approved (\`buyer_not_approved\`).
                `,
                404: `The marketplace is not open, or the record is not the buyer's on this marketplace.`,
                429: `Too many requests. Three distinct \`429\` codes: \`rate_limited\` (an abuse throttle — too many requests too fast; carries an \`X-RateLimit-Scope: abuse\` header and is NOT counted against your monthly quota), \`guest_limit_reached\` (the same per-address throttle, answered to a guest, a request with no shopper credential, whose per-address hourly budget at this store is lower than a signed-in shopper's) and \`quota_exceeded\` (your plan's monthly request allowance is reached).
                \`guest_limit_reached\` carries \`details\`: \`scope\` is \`guest\`, \`bucket\` is \`browse\`, \`limit\` is the guest budget, \`window_seconds\` is \`3600\`, \`remaining\` is \`0\`, \`reset\` and \`retry_after\` say when the hour ends, \`signed_in_limit\` is the signed-in shopper's budget and \`sign_in_raises_limit\` is \`true\`. A storefront shows its sign-in prompt for this code. A signed-in shopper, and a guest whose budget is not lower than the signed-in one, get \`rate_limited\`.
                On a throttle refusal (\`rate_limited\`, \`guest_limit_reached\`) \`X-RateLimit-Limit\`, \`X-RateLimit-Remaining\` and \`X-RateLimit-Reset\` describe the window that refused the request (the hour, the day or the per-address hour) and \`Retry-After\` is the time until it ends. On \`quota_exceeded\` they describe the monthly allowance.`,
            },
        });
    }
    /**
     * Get the buyer's application and supplier terms
     * Returns the signed-in shopper's business on this marketplace: its application status and, for every supplier it
     * has dealt with, the terms that supplier gives it (payment terms, credit limit and the credit still available,
     * whether the supplier has the account on hold). A supplier's terms start with no credit until the supplier grants it.
     *
     * @returns any The buyer
     * @throws ApiError
     */
    public getMarketplaceB2BBuyer({
        xAuthToken,
        xExternalAuth,
    }: {
        /**
         * The buyer's marketplace shopper session. Send exactly one of `x-auth-token` or `x-external-auth`; a request with both
         * is refused (`400`) and one with neither is `401`.
         *
         */
        xAuthToken?: string,
        /**
         * For a marketplace that signs in its shoppers itself: an assertion signed with the marketplace's signing secret,
         * `<base64url claim>.<base64url HMAC-SHA256 of the claim>`, the claim being `{ external_id, iat, exp, email?, email_verified? }`
         * with a lifetime of at most 300 seconds. A business applying this way must carry `email`; `email_verified: true` states
         * that the marketplace has verified it, which a supplier needs before an existing customer record of that address is
         * linked to the business. Send exactly one of `x-auth-token` or `x-external-auth`.
         *
         */
        xExternalAuth?: string,
    }): CancelablePromise<{
        data?: MarketplaceB2bBuyer;
    }> {
        return this.httpRequest.request({
            method: 'GET',
            url: '/v1/marketplace/b2b/buyer',
            headers: {
                'x-auth-token': xAuthToken,
                'x-external-auth': xExternalAuth,
            },
            errors: {
                401: `A missing or invalid API key, or a missing, expired or wrongly signed shopper credential.`,
                403: `A write made with a publishable key, a store key or a connected app's key (\`forbidden\`, \`insufficient_scope\`), or a
                business that has not applied or is not approved (\`buyer_not_approved\`).
                `,
                404: `The marketplace is not open, or the record is not the buyer's on this marketplace.`,
                429: `Too many requests. Three distinct \`429\` codes: \`rate_limited\` (an abuse throttle — too many requests too fast; carries an \`X-RateLimit-Scope: abuse\` header and is NOT counted against your monthly quota), \`guest_limit_reached\` (the same per-address throttle, answered to a guest, a request with no shopper credential, whose per-address hourly budget at this store is lower than a signed-in shopper's) and \`quota_exceeded\` (your plan's monthly request allowance is reached).
                \`guest_limit_reached\` carries \`details\`: \`scope\` is \`guest\`, \`bucket\` is \`browse\`, \`limit\` is the guest budget, \`window_seconds\` is \`3600\`, \`remaining\` is \`0\`, \`reset\` and \`retry_after\` say when the hour ends, \`signed_in_limit\` is the signed-in shopper's budget and \`sign_in_raises_limit\` is \`true\`. A storefront shows its sign-in prompt for this code. A signed-in shopper, and a guest whose budget is not lower than the signed-in one, get \`rate_limited\`.
                On a throttle refusal (\`rate_limited\`, \`guest_limit_reached\`) \`X-RateLimit-Limit\`, \`X-RateLimit-Remaining\` and \`X-RateLimit-Reset\` describe the window that refused the request (the hour, the day or the per-address hour) and \`Retry-After\` is the time until it ends. On \`quota_exceeded\` they describe the monthly allowance.`,
            },
        });
    }
    /**
     * List what the marketplace's suppliers sell
     * Lists the products the wholesale marketplace's suppliers offer on it, with each product's variants and supplier,
     * sorted by name. A product appears when its supplier sells on this marketplace, the product and at least one of its
     * variants are active, the supplier offers it on the marketplace, and the marketplace's catalogue rules take it.
     * No price is returned: a price depends on the business buying, so read it with getMarketplaceB2BPrices
     * (`prices_visible_to_guests` says whether a shopper who is not signed in as an approved business can see prices).
     * Accepts a publishable key and needs no shopper.
     *
     * @returns any The products, a page at a time
     * @throws ApiError
     */
    public listMarketplaceB2BCatalog({
        q,
        categoryId,
        storeId,
        limit = 24,
        offset,
    }: {
        /**
         * Matches product names and brands.
         */
        q?: string,
        categoryId?: string,
        /**
         * One supplier's products only.
         */
        storeId?: string,
        limit?: number,
        offset?: number,
    }): CancelablePromise<{
        data?: {
            products: Array<{
                id?: string;
                name?: string;
                description?: string | null;
                image?: string | null;
                brand?: string | null;
                category?: string | null;
                subcategory?: string | null;
                store_id?: string;
                store_name?: string;
                variants?: Array<{
                    id?: string;
                    sku?: string | null;
                    name?: string | null;
                    attributes?: any | null;
                    image?: string | null;
                }>;
            }>;
            total: number;
            limit: number;
            offset: number;
            prices_visible_to_guests: boolean;
        };
    }> {
        return this.httpRequest.request({
            method: 'GET',
            url: '/v1/marketplace/b2b/catalog',
            query: {
                'q': q,
                'category_id': categoryId,
                'store_id': storeId,
                'limit': limit,
                'offset': offset,
            },
            errors: {
                400: `The request is malformed (\`invalid_request\`), or the key's marketplace sells retail (\`wrong_commerce_model\`).
                `,
                401: `A missing or invalid API key, or a missing, expired or wrongly signed shopper credential.`,
                403: `A write made with a publishable key, a store key or a connected app's key (\`forbidden\`, \`insufficient_scope\`), or a
                business that has not applied or is not approved (\`buyer_not_approved\`).
                `,
                404: `The marketplace is not open, or the record is not the buyer's on this marketplace.`,
                429: `Too many requests. Three distinct \`429\` codes: \`rate_limited\` (an abuse throttle — too many requests too fast; carries an \`X-RateLimit-Scope: abuse\` header and is NOT counted against your monthly quota), \`guest_limit_reached\` (the same per-address throttle, answered to a guest, a request with no shopper credential, whose per-address hourly budget at this store is lower than a signed-in shopper's) and \`quota_exceeded\` (your plan's monthly request allowance is reached).
                \`guest_limit_reached\` carries \`details\`: \`scope\` is \`guest\`, \`bucket\` is \`browse\`, \`limit\` is the guest budget, \`window_seconds\` is \`3600\`, \`remaining\` is \`0\`, \`reset\` and \`retry_after\` say when the hour ends, \`signed_in_limit\` is the signed-in shopper's budget and \`sign_in_raises_limit\` is \`true\`. A storefront shows its sign-in prompt for this code. A signed-in shopper, and a guest whose budget is not lower than the signed-in one, get \`rate_limited\`.
                On a throttle refusal (\`rate_limited\`, \`guest_limit_reached\`) \`X-RateLimit-Limit\`, \`X-RateLimit-Remaining\` and \`X-RateLimit-Reset\` describe the window that refused the request (the hour, the day or the per-address hour) and \`Retry-After\` is the time until it ends. On \`quota_exceeded\` they describe the monthly allowance.`,
            },
        });
    }
    /**
     * Price a wholesale basket
     * Returns, per line, the price the buyer would pay each supplier and whether the line can be ordered as it stands.
     * An approved buyer gets the price its own terms with the supplier give it (its assigned price list, then its tier,
     * then the supplier's default wholesale list); before its first order with a supplier, the supplier's default
     * wholesale list. A guest, or a business not yet approved, sees prices only where the marketplace shows prices to
     * guests, and then only the default wholesale list; `prices_visible` says which. Nothing is created.
     *
     * A line that cannot be ordered carries `purchasable: false` and a `reason`: `variant_unavailable` (not sold on this
     * marketplace), `sign_in_to_see_prices`, `buyer_not_approved`, `not_priced`, `currency_mismatch`, `buyer_on_hold`,
     * `below_moq`, `pack_size`, `above_max_quantity`. The same variant twice is one line with the quantities added.
     * `suppliers` gives each supplier's subtotal of the priced lines and whether it is below the marketplace's minimum
     * order value. Accepts a publishable key.
     *
     * @returns any Prices
     * @throws ApiError
     */
    public getMarketplaceB2BPrices({
        requestBody,
        xAuthToken,
        xExternalAuth,
    }: {
        requestBody: MarketplaceB2bLines,
        /**
         * The buyer's marketplace shopper session. Without it the call is a guest's.
         */
        xAuthToken?: string,
        /**
         * For a marketplace that signs in its shoppers itself: an assertion signed with the marketplace's signing secret,
         * `<base64url claim>.<base64url HMAC-SHA256 of the claim>`, the claim being `{ external_id, iat, exp, email?, email_verified? }`
         * with a lifetime of at most 300 seconds. A business applying this way must carry `email`; `email_verified: true` states
         * that the marketplace has verified it, which a supplier needs before an existing customer record of that address is
         * linked to the business. Send exactly one of `x-auth-token` or `x-external-auth`.
         *
         */
        xExternalAuth?: string,
    }): CancelablePromise<{
        data?: MarketplaceB2bPrices;
    }> {
        return this.httpRequest.request({
            method: 'POST',
            url: '/v1/marketplace/b2b/prices',
            headers: {
                'x-auth-token': xAuthToken,
                'x-external-auth': xExternalAuth,
            },
            body: requestBody,
            mediaType: 'application/json',
            errors: {
                400: `The request is malformed (\`invalid_request\`), or the key's marketplace sells retail (\`wrong_commerce_model\`).
                `,
                401: `A missing or invalid API key, or a missing, expired or wrongly signed shopper credential.`,
                403: `A write made with a publishable key, a store key or a connected app's key (\`forbidden\`, \`insufficient_scope\`), or a
                business that has not applied or is not approved (\`buyer_not_approved\`).
                `,
                404: `The marketplace is not open, or the record is not the buyer's on this marketplace.`,
                429: `Too many requests. Three distinct \`429\` codes: \`rate_limited\` (an abuse throttle — too many requests too fast; carries an \`X-RateLimit-Scope: abuse\` header and is NOT counted against your monthly quota), \`guest_limit_reached\` (the same per-address throttle, answered to a guest, a request with no shopper credential, whose per-address hourly budget at this store is lower than a signed-in shopper's) and \`quota_exceeded\` (your plan's monthly request allowance is reached).
                \`guest_limit_reached\` carries \`details\`: \`scope\` is \`guest\`, \`bucket\` is \`browse\`, \`limit\` is the guest budget, \`window_seconds\` is \`3600\`, \`remaining\` is \`0\`, \`reset\` and \`retry_after\` say when the hour ends, \`signed_in_limit\` is the signed-in shopper's budget and \`sign_in_raises_limit\` is \`true\`. A storefront shows its sign-in prompt for this code. A signed-in shopper, and a guest whose budget is not lower than the signed-in one, get \`rate_limited\`.
                On a throttle refusal (\`rate_limited\`, \`guest_limit_reached\`) \`X-RateLimit-Limit\`, \`X-RateLimit-Remaining\` and \`X-RateLimit-Reset\` describe the window that refused the request (the hour, the day or the per-address hour) and \`Retry-After\` is the time until it ends. On \`quota_exceeded\` they describe the monthly allowance.`,
            },
        });
    }
    /**
     * Place a wholesale order across suppliers
     * Places one order across the marketplace's suppliers: one purchase order per supplier, each priced by that
     * supplier's terms for the buyer and settled by that supplier's policy. A supplier that takes payment now adds its
     * total to `amount_due_now`, which is charged once on the marketplace's payment account (`client_secret` confirms it
     * in the browser); a supplier on credit terms issues an invoice instead; an order over the buyer's approval
     * threshold waits for the buyer's approver.
     *
     * All or nothing: if any supplier cannot take its part (no wholesale price, below its minimum quantity, not a
     * whole number of packs, over the credit limit, below the marketplace's minimum order value, the account on hold,
     * a product no longer sold here) nothing is created and the answer is `409 checkout_blocked` with one entry per
     * supplier in `error.details.suppliers`. Requires an Idempotency-Key: the same key and lines answer with the first
     * answer (`replayed: true`); the same key with other lines is `409 idempotency_conflict`. A request may be signed
     * (X-Signature and X-Timestamp) with the marketplace's signing secret; a signature that is sent is always verified.
     *
     * @returns any The same Idempotency-Key and lines; the first answer is returned
     * @throws ApiError
     */
    public marketplaceB2BCheckout({
        idempotencyKey,
        requestBody,
        xAuthToken,
        xExternalAuth,
    }: {
        /**
         * Up to 200 characters. The same key and request answer with the first answer; the same key with another request is refused.
         */
        idempotencyKey: string,
        requestBody: (MarketplaceB2bLines & {
            shipping_address?: string | null;
            note?: string | null;
        }),
        /**
         * The buyer's marketplace shopper session. Send exactly one of `x-auth-token` or `x-external-auth`; a request with both
         * is refused (`400`) and one with neither is `401`.
         *
         */
        xAuthToken?: string,
        /**
         * For a marketplace that signs in its shoppers itself: an assertion signed with the marketplace's signing secret,
         * `<base64url claim>.<base64url HMAC-SHA256 of the claim>`, the claim being `{ external_id, iat, exp, email?, email_verified? }`
         * with a lifetime of at most 300 seconds. A business applying this way must carry `email`; `email_verified: true` states
         * that the marketplace has verified it, which a supplier needs before an existing customer record of that address is
         * linked to the business. Send exactly one of `x-auth-token` or `x-external-auth`.
         *
         */
        xExternalAuth?: string,
    }): CancelablePromise<{
        data?: MarketplaceB2bCheckout;
    }> {
        return this.httpRequest.request({
            method: 'POST',
            url: '/v1/marketplace/b2b/checkout',
            headers: {
                'x-auth-token': xAuthToken,
                'x-external-auth': xExternalAuth,
                'Idempotency-Key': idempotencyKey,
            },
            body: requestBody,
            mediaType: 'application/json',
            errors: {
                400: `The request is malformed (\`invalid_request\`), or the key's marketplace sells retail (\`wrong_commerce_model\`).
                `,
                401: `A missing or invalid API key, or a missing, expired or wrongly signed shopper credential.`,
                403: `A write made with a publishable key, a store key or a connected app's key (\`forbidden\`, \`insufficient_scope\`), or a
                business that has not applied or is not approved (\`buyer_not_approved\`).
                `,
                404: `The marketplace is not open, or the record is not the buyer's on this marketplace.`,
                409: `The request cannot go through as it stands: \`checkout_blocked\` or \`rfq_blocked\` (with \`error.details.suppliers\`,
                one entry per supplier: \`store_id\`, \`store_name\`, \`code\`, \`message\`), \`idempotency_conflict\`, \`provider_not_live\`, \`provider_not_test_mode\`,
                or a quote that cannot be accepted or declined (\`quote_expired\`, \`currency_mismatch\`, \`below_min_order_value\`,
                \`quote_not_acceptable\`, \`quote_not_open\`, \`supplier_not_in_marketplace\`).
                `,
                429: `Too many requests. Three distinct \`429\` codes: \`rate_limited\` (an abuse throttle — too many requests too fast; carries an \`X-RateLimit-Scope: abuse\` header and is NOT counted against your monthly quota), \`guest_limit_reached\` (the same per-address throttle, answered to a guest, a request with no shopper credential, whose per-address hourly budget at this store is lower than a signed-in shopper's) and \`quota_exceeded\` (your plan's monthly request allowance is reached).
                \`guest_limit_reached\` carries \`details\`: \`scope\` is \`guest\`, \`bucket\` is \`browse\`, \`limit\` is the guest budget, \`window_seconds\` is \`3600\`, \`remaining\` is \`0\`, \`reset\` and \`retry_after\` say when the hour ends, \`signed_in_limit\` is the signed-in shopper's budget and \`sign_in_raises_limit\` is \`true\`. A storefront shows its sign-in prompt for this code. A signed-in shopper, and a guest whose budget is not lower than the signed-in one, get \`rate_limited\`.
                On a throttle refusal (\`rate_limited\`, \`guest_limit_reached\`) \`X-RateLimit-Limit\`, \`X-RateLimit-Remaining\` and \`X-RateLimit-Reset\` describe the window that refused the request (the hour, the day or the per-address hour) and \`Retry-After\` is the time until it ends. On \`quota_exceeded\` they describe the monthly allowance.`,
                502: `The payment provider did not answer; retry with the same Idempotency-Key`,
            },
        });
    }
    /**
     * Ask several suppliers for quotes
     * Sends one request for quote to each supplier whose products are in the lines, all sharing one `rfq_group_id`.
     * Each supplier answers with its own quote. All or nothing: a product not sold on this marketplace, or a supplier
     * that cannot take the business, creates nothing and answers `409 rfq_blocked` with one entry per supplier in
     * `error.details.suppliers`. Requires an Idempotency-Key, replayed as checkout's is.
     *
     * @returns any The same Idempotency-Key and lines; the first answer is returned
     * @throws ApiError
     */
    public createMarketplaceB2BRfqs({
        idempotencyKey,
        requestBody,
        xAuthToken,
        xExternalAuth,
    }: {
        /**
         * Up to 200 characters. The same key and request answer with the first answer; the same key with another request is refused.
         */
        idempotencyKey: string,
        requestBody: (MarketplaceB2bLines & {
            note?: string | null;
            /**
             * When the request closes; in the future and within a year.
             */
            expires_at?: string | null;
        }),
        /**
         * The buyer's marketplace shopper session. Send exactly one of `x-auth-token` or `x-external-auth`; a request with both
         * is refused (`400`) and one with neither is `401`.
         *
         */
        xAuthToken?: string,
        /**
         * For a marketplace that signs in its shoppers itself: an assertion signed with the marketplace's signing secret,
         * `<base64url claim>.<base64url HMAC-SHA256 of the claim>`, the claim being `{ external_id, iat, exp, email?, email_verified? }`
         * with a lifetime of at most 300 seconds. A business applying this way must carry `email`; `email_verified: true` states
         * that the marketplace has verified it, which a supplier needs before an existing customer record of that address is
         * linked to the business. Send exactly one of `x-auth-token` or `x-external-auth`.
         *
         */
        xExternalAuth?: string,
    }): CancelablePromise<{
        data?: MarketplaceB2bRfqResult;
    }> {
        return this.httpRequest.request({
            method: 'POST',
            url: '/v1/marketplace/b2b/rfqs',
            headers: {
                'x-auth-token': xAuthToken,
                'x-external-auth': xExternalAuth,
                'Idempotency-Key': idempotencyKey,
            },
            body: requestBody,
            mediaType: 'application/json',
            errors: {
                400: `The request is malformed (\`invalid_request\`), or the key's marketplace sells retail (\`wrong_commerce_model\`).
                `,
                401: `A missing or invalid API key, or a missing, expired or wrongly signed shopper credential.`,
                403: `A write made with a publishable key, a store key or a connected app's key (\`forbidden\`, \`insufficient_scope\`), or a
                business that has not applied or is not approved (\`buyer_not_approved\`).
                `,
                404: `The marketplace is not open, or the record is not the buyer's on this marketplace.`,
                409: `The request cannot go through as it stands: \`checkout_blocked\` or \`rfq_blocked\` (with \`error.details.suppliers\`,
                one entry per supplier: \`store_id\`, \`store_name\`, \`code\`, \`message\`), \`idempotency_conflict\`, \`provider_not_live\`, \`provider_not_test_mode\`,
                or a quote that cannot be accepted or declined (\`quote_expired\`, \`currency_mismatch\`, \`below_min_order_value\`,
                \`quote_not_acceptable\`, \`quote_not_open\`, \`supplier_not_in_marketplace\`).
                `,
                429: `Too many requests. Three distinct \`429\` codes: \`rate_limited\` (an abuse throttle — too many requests too fast; carries an \`X-RateLimit-Scope: abuse\` header and is NOT counted against your monthly quota), \`guest_limit_reached\` (the same per-address throttle, answered to a guest, a request with no shopper credential, whose per-address hourly budget at this store is lower than a signed-in shopper's) and \`quota_exceeded\` (your plan's monthly request allowance is reached).
                \`guest_limit_reached\` carries \`details\`: \`scope\` is \`guest\`, \`bucket\` is \`browse\`, \`limit\` is the guest budget, \`window_seconds\` is \`3600\`, \`remaining\` is \`0\`, \`reset\` and \`retry_after\` say when the hour ends, \`signed_in_limit\` is the signed-in shopper's budget and \`sign_in_raises_limit\` is \`true\`. A storefront shows its sign-in prompt for this code. A signed-in shopper, and a guest whose budget is not lower than the signed-in one, get \`rate_limited\`.
                On a throttle refusal (\`rate_limited\`, \`guest_limit_reached\`) \`X-RateLimit-Limit\`, \`X-RateLimit-Remaining\` and \`X-RateLimit-Reset\` describe the window that refused the request (the hour, the day or the per-address hour) and \`Retry-After\` is the time until it ends. On \`quota_exceeded\` they describe the monthly allowance.`,
            },
        });
    }
    /**
     * List the buyer's requests for quote
     * Returns the buyer's requests for quote on this marketplace, newest first, each with the quotes its supplier has
     * sent for it. Returns the 100 most recent requests; the list is not paginated.
     *
     * @returns any Requests for quote
     * @throws ApiError
     */
    public listMarketplaceB2BRfqs({
        xAuthToken,
        xExternalAuth,
    }: {
        /**
         * The buyer's marketplace shopper session. Send exactly one of `x-auth-token` or `x-external-auth`; a request with both
         * is refused (`400`) and one with neither is `401`.
         *
         */
        xAuthToken?: string,
        /**
         * For a marketplace that signs in its shoppers itself: an assertion signed with the marketplace's signing secret,
         * `<base64url claim>.<base64url HMAC-SHA256 of the claim>`, the claim being `{ external_id, iat, exp, email?, email_verified? }`
         * with a lifetime of at most 300 seconds. A business applying this way must carry `email`; `email_verified: true` states
         * that the marketplace has verified it, which a supplier needs before an existing customer record of that address is
         * linked to the business. Send exactly one of `x-auth-token` or `x-external-auth`.
         *
         */
        xExternalAuth?: string,
    }): CancelablePromise<{
        data?: Array<MarketplaceB2bRfq>;
    }> {
        return this.httpRequest.request({
            method: 'GET',
            url: '/v1/marketplace/b2b/rfqs',
            headers: {
                'x-auth-token': xAuthToken,
                'x-external-auth': xExternalAuth,
            },
            errors: {
                401: `A missing or invalid API key, or a missing, expired or wrongly signed shopper credential.`,
                403: `A write made with a publishable key, a store key or a connected app's key (\`forbidden\`, \`insufficient_scope\`), or a
                business that has not applied or is not approved (\`buyer_not_approved\`).
                `,
                429: `Too many requests. Three distinct \`429\` codes: \`rate_limited\` (an abuse throttle — too many requests too fast; carries an \`X-RateLimit-Scope: abuse\` header and is NOT counted against your monthly quota), \`guest_limit_reached\` (the same per-address throttle, answered to a guest, a request with no shopper credential, whose per-address hourly budget at this store is lower than a signed-in shopper's) and \`quota_exceeded\` (your plan's monthly request allowance is reached).
                \`guest_limit_reached\` carries \`details\`: \`scope\` is \`guest\`, \`bucket\` is \`browse\`, \`limit\` is the guest budget, \`window_seconds\` is \`3600\`, \`remaining\` is \`0\`, \`reset\` and \`retry_after\` say when the hour ends, \`signed_in_limit\` is the signed-in shopper's budget and \`sign_in_raises_limit\` is \`true\`. A storefront shows its sign-in prompt for this code. A signed-in shopper, and a guest whose budget is not lower than the signed-in one, get \`rate_limited\`.
                On a throttle refusal (\`rate_limited\`, \`guest_limit_reached\`) \`X-RateLimit-Limit\`, \`X-RateLimit-Remaining\` and \`X-RateLimit-Reset\` describe the window that refused the request (the hour, the day or the per-address hour) and \`Retry-After\` is the time until it ends. On \`quota_exceeded\` they describe the monthly allowance.`,
            },
        });
    }
    /**
     * Get one request for quote
     * Returns one of the buyer's requests for quote with the quotes its supplier has sent for it.
     * @returns any The request for quote
     * @throws ApiError
     */
    public getMarketplaceB2BRfq({
        id,
        xAuthToken,
        xExternalAuth,
    }: {
        id: string,
        /**
         * The buyer's marketplace shopper session. Send exactly one of `x-auth-token` or `x-external-auth`; a request with both
         * is refused (`400`) and one with neither is `401`.
         *
         */
        xAuthToken?: string,
        /**
         * For a marketplace that signs in its shoppers itself: an assertion signed with the marketplace's signing secret,
         * `<base64url claim>.<base64url HMAC-SHA256 of the claim>`, the claim being `{ external_id, iat, exp, email?, email_verified? }`
         * with a lifetime of at most 300 seconds. A business applying this way must carry `email`; `email_verified: true` states
         * that the marketplace has verified it, which a supplier needs before an existing customer record of that address is
         * linked to the business. Send exactly one of `x-auth-token` or `x-external-auth`.
         *
         */
        xExternalAuth?: string,
    }): CancelablePromise<{
        data?: MarketplaceB2bRfq;
    }> {
        return this.httpRequest.request({
            method: 'GET',
            url: '/v1/marketplace/b2b/rfqs/{id}',
            path: {
                'id': id,
            },
            headers: {
                'x-auth-token': xAuthToken,
                'x-external-auth': xExternalAuth,
            },
            errors: {
                400: `The request is malformed (\`invalid_request\`), or the key's marketplace sells retail (\`wrong_commerce_model\`).
                `,
                401: `A missing or invalid API key, or a missing, expired or wrongly signed shopper credential.`,
                403: `A write made with a publishable key, a store key or a connected app's key (\`forbidden\`, \`insufficient_scope\`), or a
                business that has not applied or is not approved (\`buyer_not_approved\`).
                `,
                404: `The marketplace is not open, or the record is not the buyer's on this marketplace.`,
                429: `Too many requests. Three distinct \`429\` codes: \`rate_limited\` (an abuse throttle — too many requests too fast; carries an \`X-RateLimit-Scope: abuse\` header and is NOT counted against your monthly quota), \`guest_limit_reached\` (the same per-address throttle, answered to a guest, a request with no shopper credential, whose per-address hourly budget at this store is lower than a signed-in shopper's) and \`quota_exceeded\` (your plan's monthly request allowance is reached).
                \`guest_limit_reached\` carries \`details\`: \`scope\` is \`guest\`, \`bucket\` is \`browse\`, \`limit\` is the guest budget, \`window_seconds\` is \`3600\`, \`remaining\` is \`0\`, \`reset\` and \`retry_after\` say when the hour ends, \`signed_in_limit\` is the signed-in shopper's budget and \`sign_in_raises_limit\` is \`true\`. A storefront shows its sign-in prompt for this code. A signed-in shopper, and a guest whose budget is not lower than the signed-in one, get \`rate_limited\`.
                On a throttle refusal (\`rate_limited\`, \`guest_limit_reached\`) \`X-RateLimit-Limit\`, \`X-RateLimit-Remaining\` and \`X-RateLimit-Reset\` describe the window that refused the request (the hour, the day or the per-address hour) and \`Retry-After\` is the time until it ends. On \`quota_exceeded\` they describe the monthly allowance.`,
            },
        });
    }
    /**
     * Accept a supplier's quote
     * Accepts a quote the supplier has sent. The supplier's purchase order is created and recorded on the marketplace
     * as an order of its own (`group_id`); nothing is charged now (`settlement: invoice`): the supplier confirms the
     * order and its invoice is paid through the marketplace. A quote at or over the buyer's approval threshold waits
     * for the buyer's approver (`status: approval_pending`). Accepting again answers with the same order
     * (`replayed: true`). Refused with a sentence when the quote has expired (`quote_expired`), is in another currency
     * than the marketplace's (`currency_mismatch`), is below the marketplace's minimum order value
     * (`below_min_order_value`), or can no longer be accepted (`quote_not_acceptable`).
     *
     * @returns any Accepted, or waiting for the buyer's approver
     * @throws ApiError
     */
    public acceptMarketplaceB2BQuote({
        id,
        xAuthToken,
        xExternalAuth,
    }: {
        id: string,
        /**
         * The buyer's marketplace shopper session. Send exactly one of `x-auth-token` or `x-external-auth`; a request with both
         * is refused (`400`) and one with neither is `401`.
         *
         */
        xAuthToken?: string,
        /**
         * For a marketplace that signs in its shoppers itself: an assertion signed with the marketplace's signing secret,
         * `<base64url claim>.<base64url HMAC-SHA256 of the claim>`, the claim being `{ external_id, iat, exp, email?, email_verified? }`
         * with a lifetime of at most 300 seconds. A business applying this way must carry `email`; `email_verified: true` states
         * that the marketplace has verified it, which a supplier needs before an existing customer record of that address is
         * linked to the business. Send exactly one of `x-auth-token` or `x-external-auth`.
         *
         */
        xExternalAuth?: string,
    }): CancelablePromise<{
        data?: MarketplaceB2bQuoteAcceptance;
    }> {
        return this.httpRequest.request({
            method: 'POST',
            url: '/v1/marketplace/b2b/quotes/{id}/accept',
            path: {
                'id': id,
            },
            headers: {
                'x-auth-token': xAuthToken,
                'x-external-auth': xExternalAuth,
            },
            errors: {
                400: `The request is malformed (\`invalid_request\`), or the key's marketplace sells retail (\`wrong_commerce_model\`).
                `,
                401: `A missing or invalid API key, or a missing, expired or wrongly signed shopper credential.`,
                403: `A write made with a publishable key, a store key or a connected app's key (\`forbidden\`, \`insufficient_scope\`), or a
                business that has not applied or is not approved (\`buyer_not_approved\`).
                `,
                404: `The marketplace is not open, or the record is not the buyer's on this marketplace.`,
                409: `The request cannot go through as it stands: \`checkout_blocked\` or \`rfq_blocked\` (with \`error.details.suppliers\`,
                one entry per supplier: \`store_id\`, \`store_name\`, \`code\`, \`message\`), \`idempotency_conflict\`, \`provider_not_live\`, \`provider_not_test_mode\`,
                or a quote that cannot be accepted or declined (\`quote_expired\`, \`currency_mismatch\`, \`below_min_order_value\`,
                \`quote_not_acceptable\`, \`quote_not_open\`, \`supplier_not_in_marketplace\`).
                `,
                429: `Too many requests. Three distinct \`429\` codes: \`rate_limited\` (an abuse throttle — too many requests too fast; carries an \`X-RateLimit-Scope: abuse\` header and is NOT counted against your monthly quota), \`guest_limit_reached\` (the same per-address throttle, answered to a guest, a request with no shopper credential, whose per-address hourly budget at this store is lower than a signed-in shopper's) and \`quota_exceeded\` (your plan's monthly request allowance is reached).
                \`guest_limit_reached\` carries \`details\`: \`scope\` is \`guest\`, \`bucket\` is \`browse\`, \`limit\` is the guest budget, \`window_seconds\` is \`3600\`, \`remaining\` is \`0\`, \`reset\` and \`retry_after\` say when the hour ends, \`signed_in_limit\` is the signed-in shopper's budget and \`sign_in_raises_limit\` is \`true\`. A storefront shows its sign-in prompt for this code. A signed-in shopper, and a guest whose budget is not lower than the signed-in one, get \`rate_limited\`.
                On a throttle refusal (\`rate_limited\`, \`guest_limit_reached\`) \`X-RateLimit-Limit\`, \`X-RateLimit-Remaining\` and \`X-RateLimit-Reset\` describe the window that refused the request (the hour, the day or the per-address hour) and \`Retry-After\` is the time until it ends. On \`quota_exceeded\` they describe the monthly allowance.`,
            },
        });
    }
    /**
     * Decline a supplier's quote
     * Declines a quote the supplier has sent. Declining again answers the same (`replayed: true`); an accepted quote cannot be
     * declined (`409 quote_not_open`).
     *
     * @returns any Declined
     * @throws ApiError
     */
    public rejectMarketplaceB2BQuote({
        id,
        xAuthToken,
        xExternalAuth,
    }: {
        id: string,
        /**
         * The buyer's marketplace shopper session. Send exactly one of `x-auth-token` or `x-external-auth`; a request with both
         * is refused (`400`) and one with neither is `401`.
         *
         */
        xAuthToken?: string,
        /**
         * For a marketplace that signs in its shoppers itself: an assertion signed with the marketplace's signing secret,
         * `<base64url claim>.<base64url HMAC-SHA256 of the claim>`, the claim being `{ external_id, iat, exp, email?, email_verified? }`
         * with a lifetime of at most 300 seconds. A business applying this way must carry `email`; `email_verified: true` states
         * that the marketplace has verified it, which a supplier needs before an existing customer record of that address is
         * linked to the business. Send exactly one of `x-auth-token` or `x-external-auth`.
         *
         */
        xExternalAuth?: string,
    }): CancelablePromise<{
        data?: {
            quote_id?: string;
            status?: 'rejected';
            replayed?: boolean;
        };
    }> {
        return this.httpRequest.request({
            method: 'POST',
            url: '/v1/marketplace/b2b/quotes/{id}/reject',
            path: {
                'id': id,
            },
            headers: {
                'x-auth-token': xAuthToken,
                'x-external-auth': xExternalAuth,
            },
            errors: {
                400: `The request is malformed (\`invalid_request\`), or the key's marketplace sells retail (\`wrong_commerce_model\`).
                `,
                401: `A missing or invalid API key, or a missing, expired or wrongly signed shopper credential.`,
                403: `A write made with a publishable key, a store key or a connected app's key (\`forbidden\`, \`insufficient_scope\`), or a
                business that has not applied or is not approved (\`buyer_not_approved\`).
                `,
                404: `The marketplace is not open, or the record is not the buyer's on this marketplace.`,
                409: `The request cannot go through as it stands: \`checkout_blocked\` or \`rfq_blocked\` (with \`error.details.suppliers\`,
                one entry per supplier: \`store_id\`, \`store_name\`, \`code\`, \`message\`), \`idempotency_conflict\`, \`provider_not_live\`, \`provider_not_test_mode\`,
                or a quote that cannot be accepted or declined (\`quote_expired\`, \`currency_mismatch\`, \`below_min_order_value\`,
                \`quote_not_acceptable\`, \`quote_not_open\`, \`supplier_not_in_marketplace\`).
                `,
                429: `Too many requests. Three distinct \`429\` codes: \`rate_limited\` (an abuse throttle — too many requests too fast; carries an \`X-RateLimit-Scope: abuse\` header and is NOT counted against your monthly quota), \`guest_limit_reached\` (the same per-address throttle, answered to a guest, a request with no shopper credential, whose per-address hourly budget at this store is lower than a signed-in shopper's) and \`quota_exceeded\` (your plan's monthly request allowance is reached).
                \`guest_limit_reached\` carries \`details\`: \`scope\` is \`guest\`, \`bucket\` is \`browse\`, \`limit\` is the guest budget, \`window_seconds\` is \`3600\`, \`remaining\` is \`0\`, \`reset\` and \`retry_after\` say when the hour ends, \`signed_in_limit\` is the signed-in shopper's budget and \`sign_in_raises_limit\` is \`true\`. A storefront shows its sign-in prompt for this code. A signed-in shopper, and a guest whose budget is not lower than the signed-in one, get \`rate_limited\`.
                On a throttle refusal (\`rate_limited\`, \`guest_limit_reached\`) \`X-RateLimit-Limit\`, \`X-RateLimit-Remaining\` and \`X-RateLimit-Reset\` describe the window that refused the request (the hour, the day or the per-address hour) and \`Retry-After\` is the time until it ends. On \`quota_exceeded\` they describe the monthly allowance.`,
            },
        });
    }
    /**
     * List the buyer's wholesale orders
     * Returns the buyer's orders on this marketplace, newest first, each with one purchase order per supplier.
     * Returns the 100 most recent orders; the list is not paginated.
     *
     * @returns any Orders
     * @throws ApiError
     */
    public listMarketplaceB2BOrders({
        xAuthToken,
        xExternalAuth,
    }: {
        /**
         * The buyer's marketplace shopper session. Send exactly one of `x-auth-token` or `x-external-auth`; a request with both
         * is refused (`400`) and one with neither is `401`.
         *
         */
        xAuthToken?: string,
        /**
         * For a marketplace that signs in its shoppers itself: an assertion signed with the marketplace's signing secret,
         * `<base64url claim>.<base64url HMAC-SHA256 of the claim>`, the claim being `{ external_id, iat, exp, email?, email_verified? }`
         * with a lifetime of at most 300 seconds. A business applying this way must carry `email`; `email_verified: true` states
         * that the marketplace has verified it, which a supplier needs before an existing customer record of that address is
         * linked to the business. Send exactly one of `x-auth-token` or `x-external-auth`.
         *
         */
        xExternalAuth?: string,
    }): CancelablePromise<{
        data?: Array<MarketplaceB2bOrder>;
    }> {
        return this.httpRequest.request({
            method: 'GET',
            url: '/v1/marketplace/b2b/orders',
            headers: {
                'x-auth-token': xAuthToken,
                'x-external-auth': xExternalAuth,
            },
            errors: {
                401: `A missing or invalid API key, or a missing, expired or wrongly signed shopper credential.`,
                403: `A write made with a publishable key, a store key or a connected app's key (\`forbidden\`, \`insufficient_scope\`), or a
                business that has not applied or is not approved (\`buyer_not_approved\`).
                `,
                429: `Too many requests. Three distinct \`429\` codes: \`rate_limited\` (an abuse throttle — too many requests too fast; carries an \`X-RateLimit-Scope: abuse\` header and is NOT counted against your monthly quota), \`guest_limit_reached\` (the same per-address throttle, answered to a guest, a request with no shopper credential, whose per-address hourly budget at this store is lower than a signed-in shopper's) and \`quota_exceeded\` (your plan's monthly request allowance is reached).
                \`guest_limit_reached\` carries \`details\`: \`scope\` is \`guest\`, \`bucket\` is \`browse\`, \`limit\` is the guest budget, \`window_seconds\` is \`3600\`, \`remaining\` is \`0\`, \`reset\` and \`retry_after\` say when the hour ends, \`signed_in_limit\` is the signed-in shopper's budget and \`sign_in_raises_limit\` is \`true\`. A storefront shows its sign-in prompt for this code. A signed-in shopper, and a guest whose budget is not lower than the signed-in one, get \`rate_limited\`.
                On a throttle refusal (\`rate_limited\`, \`guest_limit_reached\`) \`X-RateLimit-Limit\`, \`X-RateLimit-Remaining\` and \`X-RateLimit-Reset\` describe the window that refused the request (the hour, the day or the per-address hour) and \`Retry-After\` is the time until it ends. On \`quota_exceeded\` they describe the monthly allowance.`,
            },
        });
    }
    /**
     * Get one wholesale order
     * Returns one of the buyer's orders on this marketplace with its purchase order per supplier.
     * @returns any The order
     * @throws ApiError
     */
    public getMarketplaceB2BOrder({
        id,
        xAuthToken,
        xExternalAuth,
    }: {
        id: string,
        /**
         * The buyer's marketplace shopper session. Send exactly one of `x-auth-token` or `x-external-auth`; a request with both
         * is refused (`400`) and one with neither is `401`.
         *
         */
        xAuthToken?: string,
        /**
         * For a marketplace that signs in its shoppers itself: an assertion signed with the marketplace's signing secret,
         * `<base64url claim>.<base64url HMAC-SHA256 of the claim>`, the claim being `{ external_id, iat, exp, email?, email_verified? }`
         * with a lifetime of at most 300 seconds. A business applying this way must carry `email`; `email_verified: true` states
         * that the marketplace has verified it, which a supplier needs before an existing customer record of that address is
         * linked to the business. Send exactly one of `x-auth-token` or `x-external-auth`.
         *
         */
        xExternalAuth?: string,
    }): CancelablePromise<{
        data?: MarketplaceB2bOrder;
    }> {
        return this.httpRequest.request({
            method: 'GET',
            url: '/v1/marketplace/b2b/orders/{id}',
            path: {
                'id': id,
            },
            headers: {
                'x-auth-token': xAuthToken,
                'x-external-auth': xExternalAuth,
            },
            errors: {
                400: `The request is malformed (\`invalid_request\`), or the key's marketplace sells retail (\`wrong_commerce_model\`).
                `,
                401: `A missing or invalid API key, or a missing, expired or wrongly signed shopper credential.`,
                403: `A write made with a publishable key, a store key or a connected app's key (\`forbidden\`, \`insufficient_scope\`), or a
                business that has not applied or is not approved (\`buyer_not_approved\`).
                `,
                404: `The marketplace is not open, or the record is not the buyer's on this marketplace.`,
                429: `Too many requests. Three distinct \`429\` codes: \`rate_limited\` (an abuse throttle — too many requests too fast; carries an \`X-RateLimit-Scope: abuse\` header and is NOT counted against your monthly quota), \`guest_limit_reached\` (the same per-address throttle, answered to a guest, a request with no shopper credential, whose per-address hourly budget at this store is lower than a signed-in shopper's) and \`quota_exceeded\` (your plan's monthly request allowance is reached).
                \`guest_limit_reached\` carries \`details\`: \`scope\` is \`guest\`, \`bucket\` is \`browse\`, \`limit\` is the guest budget, \`window_seconds\` is \`3600\`, \`remaining\` is \`0\`, \`reset\` and \`retry_after\` say when the hour ends, \`signed_in_limit\` is the signed-in shopper's budget and \`sign_in_raises_limit\` is \`true\`. A storefront shows its sign-in prompt for this code. A signed-in shopper, and a guest whose budget is not lower than the signed-in one, get \`rate_limited\`.
                On a throttle refusal (\`rate_limited\`, \`guest_limit_reached\`) \`X-RateLimit-Limit\`, \`X-RateLimit-Remaining\` and \`X-RateLimit-Reset\` describe the window that refused the request (the hour, the day or the per-address hour) and \`Retry-After\` is the time until it ends. On \`quota_exceeded\` they describe the monthly allowance.`,
            },
        });
    }
    /**
     * List the buyer's invoices from the marketplace's suppliers
     * Returns the invoices the marketplace's suppliers have issued to the buyer, newest first, with the amount still
     * due. `paid_through_marketplace` is true for an invoice that is paid through the marketplace. Returns the 100 most
     * recent invoices; the list is not paginated.
     *
     * @returns any Invoices
     * @throws ApiError
     */
    public listMarketplaceB2BInvoices({
        xAuthToken,
        xExternalAuth,
    }: {
        /**
         * The buyer's marketplace shopper session. Send exactly one of `x-auth-token` or `x-external-auth`; a request with both
         * is refused (`400`) and one with neither is `401`.
         *
         */
        xAuthToken?: string,
        /**
         * For a marketplace that signs in its shoppers itself: an assertion signed with the marketplace's signing secret,
         * `<base64url claim>.<base64url HMAC-SHA256 of the claim>`, the claim being `{ external_id, iat, exp, email?, email_verified? }`
         * with a lifetime of at most 300 seconds. A business applying this way must carry `email`; `email_verified: true` states
         * that the marketplace has verified it, which a supplier needs before an existing customer record of that address is
         * linked to the business. Send exactly one of `x-auth-token` or `x-external-auth`.
         *
         */
        xExternalAuth?: string,
    }): CancelablePromise<{
        data?: Array<MarketplaceB2bInvoice>;
    }> {
        return this.httpRequest.request({
            method: 'GET',
            url: '/v1/marketplace/b2b/invoices',
            headers: {
                'x-auth-token': xAuthToken,
                'x-external-auth': xExternalAuth,
            },
            errors: {
                401: `A missing or invalid API key, or a missing, expired or wrongly signed shopper credential.`,
                403: `A write made with a publishable key, a store key or a connected app's key (\`forbidden\`, \`insufficient_scope\`), or a
                business that has not applied or is not approved (\`buyer_not_approved\`).
                `,
                429: `Too many requests. Three distinct \`429\` codes: \`rate_limited\` (an abuse throttle — too many requests too fast; carries an \`X-RateLimit-Scope: abuse\` header and is NOT counted against your monthly quota), \`guest_limit_reached\` (the same per-address throttle, answered to a guest, a request with no shopper credential, whose per-address hourly budget at this store is lower than a signed-in shopper's) and \`quota_exceeded\` (your plan's monthly request allowance is reached).
                \`guest_limit_reached\` carries \`details\`: \`scope\` is \`guest\`, \`bucket\` is \`browse\`, \`limit\` is the guest budget, \`window_seconds\` is \`3600\`, \`remaining\` is \`0\`, \`reset\` and \`retry_after\` say when the hour ends, \`signed_in_limit\` is the signed-in shopper's budget and \`sign_in_raises_limit\` is \`true\`. A storefront shows its sign-in prompt for this code. A signed-in shopper, and a guest whose budget is not lower than the signed-in one, get \`rate_limited\`.
                On a throttle refusal (\`rate_limited\`, \`guest_limit_reached\`) \`X-RateLimit-Limit\`, \`X-RateLimit-Remaining\` and \`X-RateLimit-Reset\` describe the window that refused the request (the hour, the day or the per-address hour) and \`Retry-After\` is the time until it ends. On \`quota_exceeded\` they describe the monthly allowance.`,
            },
        });
    }
    /**
     * Get one invoice
     * Returns one of the buyer's invoices from a supplier on this marketplace.
     * @returns any The invoice
     * @throws ApiError
     */
    public getMarketplaceB2BInvoice({
        id,
        xAuthToken,
        xExternalAuth,
    }: {
        id: string,
        /**
         * The buyer's marketplace shopper session. Send exactly one of `x-auth-token` or `x-external-auth`; a request with both
         * is refused (`400`) and one with neither is `401`.
         *
         */
        xAuthToken?: string,
        /**
         * For a marketplace that signs in its shoppers itself: an assertion signed with the marketplace's signing secret,
         * `<base64url claim>.<base64url HMAC-SHA256 of the claim>`, the claim being `{ external_id, iat, exp, email?, email_verified? }`
         * with a lifetime of at most 300 seconds. A business applying this way must carry `email`; `email_verified: true` states
         * that the marketplace has verified it, which a supplier needs before an existing customer record of that address is
         * linked to the business. Send exactly one of `x-auth-token` or `x-external-auth`.
         *
         */
        xExternalAuth?: string,
    }): CancelablePromise<{
        data?: MarketplaceB2bInvoice;
    }> {
        return this.httpRequest.request({
            method: 'GET',
            url: '/v1/marketplace/b2b/invoices/{id}',
            path: {
                'id': id,
            },
            headers: {
                'x-auth-token': xAuthToken,
                'x-external-auth': xExternalAuth,
            },
            errors: {
                400: `The request is malformed (\`invalid_request\`), or the key's marketplace sells retail (\`wrong_commerce_model\`).
                `,
                401: `A missing or invalid API key, or a missing, expired or wrongly signed shopper credential.`,
                403: `A write made with a publishable key, a store key or a connected app's key (\`forbidden\`, \`insufficient_scope\`), or a
                business that has not applied or is not approved (\`buyer_not_approved\`).
                `,
                404: `The marketplace is not open, or the record is not the buyer's on this marketplace.`,
                429: `Too many requests. Three distinct \`429\` codes: \`rate_limited\` (an abuse throttle — too many requests too fast; carries an \`X-RateLimit-Scope: abuse\` header and is NOT counted against your monthly quota), \`guest_limit_reached\` (the same per-address throttle, answered to a guest, a request with no shopper credential, whose per-address hourly budget at this store is lower than a signed-in shopper's) and \`quota_exceeded\` (your plan's monthly request allowance is reached).
                \`guest_limit_reached\` carries \`details\`: \`scope\` is \`guest\`, \`bucket\` is \`browse\`, \`limit\` is the guest budget, \`window_seconds\` is \`3600\`, \`remaining\` is \`0\`, \`reset\` and \`retry_after\` say when the hour ends, \`signed_in_limit\` is the signed-in shopper's budget and \`sign_in_raises_limit\` is \`true\`. A storefront shows its sign-in prompt for this code. A signed-in shopper, and a guest whose budget is not lower than the signed-in one, get \`rate_limited\`.
                On a throttle refusal (\`rate_limited\`, \`guest_limit_reached\`) \`X-RateLimit-Limit\`, \`X-RateLimit-Remaining\` and \`X-RateLimit-Reset\` describe the window that refused the request (the hour, the day or the per-address hour) and \`Retry-After\` is the time until it ends. On \`quota_exceeded\` they describe the monthly allowance.`,
            },
        });
    }
    /**
     * Pay an invoice through the marketplace
     * Opens a payment of an invoice the marketplace collects (`paid_through_marketplace: true`) on the marketplace's own
     * payment account, for the whole balance or, with `amount`, part of it (major units). The response carries the
     * payment's `client_secret` for the payment form; the invoice records the payment only after the processor confirms
     * it, and the marketplace's commission and the supplier's share are settled then. A suspended business may still pay
     * what it owes. Requires an Idempotency-Key: the same key answers with the same payment. Refused when the invoice is
     * paid to its supplier directly (`409 collected_by_supplier`), already paid or voided (`409 invoice_not_payable`), when
     * the amount is above the balance or below 0.01 (`400 invalid_amount`), or when the marketplace has not finished
     * connecting its payment account (`409 provider_not_live`).
     *
     * @returns any The payment is open; confirm it with the client secret
     * @throws ApiError
     */
    public payMarketplaceB2BInvoice({
        id,
        idempotencyKey,
        xAuthToken,
        xExternalAuth,
        requestBody,
    }: {
        id: string,
        /**
         * Up to 200 characters. The same key and request answer with the first answer; the same key with another request is refused.
         */
        idempotencyKey: string,
        /**
         * The buyer's marketplace shopper session. Send exactly one of `x-auth-token` or `x-external-auth`; a request with both
         * is refused (`400`) and one with neither is `401`.
         *
         */
        xAuthToken?: string,
        /**
         * For a marketplace that signs in its shoppers itself: an assertion signed with the marketplace's signing secret,
         * `<base64url claim>.<base64url HMAC-SHA256 of the claim>`, the claim being `{ external_id, iat, exp, email?, email_verified? }`
         * with a lifetime of at most 300 seconds. A business applying this way must carry `email`; `email_verified: true` states
         * that the marketplace has verified it, which a supplier needs before an existing customer record of that address is
         * linked to the business. Send exactly one of `x-auth-token` or `x-external-auth`.
         *
         */
        xExternalAuth?: string,
        requestBody?: {
            /**
             * The amount to pay now, in major units. Omit it to pay the whole balance.
             */
            amount?: number;
        },
    }): CancelablePromise<{
        data?: {
            payment_session_id: string;
            invoice_id: string;
            /**
             * The amount of this payment, in major units
             */
            amount: number;
            currency: string;
            expires_at: string;
            payment_intent_id: string;
            client_secret: string | null;
        };
    }> {
        return this.httpRequest.request({
            method: 'POST',
            url: '/v1/marketplace/b2b/invoices/{id}/pay',
            path: {
                'id': id,
            },
            headers: {
                'Idempotency-Key': idempotencyKey,
                'x-auth-token': xAuthToken,
                'x-external-auth': xExternalAuth,
            },
            body: requestBody,
            mediaType: 'application/json',
            errors: {
                400: `The request is malformed (\`invalid_request\`), or the key's marketplace sells retail (\`wrong_commerce_model\`).
                `,
                401: `A missing or invalid API key, or a missing, expired or wrongly signed shopper credential.`,
                403: `A write made with a publishable key, a store key or a connected app's key (\`forbidden\`, \`insufficient_scope\`), or a
                business that has not applied or is not approved (\`buyer_not_approved\`).
                `,
                404: `The marketplace is not open, or the record is not the buyer's on this marketplace.`,
                409: `The request cannot go through as it stands: \`checkout_blocked\` or \`rfq_blocked\` (with \`error.details.suppliers\`,
                one entry per supplier: \`store_id\`, \`store_name\`, \`code\`, \`message\`), \`idempotency_conflict\`, \`provider_not_live\`, \`provider_not_test_mode\`,
                or a quote that cannot be accepted or declined (\`quote_expired\`, \`currency_mismatch\`, \`below_min_order_value\`,
                \`quote_not_acceptable\`, \`quote_not_open\`, \`supplier_not_in_marketplace\`).
                `,
                429: `Too many requests. Three distinct \`429\` codes: \`rate_limited\` (an abuse throttle — too many requests too fast; carries an \`X-RateLimit-Scope: abuse\` header and is NOT counted against your monthly quota), \`guest_limit_reached\` (the same per-address throttle, answered to a guest, a request with no shopper credential, whose per-address hourly budget at this store is lower than a signed-in shopper's) and \`quota_exceeded\` (your plan's monthly request allowance is reached).
                \`guest_limit_reached\` carries \`details\`: \`scope\` is \`guest\`, \`bucket\` is \`browse\`, \`limit\` is the guest budget, \`window_seconds\` is \`3600\`, \`remaining\` is \`0\`, \`reset\` and \`retry_after\` say when the hour ends, \`signed_in_limit\` is the signed-in shopper's budget and \`sign_in_raises_limit\` is \`true\`. A storefront shows its sign-in prompt for this code. A signed-in shopper, and a guest whose budget is not lower than the signed-in one, get \`rate_limited\`.
                On a throttle refusal (\`rate_limited\`, \`guest_limit_reached\`) \`X-RateLimit-Limit\`, \`X-RateLimit-Remaining\` and \`X-RateLimit-Reset\` describe the window that refused the request (the hour, the day or the per-address hour) and \`Retry-After\` is the time until it ends. On \`quota_exceeded\` they describe the monthly allowance.`,
                502: `The payment provider did not answer; retry with the same Idempotency-Key`,
            },
        });
    }
    /**
     * Get sponsored products for a search, category or product page
     * Runs one auction over the marketplace's always-on Sponsored Products campaigns and returns the
     * winning products in rank order. Rank combines the seller's bid, how relevant the product is to
     * what the shopper asked for or is viewing, and its expected click-through; each winner pays the
     * least that still beats the next position, never more than its bid. **Requires a marketplace
     * operator key.**
     *
     * Provide exactly one context: `q` (the shopper's search words), `product_id` (a product page) or
     * `category_id` (a category listing). The list is empty until the marketplace turns the auction on.
     * Render each item with its `disclosure_label` among your organic results, and log beacons with
     * `POST /v1/marketplace/ad-events`, sending the item's `impression_token` as `token` and the
     * `product_id` it shows.
     *
     * @returns any The sponsored products, best position first. May be empty.
     * @throws ApiError
     */
    public getSponsoredProducts({
        q,
        categoryId,
        productId,
        limit,
        sessionId,
    }: {
        /**
         * The shopper's search words (search results).
         */
        q?: string,
        /**
         * The category being listed (category results).
         */
        categoryId?: string,
        /**
         * The product being viewed (product page); never returned as its own ad.
         */
        productId?: string,
        /**
         * Maximum number of sponsored products, capped by the marketplace's ad-load setting.
         */
        limit?: number,
        /**
         * Optional opaque shopper session identifier; limits how often one shopper sees the same ad.
         */
        sessionId?: string,
    }): CancelablePromise<{
        surface: 'search' | 'category' | 'pdp';
        items: Array<{
            product_id: string;
            merchant_store_id: string;
            position: number;
            sponsored: boolean;
            disclosure_label: string;
            /**
             * Send as `token` with each beacon for this item.
             */
            impression_token: string;
        }>;
    }> {
        return this.httpRequest.request({
            method: 'GET',
            url: '/v1/marketplace/sponsored-products',
            query: {
                'q': q,
                'category_id': categoryId,
                'product_id': productId,
                'limit': limit,
                'session_id': sessionId,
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
     * List operator-curated merchandising sections
     * Returns the merchandising sections the marketplace operator has curated for the storefront —
     * for example "Trending now", "Featured shops", or a seasonal promotion rail. Each section
     * groups products, merchants, or promotions the operator hand-picked (or auto-curated) to
     * merchandise the storefront. **Requires a marketplace operator key.**
     *
     * Use these to render homepage sections, and blend them with sponsored placements and organic
     * recommendations as appropriate. Fetch a section's resolved members with
     * `GET /v1/marketplace/collections/{slug}`.
     *
     * Use the optional `placement_kind` parameter to return only sections of a given kind.
     *
     * @returns MarketplaceCollectionListResponse The operator-curated merchandising sections.
     * @throws ApiError
     */
    public listMarketplaceCollections({
        placementKind,
    }: {
        /**
         * Return only sections of this kind.
         */
        placementKind?: 'product' | 'merchant' | 'promotion',
    }): CancelablePromise<MarketplaceCollectionListResponse> {
        return this.httpRequest.request({
            method: 'GET',
            url: '/v1/marketplace/collections',
            query: {
                'placement_kind': placementKind,
            },
            errors: {
                400: `Invalid request - malformed data or missing required fields`,
                401: `Authentication failed - invalid or missing API key`,
                403: `Insufficient permissions - operation requires secret key`,
                500: `Internal server error. A 5xx response never carries \`details\`.`,
            },
        });
    }
    /**
     * Get one curated section with its members
     * Returns a single curated merchandising section together with its resolved members. The
     * members are products, merchants, or promotions hand-picked (or auto-curated) by the
     * marketplace operator to merchandise the storefront. **Requires a marketplace operator key.**
     *
     * Render the section as a homepage rail and blend it with sponsored placements and organic
     * recommendations as appropriate.
     *
     * Use the optional `limit` parameter to cap how many members come back.
     *
     * @returns MarketplaceCollectionDetail The curated section and its members.
     * @throws ApiError
     */
    public getMarketplaceCollection({
        slug,
        limit = 24,
    }: {
        /**
         * The section's slug, taken from the section list.
         */
        slug: string,
        /**
         * Maximum number of members to return. Values above 50 are capped at 50. Defaults to 24. A value that is not a whole number (`abc`, `-1`, `1.5`) answers `400 invalid_request`.
         */
        limit?: number,
    }): CancelablePromise<MarketplaceCollectionDetail> {
        return this.httpRequest.request({
            method: 'GET',
            url: '/v1/marketplace/collections/{slug}',
            path: {
                'slug': slug,
            },
            query: {
                'limit': limit,
            },
            errors: {
                400: `The \`slug\` is not a valid section slug (letters, digits, \`-\` and \`_\`, up to 80 characters), or \`limit\` is not a whole number.`,
                401: `Authentication failed - invalid or missing API key`,
                404: `No section has this slug in the marketplace.`,
                500: `Internal server error. A 5xx response never carries \`details\`.`,
            },
        });
    }
}
