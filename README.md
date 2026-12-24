# @tybrite-labs/sdk

**The TypeScript SDK for Galactic Core — a headless commerce API.**

Build storefronts, mobile apps, and custom commerce experiences against [Galactic Core](https://gc.tybritelabs.com): a fully-typed client for the catalog, cart, checkout, orders, payments, customers, search, recommendations, promotions, gift cards, reviews, returns, and messaging — one call places an order and the inventory, accounting, and customer records update themselves. Your code owns the frontend; Galactic Core runs the commerce backend behind a versioned REST API and real-time webhooks.

## Documentation

📚 Full docs, guides, and a live API reference: **[docs.tybritelabs.com](https://docs.tybritelabs.com)**

| | |
| :--- | :--- |
| **[API Reference →](https://docs.tybritelabs.com/api-reference/introduction)** | Every endpoint, parameter, and response shape. |
| **[SDK Reference →](https://docs.tybritelabs.com/sdk/introduction)** | This SDK, method by method, with TypeScript examples. |
| **[Workflow Examples →](https://docs.tybritelabs.com/workflows/introduction)** | Start-to-finish recipes — checkout, returning customer, search & discovery, marketplace, webhooks. |

## Features

- **🛍️ Complete commerce surface** — catalog & variants, cart & wishlist, checkout, orders, payments, customers, promotions, gift cards, reviews, returns, and customer messaging.
- **🧠 Smart discovery** — semantic search, "frequently bought together", trending, and personalized recommendations out of the box.
- **🌍 Global by design** — multi-currency pricing (the currency rides on every priced response), regional shipping, and tax handling; served from the edge worldwide.
- **🔗 Side effects handled for you** — placing a paid order reduces stock, redeems gift cards, books the sale, and updates customer history in one call; partial failures surface as `post_processing_warnings`.
- **🔒 Safe by default** — publishable vs. secret keys, HMAC request signing, signed responses you can verify, idempotent retries, and a server that is the price authority (it recomputes prices and validates discounts, so a tampered payload can't lower the total).
- **⚡ Developer-first** — fully typed, sparse fieldsets (`fields=`) to trim payloads, cursor pagination, and real-time webhooks for order/inventory/customer events.

## Installation
To get started with the Tybrite SDK, install it via npm:
```bash
npm install @tybrite-labs/sdk
```

## Quick Start

```typescript
import { Tybrite } from '@tybrite-labs/sdk';

// Initialize the client
const client = new Tybrite({
  apiKey: 'tybrite_pk_live_YOUR_API_KEY', // publishable key — safe for client-side / storefront reads
});

// fetch products
const { products } = await client.products.listProducts({
  limit: 10,
  fields: 'id,name,price,images' // Field filtering for performance
});

console.log(products);
```

## Authentication

The API uses **Bearer Authentication**. Your API key determines your environment (Test vs. Live) and permissions.

### Key Types

| Key Type | Prefix | Access | Scope |
|----------|--------|--------|-------|
| **Secret Key** | `tybrite_sk_...` | **Read/Write** | Server-side only. Required for Orders, Customers, and Payments. |
| **Publishable Key** | `tybrite_pk_...` | **Catalogue reads + shopper actions** | Client-side safe. Use for the public catalog, search and CMS, and for the actions a shopper takes for themselves: cart, wishlist, reviews, storefront events, and Agent API quotes, cart drafts and checkout intents. |

### Limited publishable keys

A publishable key can be limited to the products that carry any of a small number of tags, so a second storefront on the same store shows only that range. Reads return only the slice: products, categories, search (including semantic search), prices and reviews by their products, and collections, promotions, lookbooks, posts, campaigns and Subscribe & Save offers when they carry one of the key's tags, are built from products in the slice, or were included by the merchant for the key. A write or quote naming a product outside it (cart and wishlist, stock reservation, shipping quote, tax preview, Subscribe & Save quote) fails with `403` and the code `out_of_scope`. `mergeCart` leaves guest lines outside the slice on the guest cart and reports their count in the `X-Merge-Skipped-Out-Of-Scope` response header, and cart responses hold only the key's own lines. `checkGiftCard` and the lead form methods are available unchanged. A route with no slice behaviour fails with `403` and `endpoint_not_allowed`. Orders placed through the key record its tags at `attribution.key_scopes` (and, for a key limited to one tag, at `attribution.key_scope`). Secret keys cannot be limited. `recommendations.getRecommendations` takes a secret key; a server serving a limited storefront passes that storefront's publishable key as `xLimitedKey`, and the recommendations are restricted to its products (`403` when the key is not an active limited publishable key of the same store and environment, `400` when it has no limit). The key is created in GC Admin under Integrations, API keys, on the Storefront keys tab, and is used like any other publishable key. A connecting app can also receive one through GC Connect: when the merchant limits the storefront while approving the connection, the token exchange returns `limited_pk`, its `limited_key_id` and the `limited_tags` it is limited to, alongside the usual keys; it is revoked with the connection, and orders placed with that connection's secret key are held to the same products.

### Customer sessions

Endpoints that act on a specific shopper's data (their profile, cart, wishlist, reviews, returns, disputes, threads) need the shopper identified on top of the API key, by **exactly one** of three headers:

| Header | What it is | When to use it |
|--------|-----------|----------------|
| `xAuthToken` | The store's sign-in token: the `access_token` of a session from `client.authentication.*` (sign-up confirmation, login, emailed code, password reset). It lasts 15 minutes, is accepted only by the store that issued it, and answers `401 invalid_token` once expired or revoked. | You let Galactic Core handle sign-in. |
| `xExternalAuth` | A short HMAC assertion your backend signs after verifying the shopper in your own identity provider. | You run a backend and have already verified the shopper. |
| `xIdpToken` | The shopper's **raw** identity-provider token (e.g. a Firebase ID token), which Galactic Core forwards to a verifier you register to validate. | You'd rather Galactic Core broker the verification (e.g. a thin storefront with only the provider's client-side token). Fail-closed: a rejected or unreachable verifier is treated as signed-out. |

The last two are the two bring-your-own-auth modes — they differ only in **who verifies the identity-provider token**: you (sign an assertion) or Galactic Core (forward the raw token to your verifier). Both resolve to the same customer. Passing more than one of the three returns `400`.

A request that identifies a customer whose account has been closed fails with `403` and the code `account_closed` ("This customer account has been closed."), whichever of the three credentials carried the identity.

## Service Reference

The SDK is organized into services matching the API resources. Access them via the client instance (e.g., `client.products`).

- **`products`**: Browse the catalog, collections and specifications. The **single-product detail** calls (`getProduct`, `getProductBySlug`) return the full object — long-form `description`, **SEO metadata** (`seo_title`, `seo_description`, `seo_keywords`), the full media gallery and published specifications — for rendering search-engine-friendly product pages. The **product list** (`listProducts`) is lean by default (identity, price, thumbnail, taxonomy, flags, and the review rating — `average_rating`, the mean of approved reviews or `null` when there are none, and `review_count`) so catalog grids stay fast and can show a rating under each card; request the heavy fields explicitly with `fields=` (e.g. `fields: 'name,price,description,seo_title'`) or pass `full: true` to get the complete object for every row. Filter the list by `categoryId`, `subcategoryId`, `search` (when no name or SKU contains the text, it is read the way the store's search reads it, so `search=best products for summer` lists the summer range), or **`brand`** (case-insensitive exact match). Bound it with `minPrice`/`maxPrice`, filter by specification value with `spec`, order it with `sort` (`price_asc`, `price_desc`, `newest`), get the exact match count with `includeTotal`, and build a filter panel with **`listProductFacets()`**. **`listBrands()`** returns the catalog's distinct brands with product counts (sorted by count) for building a "shop by brand" row — then pass a chosen brand to `listProducts({ brand })`. **`getProductCustomFields({ id })`** returns the merchant's own fields for a product — fields Galactic Core does not define, such as a care instruction, a country of origin or a fabric composition — each with a `field_label` to render as a heading, a `field_type` telling you the shape of `value` (a `number` arrives as a number, a `multiselect` as an array), and an optional `unit_type`. Only fields the merchant published are returned, because a custom field can hold a cost or an internal note; the merchant controls both the names and how many exist, so render the array rather than expecting fixed keys. A store's public catalog feed carries the full fields, so a catalog mirrored into another store keeps its SEO. Every product and variant carries `fulfilment_kind` (`shipped`, `digital`, `code`, `event_ticket` or `service`), and a variant that is not shipped carries a `fulfilment` object with its public terms. On an event ticket these are the sale window (`sale_starts_at`, `sale_ends_at`), the entry window (`valid_from`, `valid_until`), `admits_per_unit`, `group_mode`, `max_per_order`, `entry_label`, `check_in` and `available`, the number of units that can still be bought (`null` when unlimited; omitted when it could not be read). A listed product shows its default variant's kind and summary; request them with `fields=fulfilment_kind,fulfilment` or `variants.fulfilment`. `getProductCollectionItems` returns a collection's live members: the products the merchant placed in a manual collection, or the products an automatic collection's rule selects at the time of the call (for example New Arrivals or Best Sellers), ranked in the rule's order.
- **`orders`**: Create, track, and manage orders with automatic inventory sync. To start a Subscribe & Save with the order, send `subscribe_save: { offer_id, interval_unit, interval_count, consent }` together with the signed-in shopper's `customer_id` (`400 subscribe_save_not_applicable` when the offer covers none of the lines, `409 account_required` without a customer); the order is priced with the offer's first-delivery discount and the Subscribe & Save begins when the order is paid. An order whose items are all downloads, codes, event tickets or services needs no delivery address: `fulfillment_method` is derived as `none`, `shipping_address` can be left out, and `billing_address.country_code` and `postal_code` are required for tax (`400 billing_location_required`). `fulfillment_method: 'none'` with an item that ships is refused with `400 fulfillment_method_invalid`. `items[].custom_fields` answers the merchant's per-line fields (`400 line_field_required`) and `items[].attendee_names` names the people on a group event ticket. Event tickets are refused with `409 ticket_sale_closed`, `409 ticket_event_ended`, `400 ticket_limit_exceeded` or `409 insufficient_stock`. A zero-total order of downloads and event tickets is created paid with `payment_method: 'free'` for a signed-in shopper (`xAuthToken`, `xExternalAuth` or `xIdpToken`, one of them); without one it returns `409 account_required`. Each line in the response carries `fulfilment_kind`. Each line also carries `variant_id`, `sku`, `variant_name` and `options` of the variant it sold, read from the catalogue; `items[].product_sku` and `items[].product_options` in the request are ignored. A campaign whose budget no longer covers the order's discount, because other open orders have reserved it, is refused with `409 campaign_budget_exhausted`; re-price the cart and send the order again. A call made with a secret key to `listOrders` or `getOrder` returns `X-Signature` and `X-Signature-Timestamp`; `verifyResponseSignature` checks them (see [Verifying signed responses](#verifying-signed-responses)).
- **`customers`**: Customer profiles, RFM analytics, account management, and saved billing/shipping addresses for reuse at checkout. Capture a shopper's marketing opt-in with `marketing_consent` on `createCustomer` / `register` (and update it later via `updateCustomer`). A store holds one customer per email address (compared without case or surrounding spaces): `createCustomer` returns `201` for a new customer, and `200` with the existing customer when the email is already in the store, filling only its empty `phone`, `address` and `external_id`; an `external_id` already used by another customer returns `409`. `updateCustomer` writes the shopper-owned profile fields only — `name`, `phone`, `address`, `status` and `marketing_consent`, plus `email` when the call is made with a secret key — and ignores any other field; an `email` another customer of the store already uses returns `409`. A signed-in shopper manages their own Subscribe & Save with `listShopperSubscriptions`, `getShopperSubscription`, `pauseShopperSubscription` (optionally until a date), `resumeShopperSubscription`, `skipNextShopperDelivery`, `updateShopperSubscription` (delivery rhythm, items and quantities, address or pickup location), `cancelShopperSubscription` (pass `preview: true` to read the date a cancellation takes effect when the offer has minimum deliveries) and `startShopperCardUpdate` (returns the payment provider's page for a new card); `listShopperPaymentMethods` and `deleteShopperPaymentMethod` show and remove saved cards (brand and last four only). Each needs the shopper's `xAuthToken` or `xExternalAuth`, never both. A signed-in shopper reads what they have bought with `listShopperFulfilments` (downloads, masked codes and event tickets, one entry per unit, optionally for one `orderId`), shows a code with `revealShopperFulfilmentCodes` (recorded and rate-limited), and downloads a file with `downloadShopperFulfilmentFile`, which answers `302` to a short-lived link: pass the `t` token from the entry's `download_url` or the delivery email with no shopper credential, or omit `t` and send the shopper's own credential. GC Connect keys need the `fulfilment:read` scope for these three.
- **`authentication`**: Shopper accounts and sessions. Sign-up is two steps: `register` emails a confirmation code (and link) and returns no session, whatever the address, and `verifyRegistration` creates the account and returns the first session (`resendRegistration` sends a new code). A guest who has just placed an order can skip the code: `orders.createOrder` returns a one-time `claim_token` for a guest order whose customer record that order created, and `claimAccountFromOrder({ requestBody: { order_id, claim_token, password } })` (secret key) creates the account for the order's email, links that order, saves its shipping address and returns the first session. The account starts with `email_verified: false` (the token proves the order confirmation, not the mailbox); a wrong, spent or expired token is `404 not_found`, an address that already has an account is `409 account_exists`, and an address with other orders is `409 claim_unavailable` (register with a code instead). Sign in with `login` (password) or `sendMagicLink` then `verifyOtp` (emailed code; any account, with or without a password, unless the store has switched it off — see `store.auth.passwordless` in `client.system.getStoreInfo`). `forgotPassword` then `resetPassword` recovers a password, and `changePassword` changes or sets one. A session is `{ access_token, refresh_token, expires_in, expires_at, token_type: 'shopper' }`; `refreshToken` swaps the refresh token for a new pair (each refresh token works once), and `logout` ends the session. `getCurrentUser` reads the signed-in shopper. A login refusal is `invalid_credentials` for every cause, or `password_reset_required` after a correct password; a code refusal is `invalid_code`; an `xAuthToken` the store does not accept is `invalid_token`.
- **`cartWishlist`**: Unified interface for shopping carts and wishlists. `captureCheckoutContact` and `recoverCheckoutCart` record a guest's email at checkout and restore the cart behind a reminder link. On a marketplace key the cart calls take `storeId` (required there): the merchant whose items the cart holds. A marketplace cart is held by `xSessionId` rather than a `customer_id`, and is never visible to the merchant's own storefront.
- **`search`**: Semantic (vector-based) and keyword search functionality. Pass `personalize: true` together with a customer session (`x-auth-token`) to nudge results toward that shopper's preferences while keeping query relevance primary. The store's synonyms apply to the query. A sentence that matches no product name ("best products for summer") is read for its meaning, so the summer range is found; those results carry a `matchReason` of `Related to your search` or `In the <name> collection`. The response carries `redirect` (null when there is none) when the merchant sends the query to a page, collection, category or product; the storefront decides whether to navigate.
- **`recommendations`**: AI-driven suggestions. Types: `similar`, `also-bought` (each item flagged as a complement or an alternative), `next` (the products a shopper is most likely to view or add next given their current session — pass `sessionId` and/or a `productId` anchor), `trending`, `new`, `personalized`, and `bundle` (complements ranked ahead of alternatives).
- **`discovery`**: Windowed storefront signal rankings — `getMostViewedProducts`, `getMostAddedToCartProducts`, `getBestConvertingProducts`, each over a `windowHours` window (1h/1d/7d/30d). Returns product ids + a score for a "Popular now" shelf, a "Trending in carts" section, or a PDP "hot" badge. **Publishable-key accessible, every plan** — a simple non-personalized signal list, distinct from the ML `recommendations` engine.
- **`events`**: Record storefront interactions — `recordEvent({ requestBody: { event_type, variant_id | product_id, session_id } })` logs a product `view`, `add_to_cart`, or `add_to_wishlist`. These power the `next` recommendation type. Publishable-key accessible, so it can be called from the browser; the call returns immediately and never blocks the page.
- **`analytics`**: First-party storefront analytics — `collectAnalyticsEvent({ requestBody: { event_type, visitor_id, session_id, path, referrer, utm_*, duration_ms? } })` records a `session_start` (first event of a browsing session), `page_view` (each route change), or `page_close` (on page hide, with `duration_ms`, sent via `navigator.sendBeacon` to capture time-on-page + exit pages). Device, browser, OS, and country/region/city are derived automatically from the request — no tracking script to add. These power the merchant's traffic, audience, conversion-funnel, and revenue-by-source reporting. Publishable-key accessible; fire-and-forget, never blocks the page. (To attribute revenue to a source, pass the session's `attribution` when creating the order — see `orders`.)
- **`payments`**: Payment processing (Stripe, Mobile Money) and verification. For an order that carries `subscribe_save`, pass `save_payment_method: true` to `initializePayment` so the card is kept for the later deliveries; the response's `renewal_mode` says whether they are charged automatically (`off_session`) or the shopper confirms and pays each one (`confirm`). A test key refuses to initialize a payment on a provider configured with live credentials (`409 provider_not_test_mode`). `verifyPayment` called with a secret key returns a signed response (see [Verifying signed responses](#verifying-signed-responses)).
- **`pricing`**: Dynamic pricing engine and discount rule resolution. For customer-specific prices, pass `customerId` together with that shopper's `xAuthToken` (a session token), `xExternalAuth` (a bring-your-own-auth assertion) or `xIdpToken` (a token from the store's own identity provider); the customer's segment and tier then apply, and the response is private to that shopper. Without a matching credential the public price is returned.
- **`promotions`**: Read marketing campaigns and discounts, and compute discounts **server-side** so your storefront never reimplements the math: `calculatePromotionDiscount({ id, requestBody: { cart } })` returns the exact amount one promotion takes off a cart (with `eligible`/`reason` when it doesn't qualify), and `calculateBestPromotion({ requestBody: { cart } })` returns the single highest-value promotion to auto-apply. `bundle`/`bogo` promotions expose their product sets as id arrays (`bundle_products`, `bogo_required_products`, `bogo_free_products`) — pass `getPromotion({ id, expand: 'products' })` to get them resolved with embedded product details in one call (`*_resolved` arrays), or resolve the ids yourself with `products.getProduct`. Marketplace storefronts read and calculate a featured merchant's promotion by passing `storeId` (the `merchant_store_id` from the placement/collection). **Subscribe & Save**: `listSubscribeSaveOffers({ productId })` returns the merchant's live offers for a product (discount, the delivery rhythms a shopper can choose, minimum deliveries, the shopper-facing label), and `quoteSubscribeSave({ requestBody })` returns the price per delivery for a basket under one offer — the first delivery and the deliveries after it — computed server-side from the live catalogue price. Publishable-key accessible.
- **`giftCards`**: Gift card redemption, and balance tracking.
- **`bookings`**: Book services. `getServiceAvailability` lists the open times for one option of a service (with the price for each time and provider, and the places left for a class); `listServiceResources` lists the providers a customer can choose; `createBookingHold` holds a time for checkout and `createBookingRequest` asks for a time the store confirms by hand. A signed-in customer lists, moves and cancels their own bookings with `listCustomerBookings`, `getCustomerBooking`, `rescheduleCustomerBooking` and `cancelCustomerBooking`, within the store's policy.
- **`shipping`**: Delivery cost calculation + multi-carrier shipping. `getShippingZones` / `calculateShipping` price delivery from the merchant's zones + distance tiers (always available). `calculateShipping` also returns `options[]` — the store's delivery options (standard, plus any named options such as Express) and its pickup locations — and `deliverable: false` with pickup options only when the store does not deliver to the address but the shopper can collect; pass the chosen option's `id` to `orders.createOrder` as `shipping_option_id` (with `fulfillment_method: 'pickup'` for collection). When the store has **Shippo** connected and you pass a destination `address_to` + `parcel` to `calculateShipping`, the response ALSO includes live carrier `rates[]` (USPS/UPS/FedEx/DHL — each with `rate_id`, `provider`, `service`, `amount`, `estimated_days`); show them at checkout and carry the chosen `rate_id` into `orders.createOrder` as `shippo_rate_id`. A `rate_source` field on the response tells you which source produced it (`zone`, `tier`, `shippo`, `custom`, or `none`) — if the merchant has connected their own carrier as a Custom Integration, its options appear in the same `rates[]` with `rate_source: 'custom'`, and you handle them exactly like a Shippo rate. For tracking, the lightest path is to link to the carrier's own tracking page (saved on the order at `shipping_metadata.shippo.tracking_url` when the label is bought — no API call); use `trackShipment({ carrier, number })` only when you want the live status rendered inside your own UI. (Buying a shipping label is a merchant fulfillment action done in the admin — it charges the merchant's carrier account, marks the order shipped, and emits `order.shipped` — so it isn't part of the storefront SDK.) Manual zones/tiers keep working with or without Shippo. **Quote from a country alone:** `calculateShipping({ requestBody: { country_code: 'GB' } })` (optionally with `postal_code`) prices country and postcode zones and the "everywhere else" rate without coordinates, and the response's `cheapest_option` is the lowest-fee available option ("Delivery from £3.95"); map-drawn zones and distance rates need coordinates and are skipped, and when those are the store's only rules the answer is `configured: true` with `cheapest_option: null` and no "everywhere else" price (show no delivery price; send coordinates to price it). **Delivery dates:** when the store has set delivery days, each option (and each carrier rate with `estimated_days`) carries `min_days`, `max_days` and a `delivery_window` of `{ from, to, dispatch_date }` calendar dates computed in the store's timezone (`delivery.timezone`) from its dispatch cutoff and delivery weekdays; public holidays are not considered. **`configured: false`** means the store has set up no delivery charges (`fee` 0, `is_free` false): say nothing about delivery, never "free delivery".
- **`tax`**: Preview the tax for a shipping destination and cart **before** placing the order, so the storefront can show and charge the final tax-inclusive total. `previewTax({ requestBody: { ship_to, lines, currency } })` returns `tax_amount` plus a per-jurisdiction `tax_breakdown` when the store has automatic tax enabled (`tax_source: 'automatic'`), or `{ tax_source: 'fallback' }` when it isn't (apply the store's own rate). The estimate is never recorded for filing. Publishable-key accessible so it can be called from the browser at checkout — then compute `total_amount` (`subtotal + tax_amount + shipping − discount`) and pass that same total to `orders.createOrder`. (Order responses also carry `tax_amount`, `tax_breakdown`, and `tax_source`.)
- **`taxonomy`**: Manage categories and subcategories.
- **`cms`**: Shoppable content management (Blog posts, Lookbooks).
- **`messaging`**: Real-time customer support messaging. Receive a thread's new messages live (no polling) by opening a WebSocket with the `subscribeToThread` helper exported from the package root — no extra dependency required. The same subscription can surface **presence** (`onPresence`) — who is connected to that conversation right now — for a "seller is online" indicator. A message can answer one earlier message: `sendMessage` and `replyToGuestThread` take `reply_to_message_id`, and each message read back carries `reply_to` with the sender, the first 200 characters and `is_deleted` (`400 reply_to_not_found` when the original is not in the conversation or was deleted).
- **`ingestion`**: Sync an external product catalog into a store. `ingestProducts({ requestBody })` accepts a batch of products as JSON (or send XML/CSV with the matching `Content-Type`), matches by **SKU** (existing SKUs are updated, new ones created; pass `strategy: 'create_only'` to skip existing), and groups rows that share a `product_group` into one multi-variant product. A row may state its `fulfilment_kind` and that type's delivery settings in `fulfilment_config` (a download's files, a code's pool, an event ticket's rules). Returns a per-row result (`summary` counts, an `errors` array naming each rejected row, and a `warnings` array naming rows that were written but are not offered for sale until their delivery settings or required fields are complete). A request of up to 12 products returns that result at once. A request of 13 to 1,000 products returns an `IngestAccepted` (`status: 'accepted'`, `job_id`) and is processed in the background: read progress and the result with `getIngestJob({ id, xTimestamp, xSignature })` (`status` is `accepted`, `running`, then `success`, `partial` or `failed`; `summary.rows_processed` counts the rows finished), and send the same `Idempotency-Key` again to get the same `job_id` back. Requires a **secret key and a request signature** (sign like orders/payments — see HMAC Signature Verification). Validate a feed before integrating with the no-key helpers `getIngestSample({ format })` (returns a sample feed) and `testIngest({ requestBody })` (validates up to 1,000 products without writing; it checks each row's structure, not the store's delivery types).
- **`feeds`**: A store's public files, none of which needs a key: `getStoreCatalogFeedJson` / `getStoreCatalogFeedXml` (the catalog the merchant chose to publish, optionally token-protected), `getStoreLlmsTxt` / `getStoreLlmsFullTxt` (the store's Markdown summary and full catalog for AI assistants), and `getStoreAgentDescriptor` (`agent.json` — how an AI assistant connects to the store: the API, a publishable key to call it with, the feeds, and that every checkout is confirmed by the shopper).
- **`marketplace`**: Multi-merchant marketplaces — marketplace identity and branding, aggregated catalog reads, single-merchant shop pages, unified multi-merchant checkout with automatic payment splitting and **per-merchant shipping** (`marketplaceCheckoutQuote` returns what the checkout will charge — each merchant's shipping line, carrier options when a street address and a `parcel` are sent, and the total — without holding stock or starting a payment; pass the same body plus any chosen `rate_id` to `marketplaceCheckout`, whose `total_amount` includes shipping and whose `shipping_breakdown` lists each line), the unified cross-merchant customer profile, and the shopper's **marketplace wallet** (`getMarketplaceWallet` — credit the marketplace has issued, for example when a dispute is decided as credit; spend it at checkout with `wallet_amount` or `use_wallet: true`). The profile, the wallet and a signed-in checkout identify the shopper with one credential: `xAuthToken` (a Galactic Core shopper session, also accepted as `xCustomerToken`) or `xExternalAuth` (an assertion signed with the marketplace's signing secret). A guest purchase appears in a shopper's profile once they have verified the email address it was bought with; `customer.email_verified` reports whether they have. Checkout supports **per-merchant discounts** (apply a merchant's own promotion or gift card to that merchant's portion of the basket; marketplace-wide operator promotions apply automatically). Serves **operator-curated collections** (homepage merchandising sections of products, merchants, or promotions) alongside **sponsored ad placements** (rendered with a required "Sponsored" disclosure label) and operator-curated fallback placements; logs impression/click beacons. Marketplace recommendations are computed across every merchant in the marketplace, each item stamped with its source `merchant_store_id` — including session/`next`-item suggestions across merchants and the complement/alternative distinction on co-purchase results. On a **wholesale marketplace** (sellers are wholesale suppliers), a business browses what the suppliers sell (`listMarketplaceB2BCatalog`, no prices), applies once (`applyMarketplaceB2BBuyer`), sees each supplier's price for it (`getMarketplaceB2BPrices`), places one order across suppliers (`marketplaceB2BCheckout`), asks several suppliers for quotes (`createMarketplaceB2BRfqs`) and accepts or declines them, reads its orders and invoices, and pays an invoice through the marketplace (`payMarketplaceB2BInvoice`, all or part of the balance, confirmed with the returned `client_secret`); see "Wholesale Marketplaces" below.
- **`b2B`**: Wholesale (B2B) — the buyer-facing flow for a wholesale store. For a routine reorder, `createDirectOrder({ requestBody: { items: [{ variant_id, quantity }] }, idempotencyKey, xAuthToken })` places an order in one call: send only items and quantities — Galactic Core prices every line from the buyer's wholesale price list (never send a price), enforces minimum order quantities, and returns `settlement: "terms"` (a terms invoice was issued, which the supplier settles when payment is received) or `settlement: "pay_now"` (complete payment against the returned `order_id` via `client.payments.*`). For a negotiated order, `createRfq({ requestBody, idempotencyKey, xAuthToken })` requests a quote; the supplier prices it into a quote the buyer reads with `getQuote({ id })` and accepts with `acceptQuote({ id })` (which creates a purchase order) or declines with `rejectQuote({ id })`. Track purchase orders with `listPurchaseOrders`/`getPurchaseOrder`, and once the supplier confirms one, the terms invoice appears in `listInvoices`/`getInvoice` with its balance and status. To pay an invoice online, `payInvoice({ id, requestBody: { amount? }, xAuthToken })` opens a payment for the full balance or any part of it and returns `payment_url` — the supplier's hosted payment page, where the buyer pays through one of the supplier's own payment providers; the invoice moves to `partially_paid` or `paid` only once the provider confirms the payment, and the `b2b.invoice.partially_paid` / `b2b.invoice.paid` webhook events follow. Every call needs the buyer's session — pass `xAuthToken` (a session token) **or** `xExternalAuth` (a bring-your-own-auth assertion) — and every create needs an `Idempotency-Key`. Pricing quotes, confirming orders, fulfilling, and setting buyer credit are supplier admin actions, not in this API.
- **`returns`**: Returns a shopper lodges against their own online orders. `listReturnReasons()` fetches the reason codes + labels for your dropdown (API key only — no customer session). `createReturn({ requestBody, xAuthToken })` lodges a return for one of the signed-in customer's orders (it starts `pending`), and `listReturns(...)` / `getReturn({ id, xAuthToken })` track the customer's own returns and per-item status. List/get/create require a customer session — pass `xAuthToken` (a session token) **or** `xExternalAuth` (a bring-your-own-auth assertion). `reason_description` is required only when `reason_code` is `other`. A customer can only see and create their own returns; approving, refunding, issuing store credit, restocking, and rejecting are merchant actions in the admin, not in this API. When a return carries a pending store-credit offer (`credit_offer.status === 'pending'`), the shopper can `acceptReturnCredit({ id, xAuthToken })` to take the credit or `requestReturnRefund({ id, xAuthToken })` to ask for a refund instead; `getStoreCredit({ xAuthToken })` returns their redeemable balance. Spend store credit at checkout by passing `apply_store_credit: true` to `orders.createOrder`. A call made with a secret key to `listReturns` or `getReturn` returns a signed response carrying each return's refund amount, method and status (see [Verifying signed responses](#verifying-signed-responses)).
- **`system`**: Platform health checks and store metadata, including the store's currency (see below). The `profile` section of `getStoreInfo` summarises the store's contact details, social profiles and published legal documents. Each entry of `catalog.collections.list` in `getStoreInfo` carries `product_count`, the number of active products sold online in the collection (the same products `getProductCollectionItems` returns), or `null` when the count could not be read. With the store's secret key or a connected app with store read access, `store.agency_id` is the agency UUID or `null` for an independent store. Publishable keys and marketplace lookups omit the field. An omitted field tells you nothing about the store's agency.
- **`store`**: The store's public business profile and its published legal documents. `getStoreProfile()` returns support contact details, business and returns addresses, the legal identity behind the store, social profiles and public custom entries; `listStorePolicies()` lists the published documents (privacy, terms, returns, shipping, cookies, an optional legal notice and accessibility statement, and any the merchant adds) for a storefront's footer; `getStorePolicy({ slug, version? })` returns one document's text as Markdown — the latest, or an earlier published version so an order can show the terms it was placed under. Publishable-key accessible; drafts and private entries are never returned.
- **`agent`**: Tools for an AI shopping assistant acting on a store — your own model or conversation design calls them, and each returns structured data with an `evidence` array naming where every figure was read from. `getCapabilities()` lists every tool with the JSON Schema of its request and response, whether the hosted helpers can be called right now (`hosted_helpers_available`), and the name and logo the merchant has given their shopping assistant (`assistant`). Discovery: constraint search ranked by the store's own search, with per-result `match_reasons` and display `badges` (`search`). `search` pages with `offset` or the returned `next_cursor` (`has_more`, `next_offset`, `total_matched`; a cursor sent with different constraints is refused with `400`), returns a `summary` sentence to show above the results (it describes the whole result set, not the current page, and prints amounts in the store's currency format), and carries the merchant's `redirect` for the query when there is one, a product dossier with live stock per variant, the price a shopper is charged, specifications, reviews, shipping and the return window (`getProductContext`), side-by-side comparison (`compare`), a constraint check that separates met, missed and unpublished (`checkFit`), and alternatives (`getAlternatives`). Deciding: the landed total of a basket — promotion, shipping and tax for the address (`quote`), draft carts kept apart from the shopper's live cart (`createCartDraft`, `getCartDraft`, `applyCartDraft`), and cart insights (`getCartInsights`). The shopper's own data, with their consent (`setConsent`, `getShopperContext`, `getWishlistInsights`, `getReorderSuggestions`, `getOrderStatus`), and a return on one of their orders while it is inside the store's window (`requestReturn`). Standing instructions (`createMandate`, `listMandates`, `cancelMandate`): reorder an item every so many days, or watch for it to come back in stock or reach a price — always capped at a per-unit price the shopper sets; when the condition holds a checkout is prepared, the `agent.mandate.triggered` webhook event carries its confirmation link, and the shopper is emailed it — nothing is paid until they confirm. Checkout: `createCheckoutIntent` prices the basket, freezes the price and holds the stock, and returns a single-use `confirmation_token` (a publishable key is held to limits on how often it creates intents, how many wait at once and how much of one item it holds — `409 hold_limit_reached` past them; a recognised assistant platform gets its own larger allowance per store instead of the per-address one); no order exists until the shopper confirms with `confirmCheckoutIntent`, which re-prices first and answers `409 quote_changed` rather than charging a different amount. With `confirmation_mode: 'hosted'` the intent also returns a `confirmation_url` — the store's own confirmation page, where the shopper reviews the quote, confirms and pays through the store's payment provider — for an assistant that hands the shopper a link instead of confirming for them. Every tool above is deterministic and costs what any storefront read costs. `interpret` (a message in plain language → its `intent`, and for a product request the constraints `search` accepts; other messages get a `reply` from what the store has published, plus follow-up `suggestions`; with a `conversation_id` it reads a follow-up such as "cheaper ones" in context) works with or without the hosted helpers: greetings, order and store questions, price limits, `in stock`, the store's own colours and category names are read by fixed rules at no cost, and `classified_by` (`rules` or `helper`) says which read the message; a first shopping request in a conversation without a title also returns a `conversation_title`. When the store has published no answer to a store question and the assistant cannot answer it, `interpret` returns `can_escalate: true` with an `escalation_prompt` (also the last sentence of `reply`); if the shopper agrees, `escalateQuestion` (`confirm: true`, their `message`, and an `email` unless they are signed in) passes the question to the store team as a message in the merchant's inbox — limited to 2 questions per 24 hours per email address and per network address, and 10 a day per store, past which it answers `429 escalation_limit_reached`. Only a message the hosted helper reads is paid for with the store's AI credits, as is `draftCartFromIntent` (an intent and a budget → a priced draft, selected only from in-stock search results). A storefront's saved assistant conversations are kept with `listAssistantConversations`, `createAssistantConversation`, `getAssistantConversation`, `appendAssistantConversationTurn`, `deleteAssistantConversation`, `deleteAllAssistantConversations` and `adoptGuestAssistantConversations` (a guest's conversations move to the shopper on sign-in). Guests and signed-in shoppers have separate fair-use budgets, the guest one smaller: a guest who reaches it receives `429 guest_limit_reached` (`details.signed_in_limit`, `details.sign_in_raises_limit: true`), a cue to offer sign-in; a signed-in shopper, or a network address, that passes its budget receives `429 agent_rate_limited`. Both carry `Retry-After`. `getStorePolicies()` returns returns, shipping, payment methods and currencies; `getUsage()` (secret key) returns the credit balance and this month's helper spend. With a marketplace operator key, `search`, `compare`, `getAlternatives`, `quote` and the checkout intent methods span every seller of that marketplace: each result and line names its seller (`merchant_store_id`, `merchant_name`), a quote is the marketplace checkout's own pricing with a per-seller breakdown in `sellers`, and `confirmCheckoutIntent` places one marketplace order and returns a single payment's `client_secret`; each seller then receives their own order. `interpret` and `draftCartFromIntent` work there too; a message the helper reads is paid from the marketplace operator's own AI credits, and `interpret` falls back to the rules when they are off or run out, and a draft holds only that marketplace's items; `getCartDraft` reads it back. The other agent methods act on one store and need that store's key. **Subscribe & Save** (with the shopper's consent): `getSubscribeSaveOffersForProduct` returns a product's offers with the price per delivery; `createAgentShopperSubscription` prepares a hosted checkout whose page shows the terms and an unticked agreement box, so the shopper reads, accepts and pays the first order themselves (a guest is refused with `409 account_required`); `listAgentShopperSubscriptions`, `pauseAgentShopperSubscription`, `skipAgentShopperSubscription`, `cancelAgentShopperSubscription` and `updateAgentShopperSubscription` act on the shopper's existing ones. `getStoreAgentDescriptor` carries `subscribe_save: true` when the store offers it.
- **`agencySignup`**: The calls an agency makes from its own signup and pricing pages, with no API key. `getAgencyPricing()` returns the agency's plans (or the platform plans when its merchants are billed by the platform) with its active automatic offers, in major units; the agency is resolved from the browser's `Origin` or from `xAgencySignupKey`. `getPlatformOffers()` returns the platform's active automatic offers. `agencyMerchantSignup({ requestBody })` runs the `send`, `verify` and `provision` steps; `provision` accepts an optional `plan`, `period` and `offer_code` that carry to the merchant's first checkout.
- **`sandbox`**: Developer tooling for the **sandbox (test) environment** — **secret test key (`tybrite_sk_test_*`) only**, and only ever affects sandbox data. `resetSandbox()` (or `deleteSandboxData()`) wipes all your sandbox test data instantly instead of waiting for the 30-day cleanup (it resolves with `undefined` when the reset is complete, or with `{ status: 'accepted', holds_remaining }` when the last stock holds are still being cleared, which takes seconds); `advanceSandboxTime({ requestBody: { advance_days } })` fast-forwards sandbox time so abandoned-cart windows elapse, reserved stock releases, and analytics roll forward without waiting (returns a summary of what shifted / was left alone); `replaySandboxWebhook({ requestBody: { event_id } | { type } })` queues a re-send of a recorded sandbox webhook event to your endpoints without recreating the underlying record (it resolves at once with `status: 'accepted'`; each delivery's outcome is in the event's delivery log). `seedSandboxPromotion()`, `seedSandboxGiftCard()` and `seedSandboxCampaign()` create discount instruments in your sandbox — these are otherwise created by the merchant in their admin, which writes production, so seeding is how a discount comes to exist in your sandbox at all. Each takes an optional body and produces a ready-to-use instrument from its defaults. `seedSandboxB2bBuyerAccount({ requestBody: { customer_id } })` creates the B2B buyer account that the `/v1/b2b/*` endpoints require, which is what makes that surface reachable with a test key. `seedSandboxPricingRule()` creates a dynamic-pricing rule so `/v1/prices/*` returns a rule-adjusted price you can build against. A sandbox order never lowers the merchant's live stock; `setSandboxStockLevels({ requestBody: { variant_id, stock } })` (or `{ items: [...] }` for up to 100) sets a sandbox-only level that a test key reads in place of live stock — on product and priced reads, cart and checkout stock checks — and that sandbox orders take from, so low-stock and sold-out behaviour can be tested. `listSandboxStockLevels()` returns each level beside the live count; `deleteSandboxStockLevel({ variantId })` and `clearSandboxStockLevels()` remove them, as does a reset.

> **Custom Integrations are transparent to this SDK.** A merchant can extend the platform with **Custom Integrations** — automations that react to store events, and custom providers that stand in for a built-in capability (email, SMS, marketing, tax, shipping rates, sales channels, or payments), run either on the platform or on the merchant's own signed HTTPS endpoint. This is all configured in the merchant admin and runs server-side; there is **no SDK surface to call** and your storefront code doesn't change. The same endpoints work whether a built-in or a custom provider is active. The only SDK-observable effect: `shipping.calculateShipping` may return a custom carrier's options in `rates[]` with `rate_source: 'custom'` (handle it like a `shippo` rate), and `payments.initializePayment` accepts a provider name outside the built-in set the same way it accepts `stripe`/`paypal`.

## Key usage by operation

Which key each operation needs. **`pk`** = publishable (browser-safe, read + cart/wishlist writes); **`sk`** = secret (server-only, full access); **+ session** = also requires the shopper's customer session — `xAuthToken`, `xExternalAuth`, or `xIdpToken` (see [Customer sessions](#customer-sessions)); **+ HMAC** = secret key **and** a request signature (see [HMAC Signature Verification](#hmac-signature-verification)).

| Operation | Key |
| :--- | :--- |
| Products, collections, specs, **brands** (`client.products.*`) | `pk` or `sk` |
| Categories & subcategories (`client.taxonomy.*`) | `pk` or `sk` |
| Prices (`client.pricing.*`) | `pk` or `sk` · customer-specific prices **+ session** |
| Search — text, typo-tolerant, autocomplete & semantic (`client.search.*`) | `pk` or `sk` |
| Tax preview (`client.tax.previewTax`) | `pk` or `sk` (browser) |
| **Recommendations** (`client.recommendations.*`) | **`sk` only** |
| Discovery — most-viewed / carted / converting (`client.discovery.*`) | `pk` or `sk` (browser) |
| Event capture (`client.events.recordEvent`) | `pk` (browser) |
| Analytics (`client.analytics.collectAnalyticsEvent`) | `pk` (browser) |
| Blog posts, lookbooks, newsletter & lead forms (`client.cms.*`) | `pk` or `sk` |
| Store info (`client.system.getStoreInfo`), health | `pk` or `sk` |
| Agency pricing and signup (`client.agencySignup.*`) | no key (the agency resolves from the browser Origin or `xAgencySignupKey`) |
| Store profile & policies (`client.store.*`) | `pk` or `sk` |
| Cart & wishlist (`client.cartWishlist.*`) | `pk` (browser) — **+ session** when a `customer_id` is supplied (includes `notifyWhenAvailable`, which needs a session only when it carries a `customer_id`) |
| Auth — register / verify / claim account / login / logout / OTP / reset / change (`client.authentication.*`) | **`sk` only** (`getCurrentUser` accepts `pk` or `sk`) |
| Create customer (`createCustomer`) | **`sk` only** |
| Customer self — profile & addresses (`getCustomer`, `updateCustomer`, …) | `pk` **+ session** |
| List / get orders (`listOrders`, `getOrder`) | **`sk` only** |
| Create / update order (`createOrder`, `updateOrder`) | **`sk` only + HMAC** |
| Shopper's delivered items (`listShopperFulfilments`, `revealShopperFulfilmentCodes`, `downloadShopperFulfilmentFile`) | `pk` **+ session** (a download with the link token needs neither) |
| Payment methods (`getPaymentMethods`) | `pk` or `sk` |
| Initialize / verify payment (`initializePayment`, `verifyPayment`) | **`sk` only** (init also **+ HMAC**) |
| List reviews (`listReviews`) | `pk` or `sk` (pk sees approved only) |
| Submit/delete own review (`client.reviews.*` writes) | `pk` **+ session** |
| Returns — lodge / track / accept-credit (`client.returns.*`) | `pk` **+ session** (`listReturnReasons` needs no session) |
| Disputes — open / track / message / cancel (`client.disputes.*`) | `pk` **+ session** (`listDisputeReasons` needs no session) |
| Messaging (`client.messaging.*`) | `pk` **+ session** |
| Gift card check (`checkGiftCard`) | `pk` or `sk` · list mine (`listGiftCards`) → `pk` **+ session** |
| Promotions (`client.promotions.*`) | `pk` or `sk` |
| Shipping — zones, calculate, track (`client.shipping.*`) | `pk` or `sk` |
| Webhook endpoints & events (`client.webhooks.*`) | **`sk` only** |
| Catalog ingestion push (`ingestProducts`) and its job read (`getIngestJob`) | **`sk` only + HMAC** · sample/test (`getIngestSample`, `testIngest`) → no key |
| Public store files — catalog feed, llms.txt, agent.json (`client.feeds.*`) | No key |
| GC Connect — authorize / token / revoke (`client.gcConnect.*`) | Public (OAuth client credentials) · list sessions → `sk` · team (`getConnectTeam`) → the connection's key pair with the `team:read` scope |
| Marketplace — checkout, checkout quote, info, profile, wallet (`client.marketplace.*`) | Operator key (profile and wallet also **+ one shopper credential**: `x-auth-token`/`X-Customer-Token` or `x-external-auth`) |
| B2B — RFQ / quote / PO / invoice (`client.b2B.*`) | `pk` or `sk` **+ buyer session** (`x-auth-token`/`x-external-auth`/`x-idp-token`) · creates need `Idempotency-Key` · wholesale stores |
| Agent tools — search, product context, compare, fit, alternatives, quote, cart drafts, store policies (`client.agent.*`) | `pk` or `sk` |
| Agent `escalateQuestion` | `pk` or `sk` · a signed-in shopper's session, or an `email` for a guest · requires `confirm: true` |
| Agent `interpret` · `draftCartFromIntent` | `pk` or `sk` · `interpret` is free when read by rules; a helper-read message and `draftCartFromIntent` debit the store's AI credits |
| Agent shopper tools — consent, own context, wishlist insights, reorder suggestions, order status, apply a draft | `pk` **+ session** |
| Agent checkout intents — create / get / cancel | `pk` or `sk` (create takes `Idempotency-Key`) · confirm → **+ session**, or a guest's `contact` with the `confirmation_token` |
| Agent usage (`getUsage`) | **`sk` only** |
| Agent tools on a marketplace — search, compare, alternatives, quote, hosted helpers (operator's AI credits), `getCartDraft`, checkout intents (`client.agent.*`) | Operator key · confirm takes the guest's `contact` with the `confirmation_token` (plus a shopper credential when signed in) |
| Sandbox tools — reset / time-travel / replay / seed / stock levels (`client.sandbox.*`) | **`sk` test key only** (`tybrite_sk_test_*`; sandbox env) |

## Examples by service

One happy-path example per service. Unless noted, examples assume a publishable-key client
(`const client = new Tybrite({ apiKey: 'tybrite_pk_live_...' })`); where a call is secret-key only,
the example uses `server` (`const server = new Tybrite({ apiKey: 'tybrite_sk_live_...' })`) and says
so. See the [Key usage by operation](#key-usage-by-operation) matrix below, plus
[Authentication](#authentication) and [HMAC Signature Verification](#hmac-signature-verification).

### products

```typescript
const { brands } = await client.products.listBrands();
// → [{ brand: 'Acme', product_count: 42 }, ...] — pair with listProducts({ brand }) for a brand page
```

#### Filter, sort and facet a product list

`listProducts` filters, sorts and counts on the server, and every option combines with `search`, `brand`, `categoryId`, `subcategoryId` and one `cursor`.

```typescript
// Products from $20 to $100 whose colour is Black or Navy, cheapest first, with the exact match count
const page = await client.products.listProducts({
  minPrice: '20',
  maxPrice: '100',
  spec: { color: ['Black', 'Navy'], material: ['Cotton'] }, // OR within a field, AND across fields
  sort: 'price_asc', // 'featured' (default) | 'price_asc' | 'price_desc' | 'newest'
  includeTotal: true, // adds pagination.total; omitted otherwise
  limit: 24,
});
console.log(page.pagination.total, page.products.length);

// Next page: the cursor belongs to this sort and these filters; a different sort or filter returns 400
const next = await client.products.listProducts({
  minPrice: '20', maxPrice: '100', spec: { color: ['Black', 'Navy'], material: ['Cotton'] },
  sort: 'price_asc', limit: 24, cursor: page.pagination.next_cursor,
});

// The values a shopper can filter by, with a count for each (same filters, no cursor or sort)
const facets = await client.products.listProductFacets({ minPrice: '20', maxPrice: '100' });
// → { total, price: { min, max }, brands: { values: [{ value, count }], truncated },
//     categories, subcategories, specs: [{ field, label, type, values: [{ value, count }], truncated }],
//     display_currency, currency_symbol }
```

Each variant carries an online price (`price`; its in-store price when none is set) and an optional online sale price (`sale_price`), which is present only when it is above zero and below `price`. A client strikes `price` exactly when `sale_price` is present. A listed product shows the `price` and `sale_price` of its lowest-priced variant, and that variant's price (the sale price when present, otherwise `price`) is the product's price for the bounds, the price sorts and the facets range. On a product detail, `price_range` is the lowest and highest variant price. The cart charges the same per-variant price (`unit_price`), and dynamic pricing applies on top of it. A product with no price is excluded when a bound is set and comes last in both price orders. A facet list holds at most 20 values (`truncated` reports more). These options are not available on marketplace operator keys or together with `personalize` or `b2b`.

#### Downloads, codes and event tickets

```typescript
const product = await client.products.getProduct({ id: 'product-uuid' });
// → product.fulfilment_kind === 'event_ticket'; each variant carries its own kind and terms:
// variants[0].fulfilment → { kind: 'event_ticket', sale_ends_at, max_per_order: 6, entry_label: 'VIP entrance', available: 42 }
// `available` is the number of units that can still be bought (null = unlimited); it can lag a sale by seconds.
```

### taxonomy

```typescript
const { categories } = await client.taxonomy.listCategories({ limit: 50 });
// → [{ id, name, slug, product_count }, ...] — build your nav, then filter listProducts({ categoryId })
```

### pricing

```typescript
const price = await client.pricing.getProductPrice({ id: 'product-uuid', quantity: 2 });
// → { resolved_price, display_currency, currency_symbol, base_currency, exchange_rate, ... }
```

### search

```typescript
const results = await client.search.searchProducts({ q: 'wireless headphones', limit: 10 });
// → { query, results: [{ productId, score, matchReason }], totalResults }
// Natural-language? Use client.search.semanticSearch({ requestBody: { query, limit } }).

// Misspellings still find the product. When exact matching returns nothing the query is retried
// against a similarity match, so 'snoboard' reaches the snowboards. Those results carry a
// matchReason of 'Similar name' or 'Similar brand' rather than 'Text match', so you can label them
// ("showing results for …") instead of presenting an approximate match as an exact one.
const fuzzy = await client.search.searchProducts({ q: 'snoboard' });
// → results[0].matchReason === 'Similar name'

// A sentence is read for its meaning when no product name matches. `redirect` is the merchant's
// destination for the query (null when none); offer it beside the results.
const sentence = await client.search.searchProducts({ q: 'best products for summer' });
// → results[0].matchReason === 'Related to your search' · sentence.redirect === null

// Type-ahead: call on each keystroke from the second character. Returns terms to suggest, not
// products — run searchProducts once the shopper picks one.
const ac = await client.search.autocompleteSearch({ q: 'sno', limit: 5 });
// → { query, suggestions: [{ suggestion, kind: 'product' | 'brand' | 'subcategory', score }] }
```

### recommendations

```typescript
// Secret-key only (a publishable key gets 403) — call from your server.
const { recommendations } = await server.recommendations.getRecommendations({
  requestBody: { type: 'similar', productId: 'product-uuid', limit: 8 },
});
// → { type, recommendations: [...ranked products], fromCache, computedAt }
// Types: similar | also-bought | next | trending | new | personalized | bundle
// Each item carries `relation` (`complement` | `alternative`, null when the list has no anchor product)
// and `source` (the kind of signal that produced it, which stays accurate when a list is topped up from another kind).
```

### giftCards

```typescript
const card = await client.giftCards.checkGiftCard({ code: 'GIFT-XXXX-YYYY' });
// → { valid, balance, status, expiry_date, maximum_usage_percentage, gift_card } — redeem by passing gift_card_redemption to orders.createOrder
// The code matches regardless of letter case and surrounding spaces. The response never includes `customer_id` or `issued_to`,
// and `fields` naming either fails with 400.
```

### bookings

```typescript
// Open times for one option of a service, for one day (never cached).
const { data: slots } = await client.bookings.getServiceAvailability({
  productId, variantId, from: '2027-01-12T00:00:00Z', to: '2027-01-13T00:00:00Z',
});
// → [{ starts_at, ends_at, resource_id, seats_left, price }]  price in major units, for that time and provider

// Hold the chosen time for checkout (a guest gives contact.email; a signed-in customer sends customer_id with x-auth-token).
const hold = await client.bookings.createBookingHold({
  requestBody: { variant_id: variantId, starts_at: slots[0].starts_at, resource_id: slots[0].resource_id, contact: { email: 'jo@example.com' } },
});
// → { hold_id, status: 'held', hold_expires_at, price, deposit_amount, ... }  409 slot_taken when the time was just taken

// The signed-in customer's own bookings, and a cancellation within the policy.
const mine = await client.bookings.listCustomerBookings({ customerId, when: 'upcoming', xAuthToken });
const outcome = await client.bookings.cancelCustomerBooking({ id: mine.data[0].id, requestBody: { customer_id: customerId }, xAuthToken });
// → { status: 'cancelled', within_free_window, fee_amount, refund_amount, fee_outstanding, ... }
```

### promotions

```typescript
const best = await client.promotions.calculateBestPromotion({
  requestBody: { cart: [{ product_id: 'product-uuid', quantity: 2, price: 49.99 }] },
});
// → the single highest-value promotion to auto-apply, with the discount it grants
```

### cartWishlist

```typescript
const cart = await client.cartWishlist.addToCart({
  requestBody: { variant_id: 'variant-uuid', quantity: 1 },
  xSessionId: 'session-uuid', // anonymous cart; or pass xAuthToken for a signed-in shopper
});
// → the updated cart with its line items and totals

// A shopper asks to be emailed once when a sold-out variant is available again.
await client.cartWishlist.notifyWhenAvailable({
  id: 'variant-uuid',
  requestBody: { email: 'shopper@example.com', consent: true },
});
// → { requested: true }   (the same answer for a new, a repeated and an at-the-limit request)
//   refusals: 409 in_stock | 404 not_found | 404 not_available (the merchant switched the message off and Klaviyo is not connected) | 429 rate_limited

// A guest's email and cart are recorded at the first step of checkout. After the store's waiting period a
// `checkout.abandoned` event fires and, when marketing_consent is true, the store sends one reminder email.
await client.cartWishlist.captureCheckoutContact({
  requestBody: {
    email: 'john.doe@example.com',
    marketing_consent: false, // exactly what the shopper chose; an unticked box is false
    recovery_url: 'https://shop.example.com/checkout', // must be one of the store's own storefront addresses
    cart_id: 'session-uuid', // the cart's X-Session-Id; or send `lines: [{ variant_id, quantity }]`
  },
});
// → { capture_id }

// On the page the reminder link opens, pass its `cart_recovery` query value to restore the cart.
const { lines } = await client.cartWishlist.recoverCheckoutCart({ requestBody: { token: cartRecoveryParam } });
// → lines: [{ variant_id, product_id, name, sku, quantity, unit_price, image_url, available }]; re-add them with addToCart
//   an unknown, expired or foreign token answers one uniform 404
```

### authentication

```typescript
// Sign-up: two steps. register sends a code and returns no session.
await client.authentication.register({
  requestBody: { email: 'shopper@tybritelabs.com', password: '...', redirect_to: 'https://shop.example.com/account?link=register' },
});
// → { status: 'verification_required', email, expires_in: 900 }   (identical for a new and an existing address)

const { session, user, customer } = await client.authentication.verifyRegistration({
  requestBody: { email: 'shopper@tybritelabs.com', code: '123456', password: '...' },   // or { link_token, password } from the emailed link; password only when register sent one
});
// → { message, user, customer, session: { access_token, refresh_token, expires_in, expires_at, token_type: 'shopper' } }

// Sign-in: password, or an emailed code.
const signedIn = await client.authentication.login({
  requestBody: { email: 'shopper@tybritelabs.com', password: '...' },
});
// → pass signedIn.session.access_token as xAuthToken on customer-scoped calls
//   refusals: 401 invalid_credentials (unknown address, wrong password, no password) | 401 password_reset_required | 429 rate_limited

await client.authentication.sendMagicLink({ requestBody: { email: 'shopper@tybritelabs.com' } });
// → { status: 'code_sent', expires_in: 900 }
const viaCode = await client.authentication.verifyOtp({ requestBody: { email: 'shopper@tybritelabs.com', code: '123456' } });

// Keep the session fresh: each refresh token works once, so store the new pair every time.
const next = await client.authentication.refreshToken({ requestBody: { refresh_token: signedIn.session.refresh_token } });
// → { message, session }   401 invalid_refresh_token means the shopper is signed out

// Password recovery and change
await client.authentication.forgotPassword({ requestBody: { email: 'shopper@tybritelabs.com' } });
await client.authentication.resetPassword({ requestBody: { email: 'shopper@tybritelabs.com', code: '123456', new_password: '...' } });
await client.authentication.changePassword({ xAuthToken: next.session.access_token, requestBody: { current_password: '...', new_password: '...' } });
```

### customers

```typescript
const customer = await client.customers.getCustomer({ id: 'customer-uuid', xAuthToken: session.access_token });
// → { id, name, email, phone, store_metrics, ... } (requires the customer's own session)

const { fulfilments } = await client.customers.listShopperFulfilments({ id: 'customer-uuid', xAuthToken: session.access_token });
// → [{ id, kind: 'digital', status: 'delivered', downloads: [{ asset_id, file_name, download_url }] },
//    { id, kind: 'code', codes: { count: 1, masked: ['••••••••'], reveal_url } },
//    { id, kind: 'event_ticket', tickets: [{ holder_name, entry_label, qr_payload, qr_svg }] }, ...]

const { codes } = await client.customers.revealShopperFulfilmentCodes({
  id: 'customer-uuid',
  fulfilmentId: fulfilments[1].id,
  xAuthToken: session.access_token,
});
// → [{ label: 'Licence key', code: 'ABCD-EFGH-IJKL-MNOP' }]; each reveal is recorded and rate-limited

// Files: open the entry's download_url (it carries the link token as `t`) and the response is a 302 to the file.
await client.customers.downloadShopperFulfilmentFile({ fulfilmentId, assetId, t: linkToken });
```

### orders

```typescript
// Secret key + HMAC signing required — see HMAC Signature Verification.
const order = await client.orders.getOrder({ id: 'order-uuid' });
// → the order with line items, totals and status

// An order of event tickets: no delivery address, billing country and postcode for tax, a name per attendee.
const tickets = await server.orders.createOrder({
  idempotencyKey: 'order-1771523993-abc123', xTimestamp, xSignature,
  requestBody: {
    customer_email: 'john.doe@example.com', customer_name: 'John Doe',
    billing_address: { country_code: 'US', postal_code: '10001' },
    items: [{ variant_id: 'ticket-variant-uuid', quantity: 2, attendee_names: ['John Doe', 'Jane Doe'] }],
    subtotal: 80, total_amount: 80, payment_method: 'stripe',
  },
});
// → order.fulfillment_method === 'none', order.items[0].fulfilment_kind === 'event_ticket'
```

### payments

```typescript
const { methods } = await client.payments.getPaymentMethods();
// → the providers this store has configured (e.g. stripe). initializePayment is secret-key + HMAC.
```

### shipping

```typescript
// Zone / distance pricing (always available):
const fee = await client.shipping.calculateShipping({
  requestBody: { latitude: 40.7128, longitude: -74.006, order_total: 120 },
});
// → { fee, rate_source: 'zone'|'tier'|'none', ... }

// Every way the shopper can receive the order — delivery options and pickup locations:
const quote = await client.shipping.calculateShipping({
  requestBody: {
    latitude: 40.6782, longitude: -73.9442, country_code: 'US', postal_code: '11225', order_total: 50,
    items: [{ variant_id: 'variant-uuid', quantity: 2 }],
  },
});
// → { deliverable, restriction, options: [{ id: 'place', method: 'delivery', name: 'Standard delivery', fee, estimate },
//     { id: 'pickup:<location id>', method: 'pickup', name: 'Pickup at Brooklyn store', fee, location }, …] }
// Pass the chosen option's id to createOrder as `shipping_option_id` (and `fulfillment_method: 'pickup'`
// with `pickup_location_id` for a pickup option), with `shipping_amount` equal to its fee.

// With Shippo connected — pass a destination + parcel to ALSO get live carrier rates:
const carrierQuote = await client.shipping.calculateShipping({
  requestBody: {
    latitude: 40.748, longitude: -73.985, order_total: 120,
    address_to: { street1: '350 5th Ave', city: 'New York', state: 'NY', zip: '10118', country: 'US' },
    parcel: { length: '10', width: '8', height: '4', distance_unit: 'in', weight: '2', mass_unit: 'lb' },
  },
});
// → { fee, rate_source: 'shippo', rates: [{ rate_id, provider, service, amount, estimated_days }, …] }
// Show rates[], let the shopper pick, and pass the chosen rate_id to createOrder as `shippo_rate_id`.

// Track a parcel once the order has a tracking number (the merchant buys the label in the admin):
const status = await client.shipping.trackShipment({ carrier: 'usps', number: order.tracking_number });
```

### returns

```typescript
const reasons = await client.returns.listReturnReasons();
// → [{ code: 'damaged', label: 'Arrived damaged' }, ...] for your return-reason dropdown.
// createReturn / listReturns / getReturn require a customer session (xAuthToken or xExternalAuth).
```

### reviews

```typescript
const { reviews } = await client.reviews.listReviews({ productId: 'product-uuid', sort: 'newest' });
// → approved reviews for the product. submitReview requires a customer session.
```

### messaging

```typescript
// Customer-scoped: pass the shopper's session token + their customer id.
const { threads } = await client.messaging.listThreads({ xAuthToken: session.access_token, customerId: 'customer-uuid' });
// → the customer's support threads.

// Live updates: open a WebSocket to the thread (no polling, no extra dependency).
import { subscribeToThread } from '@tybrite-labs/sdk';
const unsubscribe = subscribeToThread({
  apiKey: 'tybrite_pk_live_...',
  threadId: 'thread-uuid',
  authToken: session.access_token, // or externalAuth for bring-your-own-auth
  onMessage: (message) => console.log('new message', message),
  // Optional presence: who is connected to THIS conversation right now (per-thread,
  // not global). Use it for a "seller is online" indicator.
  onPresence: ({ type, participants }) => console.log(type, participants),
});
// later: unsubscribe();
```

### cms

```typescript
const { posts } = await client.cms.listPosts({ limit: 10 });
// → published blog posts (shoppable). Lookbooks: client.cms.listLookbooks(...).

// What to read next, ranked server-side. Render `reason`, not `score` — the list is ordered by a
// rank that nudges a different category up, so the scores are not always decreasing.
const { related } = await client.cms.getRelatedPosts({ slug: 'best-tech-gifts-2026', limit: 4 });

// Most read, over a window that widens until enough posts qualify. `window_days` says which.
const { posts: mostRead, window_days } = await client.cms.getTrendingPosts({ limit: 6 });

// Capture a newsletter signup from the storefront (email-keyed, idempotent):
await client.cms.subscribeNewsletter({ requestBody: { email: 'shopper@tybritelabs.com', source: 'footer' } });

// Render a merchant-defined lead form, then submit it. The form lists its fields, consent wording,
// the hidden field to leave empty (hp_field) and whether a challenge is asked for:
const form = await client.cms.getLeadForm({ slug: 'spring-lookbook' });
await client.cms.submitLeadForm({
  slug: 'spring-lookbook',
  requestBody: {
    email: 'john.doe@example.com',
    answers: { first_name: 'John' },
    consents: { email: true },
  },
  idempotencyKey: crypto.randomUUID(),
});
```

### events

```typescript
await client.events.recordEvent({
  requestBody: { event_type: 'view', product_id: 'product-uuid', session_id: 'session-uuid' },
});
// → 202 fire-and-forget; powers the `next` recommendation type. Never blocks the page.
```

### analytics

```typescript
await client.analytics.collectAnalyticsEvent({
  requestBody: { event_type: 'page_view', visitor_id: 'visitor-uuid', session_id: 'session-uuid', path: '/products/abc' },
});
// → fire-and-forget; device/browser/geo are derived server-side. Powers merchant analytics.
```

### tax

```typescript
// Preview tax for the cart BEFORE placing the order, so the storefront shows the final total.
const tax = await client.tax.previewTax({
  requestBody: {
    ship_to: { line1: '350 Fifth Avenue', city: 'New York', region: 'NY', country: 'US', postal_code: '10118' },
    lines: [{ quantity: 2, amount: 598, item_code: 'SAM-WATCH-6', category_name: 'Wearables' }],
    currency: 'USD',
  },
});
// → { tax_amount: 53.08, tax_source: 'automatic', breakdown: [ { jurisName: 'NEW YORK CITY', rate: 0.045, tax: 26.91 }, … ] }
// (or { tax_source: 'fallback' } when automatic tax isn't configured — apply the store's own rate.)

const subtotal = 598, shipping = 5.99, discount = 0;
const total_amount = subtotal + (tax.tax_amount ?? 0) + shipping - discount; // 657.07 → pass to createOrder
```

### store

```typescript
const { profile } = await client.store.getStoreProfile();
// → { contact, addresses, business, social, policies, custom_fields, updated_at }

const { policies } = await client.store.listStorePolicies();
const footerLinks = policies.map((p) => ({ label: p.title, href: p.external_url ?? `/policies/${p.slug}` }));

const { policy } = await client.store.getStorePolicy({ slug: 'privacy' });
// → { slug, title, version, latest_version, effective_date, published_at, body (Markdown), format, external_url }
```

### system

```typescript
const { store, features } = await client.system.getStoreInfo({});
// → store config (default_currency, currencies, timezone, ...) + a `features` flag block
if (features.gift_cards) renderGiftCardField();
```

**Reading `features` flags.** Each flag answers "render this capability **now**?" — it is `true`
only when the capability is both available to the store **and** has data/config to surface. `false`
is broad: the plan doesn't include it, or it's included but not set up yet, or both. Two kinds:
- **Plan-gated** (`true` = plan includes it AND configured): `ai_recommendations`, `semantic_search`,
  `multi_currency`, `dynamic_pricing`, `cms`, `lookbooks`, `returns`. Starter has none of these;
  Growth adds `cms`/`lookbooks`/`returns`; Premium adds the rest.
- **Data-presence** (`true` = the store has ≥1 of that item; every plan): `gift_cards`, `promotions`,
  `messaging`, `specifications`, `collections`.
- **Shopping assistants**: `agentic_commerce` (the Agent API, `true` on every store) and
  `agent_hosted_helpers` (the Agent API's hosted helpers can be called right now).

Because `false` is ambiguous, `features.feature_status` gives the **reason** per flag — `available`
(boolean `true`), `awaiting_data` (in plan/ungated but no data yet → **pre-build the UI**, it lights
up automatically when data arrives), `not_in_plan` (plan excludes it → hide; upgrade required), or
`unavailable` (switched off or not ready at the moment; the reason is not disclosed). Pass
`cache: false` to read the flags as they are at this moment:

```typescript
if (features.gift_cards) renderGiftCardField();
else if (features.feature_status.gift_cards === 'awaiting_data') renderGiftCardField({ pending: true });
// 'not_in_plan' → don't build it

// The merchant's shopping assistant, as they named it (each field null when unset).
const { name, logo_url } = store.shopping_assistant;

// The merchant's design system (null when the store has none or has switched it off).
// Palette entries carry a #RRGGBB `hex` and a `role`; typography holds the merchant's own
// descriptions, not CSS. Re-read /v1/store/info on the `store.design_system_updated` event.
if (store.brand) applyBrand(store.brand.palette, store.brand.typography);
```

### marketplace

```typescript
// Marketplace only — requires an operator key.
const info = await client.marketplace.getMarketplaceInfo({});
// → marketplace identity + branding; pass { storeId } for one merchant's full store info

// The marketplace's merchants (a "Shops" directory or a merchant filter)
const { merchants } = await client.marketplace.listMarketplaceMerchants();
// → { merchants: [{ store_id, store_name, store_code, logo_url, description, product_count }], total }

// The signed-in shopper's marketplace wallet (credit issued by the marketplace)
const shopperToken = 'SHOPPER_SESSION_TOKEN'; // from client.authentication.login(...)
const wallet = await client.marketplace.getMarketplaceWallet({ xAuthToken: shopperToken });
// → { data: { balance: 3, currency: 'USD', credits: [...] } }
```

### b2B

```typescript
// Wholesale (B2B) — a wholesale store. Every call needs the buyer's session
// (x-auth-token or x-external-auth); creates need an Idempotency-Key.
const session = "..."; // the buyer's x-auth-token from client.authentication.login

// Self-serve reorder: place an order in one call. Send only items + quantities —
// the server prices each line from the buyer's wholesale price list.
const order = await client.b2B.createDirectOrder({
  xAuthToken: session,
  idempotencyKey: crypto.randomUUID(),
  requestBody: { items: [{ variant_id: "…", quantity: 10 }] },
});
// order.data.settlement is "terms" (invoice issued) or "pay_now" (pay against order_id).

// Negotiated order: request a quote → accept it into a purchase order → the invoice follows on terms.
const rfq = await client.b2B.createRfq({
  xAuthToken: session,
  idempotencyKey: crypto.randomUUID(),
  requestBody: { line_items: [{ variant_id: "…", quantity: 25 }] },
});
const po = await client.b2B.acceptQuote({ id: quoteId, xAuthToken: session });
const invoices = await client.b2B.listInvoices({ xAuthToken: session });
// invoices.data[0].balance / .status — the supplier records payment against a terms invoice.
```

### agent

```typescript
// Price a basket for an address: promotion first, shipping on the discounted amount, tax last.
const { data: quote } = await client.agent.quote({
  requestBody: {
    items: [{ variant_id: 'variant-uuid', quantity: 2 }],
    shipping_address: { line1: '350 Fifth Avenue', city: 'New York', state: 'NY', postal_code: '10118', country: 'US' },
  },
});
// → { lines: [...], subtotal, discount, shipping, tax, grand_total, total_is_final, currency }

// Hand the basket to the shopper. Nothing is placed until they confirm.
const { data: intent } = await client.agent.createCheckoutIntent({
  idempotencyKey: crypto.randomUUID(),
  requestBody: { items: [{ variant_id: 'variant-uuid', quantity: 2 }], shipping_address: quote.shipping_address! },
});
// Show intent.quote to the shopper; on their approval:
const { data: placed } = await client.agent.confirmCheckoutIntent({
  id: intent.id!,
  requestBody: { confirmation_token: intent.confirmation_token!, contact: { email: 'jordan.lee@example.com', name: 'Jordan Lee' } },
});
// → { intent, order: { id, payment_status: 'pending', … }, payment: { initialize_body, methods } }

// Or hand the shopper a link: the store's confirmation page shows the quote, takes their contact
// details, confirms, and passes payment to the store's own provider.
const { data: hosted } = await client.agent.createCheckoutIntent({
  idempotencyKey: crypto.randomUUID(),
  requestBody: { items: [{ variant_id: 'variant-uuid', quantity: 1 }], shipping_address: quote.shipping_address!, confirmation_mode: 'hosted' },
});
// hosted.confirmation_url → 'https://{store host}/confirm/{intent id}#t=…'

// A standing instruction for a signed-in shopper who has granted consent: reorder every 30 days while
// the price stays at or under 25.00. Each time it fires the shopper is emailed a link to confirm.
const { data: mandate } = await client.agent.createMandate({
  xAuthToken: session.access_token,
  requestBody: { kind: 'reorder', variant_id: 'variant-uuid', quantity: 2, max_unit_price: 25, interval_days: 30, max_triggers: 6, shipping_address: quote.shipping_address! },
});
// → { id, status: 'active', next_check_at, … }

// A return on one of the shopper's orders, while getOrderStatus lists request_return.
const { data: ret } = await client.agent.requestReturn({
  id: 'order-uuid', xAuthToken: session.access_token, requestBody: { reason_code: 'wrong_size' },
});
// → { id, return_number, status: 'pending', … }

// On a marketplace, `marketplaceClient` is created with the marketplace's operator key: one basket
// spans sellers and settles as one marketplace order.
const { data: mq } = await marketplaceClient.agent.quote({
  requestBody: { items: [{ variant_id: 'variant-uuid', quantity: 1 }, { variant_id: 'other-seller-variant-uuid', quantity: 1 }], shipping_address: quote.shipping_address! },
});
// → { marketplace: true, lines: [{ merchant_store_id, merchant_name, … }], sellers: [{ merchant_store_id, merchandise_total, shipping }], grand_total }
const { data: mi } = await marketplaceClient.agent.createCheckoutIntent({
  idempotencyKey: crypto.randomUUID(),
  requestBody: { items: [{ variant_id: 'variant-uuid', quantity: 1 }], shipping_address: quote.shipping_address! },
});
const { data: order } = await marketplaceClient.agent.confirmCheckoutIntent({
  id: mi.id!,
  requestBody: { confirmation_token: mi.confirmation_token!, contact: { email: 'john.doe@example.com', name: 'John Doe' } },
});
// → { intent, order_group: { id, total_amount, sellers }, payment: { provider: 'stripe', client_secret, … } }
```

### ingestion

```typescript
const sample = await client.ingestion.getIngestSample({ format: 'json' });
// → a sample feed to model your data on. ingestProducts (the write) needs a secret key + signature.

```

### feeds

```typescript
const summary = await client.feeds.getStoreLlmsTxt({ store: 'GTS001' });
// → the store's Markdown summary for AI assistants; getStoreLlmsFullTxt lists every product.

const descriptor = await client.feeds.getStoreAgentDescriptor({ store: 'GTS001' });
// → { version, store, api: { base_url, publishable_key, capabilities, openapi }, feeds, checkout }
```

### agencySignup

```typescript
// From an agency's own page (no key): the plans and any running automatic offer.
const { billed_by, plans, offers } = await client.agencySignup.getAgencyPricing({});
// plans[0] → { slug: 'gold', name: 'Gold', currency: 'USD', monthly: 123, annual: 1230 }   (major units)
// offers[0].prices → [{ plan: 'gold', period: 'annual', price: 1230, discount: 246, final: 984 }]

// Signup: the plan, period and code the merchant chose carry to their first checkout.
await client.agencySignup.agencyMerchantSignup({ requestBody: { action: 'provision', email, password, store_name, plan: 'gold', period: 'annual', offer_code: 'WELCOME10' } });
```

### webhooks

```typescript
const { webhook_endpoints } = await client.webhooks.listWebhookEndpoints({ limit: 50 });
// → your registered endpoints. createWebhookEndpoint registers a new one (secret key).
// Endpoints and events belong to the key's environment: a test key sees and receives sandbox only.
```

### gcConnect

```typescript
// "Login with GC" OAuth-style flow — your app sends the merchant to the authorize URL.
const request = await client.gcConnect.getConnectAuthorize({
  clientId: 'your-client-id',
  redirectUri: 'https://your-app.com/callback',
  scope: 'products:read orders:read',
  state: 'csrf-token',
});
// → the consent request details to render before the merchant approves access
```

The `openid`, `email` and `profile` scopes return the signed-in person (`user`: `sub`, `email`,
`email_verified`, `name`) in the token response. A request made of those scopes alone is
identity-only: any Galactic Core user can approve it, no store is linked and no keys are issued
(`sk`, `pk`, `pair_id`, `store_id` and `environment` are absent from the response). Combined with
store scopes, the person must own the store they link, and the response also carries `store_role`.
`storeHint` preselects a store on the consent screen when the signed-in user owns it.

```typescript
// With the `team:read` scope (alongside another store scope), list the linked store's people.
const team = await client.gcConnect.getConnectTeam();
```


## Advanced Usage

### Currency
**Currency rides on every priced response — you don't fetch it separately.** Each product (from
`listProducts`/`getProduct`) and every pricing response carries `display_currency` (the code) and
`currency_symbol` inline; pricing responses also add `base_currency` and `exchange_rate`. So you
format money straight from the row you already loaded. Both fields are `fields=`-selectable.

```typescript
const fmt = (amount: number, currency: string) =>
  new Intl.NumberFormat(undefined, { style: 'currency', currency }).format(amount);

const { products } = await client.products.listProducts({
  fields: 'name,price,display_currency,currency_symbol',
});
products.forEach((p) => console.log(p.name, fmt(p.price, p.display_currency))); // e.g. €349.99
```

Store information is **configuration metadata** — use it to know *which* currencies a store supports
(e.g. to render a currency switcher), not as the per-response source of truth:

```typescript
const { store } = await client.system.getStoreInfo({});
store.default_currency; // the store's base currency (same value pricing returns as base_currency)
store.currencies;       // every currency the store has enabled, e.g. ['USD','GBP','EUR']
```

Single-currency stores (`currencies: ['EUR']`) display everything in `default_currency`.
Multi-currency stores expose `features.multi_currency: true` and the full `currencies` list, so you
can offer a currency switcher. On a marketplace, read currency from
`client.marketplace.getMarketplaceInfo`.

### Field Filtering
Reduce payload size by requesting only specific fields.

```typescript
const product = await client.products.getProduct({
  id: 'prod_123',
  fields: 'id,name,sku,images,price,attributes.color,seo_title,seo_description,seo_keywords'
});

// Render a search-engine-friendly product page:
document.title = product.seo_title ?? product.name;
// <meta name="description" content={product.seo_description ?? product.description} />
```

### Cursor-Based Pagination
Efficiently navigate large datasets with cursor-based pagination (no offset limits).

```typescript
// Fetch first page
const page1 = await client.products.listProducts({ limit: 20 });

// Fetch next page using cursor
if (page1.pagination.has_more) {
  const page2 = await client.products.listProducts({
    limit: 20,
    cursor: page1.pagination.next_cursor
  });
}

// Infinite scroll pattern
let cursor = undefined;
do {
  const page = await client.products.listProducts({ limit: 20, cursor });
  // Process page.products...
  cursor = page.pagination.next_cursor;
} while (page.pagination.has_more);
```

### Idempotency (Safe Retries)
Prevent duplicate orders and updates during network failures by providing unique `Idempotency-Key` headers.

```typescript
// Creating an order
const order = await client.orders.createOrder({
  idempotencyKey: 'order-2026-02-16-xyz789', // Unique per order creation
  requestBody: { ... },
});

// Updating an order (requires different key)
const updated = await client.orders.updateOrder({
  id: order.id,
  idempotencyKey: 'update-shipping-xyz789-1234567890', // Unique per update operation
  requestBody: { tracking_number: '1Z999AA10123456784' },
});
```

### Orders accepted under load (`202`)
On a deployment with deferred order writes enabled, `createOrder` can answer `202` instead of `201` while the store's order rate or backlog is high. The order does not exist yet and the response does not contain it; it is created a moment later under the same `Idempotency-Key`. The SDK types the result as a union: `Order` (a replay of an order that exists), the created-order envelope (`{ order, ... }`), and `OrderAccepted` (`{ status: 'accepted', idempotency_key, message? }`). Read the order by sending the same `createOrder` call again with the same `idempotencyKey` and the same body: it returns the order once it exists and `OrderAccepted` while it is still waiting.

```typescript
import { OrderAccepted } from '@tybrite-labs/sdk';

const placeOrder = () => client.orders.createOrder({ idempotencyKey, xTimestamp: Math.floor(Date.now() / 1000), xSignature: sign(), requestBody });

let result = await placeOrder();
for (let attempt = 0; 'status' in result && result.status === OrderAccepted.status.ACCEPTED && attempt < 20; attempt++) {
  await new Promise((r) => setTimeout(r, 2000));
  result = await placeOrder(); // same key, same body: the order is created once
}
// result is now the order or the created-order envelope, never OrderAccepted
```

`xTimestamp` must be within 5 minutes of server time, so each replay is signed with a fresh timestamp.

### Rate limits and guest budgets
A publishable key is limited per shopper network at each store, and a request with no verified shopper credential (a guest) has its own, lower hourly budget there when the merchant has set one. A guest past that budget receives `429` with the code `guest_limit_reached`; a signed-in shopper, or a guest whose budget is not lower than the signed-in one, receives `rate_limited`. The shopping assistant endpoints answer a guest the same way, with a per-minute or per-hour budget. `guest_limit_reached` carries `details.signed_in_limit` and `details.sign_in_raises_limit: true`, and the `X-RateLimit-Limit`, `X-RateLimit-Remaining`, `X-RateLimit-Reset` and `Retry-After` headers describe the window that refused the request. The SDK does not wait out a `guest_limit_reached` refusal; it throws the `ApiError` straight away so a storefront can offer sign-in.

```typescript
import { ApiError } from '@tybrite-labs/sdk';

try {
  await client.products.listProducts({});
} catch (err) {
  if (err instanceof ApiError && err.status === 429 && err.body?.error?.code === 'guest_limit_reached') {
    const { signed_in_limit, retry_after } = err.body.error.details;
    // Offer sign-in; a signed-in shopper has a budget of `signed_in_limit` in the same window.
  }
  throw err;
}
```

### HMAC Signature Verification
Orders and payments require HMAC-SHA256 signatures, which prove the request body wasn't altered in transit and block replay attacks (a 5-minute timestamp window). HMAC does **not** vouch for the *values* in the body — see [Server is the price authority](#server-is-the-price-authority) below for how amounts are validated.

**Which secret to sign with:** if you obtained your keys through **Login with GC** (the GcConnect flow), sign with the `signing_secret` returned by the token exchange — it's scoped to your connection and can be rotated/revoked independently. Otherwise (a merchant signing for their own store), use the store's signing secret from the **Integrations** page (Developer section). In the examples below, `hmacSecret` is whichever of these applies to you.

```typescript
import crypto from 'crypto';

// Example 1: Creating an order
const timestamp = Math.floor(Date.now() / 1000);
const orderBody = JSON.stringify({
  customer_id: 'cust_123',
  items: [{ product_id: 'prod_abc', quantity: 1, unit_price: 100 }],
  total_amount: 100
});

const payload = `${timestamp}.${orderBody}`;
const signature = crypto.createHmac('sha256', hmacSecret)
  .update(payload)
  .digest('base64');

const order = await client.orders.createOrder({
  idempotencyKey: 'order-unique-key',
  xTimestamp: timestamp,
  xSignature: signature,
  requestBody: JSON.parse(orderBody)
});

// Example 2: Initializing a payment
const paymentTimestamp = Math.floor(Date.now() / 1000);
const paymentBody = JSON.stringify({
  provider: 'stripe',
  amount: 100.00,
  currency: 'usd',
  email: 'customer@tybritelabs.com'
});

const paymentPayload = `${paymentTimestamp}.${paymentBody}`;
const paymentSignature = crypto.createHmac('sha256', hmacSecret)
  .update(paymentPayload)
  .digest('base64');

const payment = await client.payments.initializePayment({
  idempotencyKey: 'payment-1234567890-abc',
  xTimestamp: paymentTimestamp,
  xSignature: paymentSignature,
  requestBody: JSON.parse(paymentBody)
});
```

#### Taking a Stripe payment on your own page

Pass `mode: 'embedded'` to receive a `client_secret` and `publishable_key` instead of a hosted `checkout_url`. Mount the Stripe payment form with them; the customer can pay by card, Apple Pay, Google Pay or Link without leaving the page, and `success_url` and `cancel_url` are not needed.

```typescript
const payment = await client.payments.initializePayment({
  idempotencyKey: 'payment-1234567890-abc',
  xTimestamp: paymentTimestamp,
  xSignature: paymentSignature,
  requestBody: {
    provider: 'stripe',
    mode: 'embedded',
    amount: 100.00,
    currency: 'usd',
    email: 'customer@tybritelabs.com',
    order_id: order.id
  }
});
// → { success, provider: 'stripe', type: 'embedded', reference, order_id,
//     client_secret, publishable_key, payment_intent_id, amount, currency, environment }
```

The order settles from Stripe's confirmation. To check a payment yourself, call `payments.verifyPayment` with the `reference` or the `payment_intent_id`. Repeating the request with the same `idempotencyKey` while the payment is still open returns the same `client_secret` with `idempotent: true`. Apple Pay is offered on the storefront addresses registered for the store in Payments settings.

**Note:** The SDK automatically handles HMAC signing when you provide your HMAC secret during initialization. Get your HMAC secret from the Integrations page (Developer section) in your dashboard.

### Verifying signed responses

A call made with a secret key to `orders.listOrders`, `orders.getOrder`, `payments.verifyPayment`, `returns.listReturns` or `returns.getReturn` returns two headers when the store has a signing secret:

| Header | Value |
|--------|-------|
| `X-Signature-Timestamp` | The time the response was signed, in Unix seconds. |
| `X-Signature` | `base64(HMAC-SHA256(signing_secret, "{timestamp}.{body}"))`, where `{body}` is the exact bytes of the response after transport decompression. |

A signature lets a server confirm that a body is the one the platform produced and was not changed in transit, for example by a proxy that terminates TLS. A call made with a publishable key is not signed, and the signing secret is never placed in a browser.

The signing secret is the one used to sign requests (see [HMAC Signature Verification](#hmac-signature-verification)): the store's signing secret, or the connection's own `signing_secret` for a key issued through Login with GC. During a rotation, a verifier can hold both the old and the new secret.

`verifyResponseSignature(body, headers, secret, opts?)` recomputes the signature with Web Crypto and compares it in constant time. It returns `true` when the signature matches under any supplied secret and `X-Signature-Timestamp` is within `toleranceSeconds` (default 300) of the current time, and `false` for a missing or malformed header, a stale timestamp, a changed body or a wrong secret. It runs on Node.js 18 and later and on other server runtimes that provide Web Crypto.

```typescript
import { verifyResponseSignature } from '@tybrite-labs/sdk';

// Read the body as text so the exact received bytes are verified; parse it afterwards.
const res = await fetch('https://api.tybritelabs.com/v1/orders/order-uuid', {
  headers: { Authorization: `Bearer ${secretKey}` },
});
const body = await res.text();

const valid = await verifyResponseSignature(body, res.headers, [currentSecret, previousSecret]);
if (!valid) throw new Error('The order response failed signature verification');

const order = JSON.parse(body);
```

Verification applies to the bytes received, so a body is passed as the string from `res.text()` or the bytes from `res.arrayBuffer()`, and is not parsed and re-serialised first. The generated service methods return parsed objects, so a response is verified on a direct `fetch` call as above. A response without the two headers (no signing secret on record, or a publishable key) returns `false`.

### Server is the price authority

Checkout never trusts client-supplied money. When you call `orders.createOrder`, `marketplace.marketplaceCheckout`, or `payments.initializePayment`, the server independently recomputes every item price from the live catalog and validates the totals — so a signed-but-dishonest body is still rejected. Send honest values:

- **Item prices** — set each item's `unit_price` / `total_price` to the catalog price (the value from `products` / `pricing`), never a number you computed. A mismatch returns `400 price_mismatch`, and the stored order always uses the catalog price regardless.
- **Discounts** — a `discount_amount` must be backed by a real entitlement. Pass the actual `promotion_usages: [{ promotion_id, discount_amount }]` and/or `gift_card_redemption: { code, amount }` the shopper qualifies for; the server recomputes the legitimate maximum and rejects anything above it with `400 discount_invalid` (a discount with no real promotion or gift card behind it caps at 0). Never fabricate or hardcode a discount to lower the price.
- **Totals** — `subtotal + tax + shipping − discount` must reconcile, and `shipping_amount` may not be negative (`400 price_mismatch`). A gift card **is part of `discount_amount`**: fold the redeemed amount in so the total reflects it (a $50 card on a $250 cart → `discount_amount: 50`, `total_amount: 200`, `gift_card_redemption: { code, amount: 50 }`; the shopper pays $200 and the card balance drops $50). You can't redeem more than the card's balance.
- **Payments** — when you pass an `order_id`, `initializePayment` checks `amount` against the order's authoritative total and returns `400 amount_mismatch` on a mismatch; pass the order's real `total_amount`.

To discover the legitimate discount *before* checkout, use the server-side calculators and send exactly what they return:

```typescript
// What does this promotion actually take off the cart?
const promo = await client.promotions.calculatePromotionDiscount({
  id: 'promo_id',
  requestBody: { cart: [{ product_id: 'prod_abc', quantity: 2, price: 49.99 }] },
});
// → { eligible: true, discount_amount: 10.00, reason: null }

// Or let the server pick the single best promotion to auto-apply:
const best = await client.promotions.calculateBestPromotion({
  requestBody: { cart: [{ product_id: 'prod_abc', quantity: 2, price: 49.99 }] },
});

// Check a gift card's redeemable balance before applying it:
const gc = await client.giftCards.checkGiftCard({ code: 'GC-XXXX-YYYY' });
// → { valid: true, balance: 25.00, currency: 'USD' }
```

For multi-merchant `marketplaceCheckout`, you pass discount **identifiers only** — each `discounts` entry names a `merchant_store_id` and an optional `promotion_id` / `gift_card_code`; the server resolves the real amount per merchant (and the operator-funded share) and rejects an invalid one with `400 discount_invalid`. There is no client-supplied amount on that call at all.

### Anonymous Carts
Handle carts for users who haven't logged in yet using `X-Session-Id`.

```typescript
// Add item to anonymous cart — cart items are variant-grained (see "Product IDs vs Variant IDs").
await client.cartWishlist.addToCart({
  requestBody: {
    variant_id: 'variant_abc',
    quantity: 1
  },
  xSessionId: 'session_uuid_generated_on_client'
});
```

### Product IDs vs Variant IDs

A **product** is the catalog entry (the "Cotton Hoodie"); a **variant** is a specific buyable SKU of it (the "Cotton Hoodie / Navy / M"). Every product has at least one variant, one marked the default. The rule: **money and inventory are variant-grained; catalog and discovery are product-grained.** Carry the `variant_id` you put in the cart all the way through to the order — don't switch to `product_id` at checkout, or you may order the *default* variant instead of the one the shopper chose.

| Operation | Pass |
| :--- | :--- |
| `cartWishlist.addToCart`, `addToWishlist` | **`variant_id`** (required) — a specific SKU. |
| `cartWishlist.notifyWhenAvailable` | **`id`** — the variant the shopper is waiting for. |
| `marketplace.marketplaceCheckout` items | **`variant_id`** (required). |
| `orders.createOrder` items | **`variant_id`** preferred (the chosen SKU); `product_id` alone resolves the **default** variant. Send at least one — if both, `variant_id` wins. |
| `events.record` | **Either** `variant_id` or `product_id` — the server resolves the product. |
| `reviews.submitReview` | **`product_id`** (required); `variant_id` is an optional pin and is `null` on most reviews (expected, not missing). |
| `recommendations.getRecommendations` | **`product_id`** — the seed product. |
| `returns.createReturn` items | Neither — items reference the original `order_item_id`. |
| `products.getProduct`, `pricing.*` | **Either** — a multi-variant product returns a `variants[]` array; read the chosen `variant_id` from there. |

### Multi-Merchant Marketplaces
On a marketplace deployment, authenticate the storefront with a **marketplace operator key** (a publishable key). Catalog reads (`products`, `taxonomy`, `search`) then return the combined catalog across every active merchant. Pass `storeId` to narrow any of those reads to a single merchant's shop page. Read the marketplace's own identity and branding (or one merchant's full store information) with `marketplace.getMarketplaceInfo`, and check out a single cart spanning multiple merchants — one payment is split to each merchant automatically.

```typescript
const marketplace = new Tybrite({ apiKey: 'tybrite_pk_live_operator_...' });

// Marketplace identity & branding (name, logo, colors, contact)
const info = await marketplace.marketplace.getMarketplaceInfo({});

// Aggregated catalog across all merchants (each product carries its merchant_store_id)
const { products } = await marketplace.products.listProducts({ limit: 20 });

// Narrow to a single merchant's shop page
const merchantProducts = await marketplace.products.listProducts({ storeId: 'merchant-a' });

// One cart, many merchants → one payment, auto-split.
const shopperToken = 'SHOPPER_SESSION_TOKEN'; // from marketplace.authentication.login(...)
const items = [
  { variant_id: 'v1', merchant_store_id: 'merchant-a', quantity: 1 },
  { variant_id: 'v2', merchant_store_id: 'merchant-b', quantity: 2 },
];
const shipping_address = { line1: '350 5th Ave', city: 'New York', state: 'NY', postal_code: '10118', country: 'US' };

// Show each merchant's shipping line and the total before the shopper pays (nothing is reserved).
const quote = await marketplace.marketplace.marketplaceCheckoutQuote({
  requestBody: { items, currency: 'USD', shipping_address },
});
// quote.shipping_total, quote.total_amount, quote.sellers[].shipping.amount
// Send identifiers only (variant/merchant/quantity, and discount ids) — the server
// prices and splits everything. See "Server is the price authority" above.
const order = await marketplace.marketplace.marketplaceCheckout({
  requestBody: {
    items,
    shipping_address,
    customer_email: 'shopper@tybritelabs.com',
    currency: 'USD',
    use_wallet: true, // spend the signed-in shopper's marketplace wallet, if any
  },
  xAuthToken: shopperToken, // omit for a guest checkout
});
// order.wallet_applied is the wallet spend; order.total_amount is what is charged, shipping included.
// Complete the payment on the storefront with order.client_secret (Stripe.js).
```

### Wholesale Marketplaces
On a wholesale marketplace the sellers are wholesale suppliers and the buyers are businesses. Use the marketplace's key: a **secret** key for every write (the calls run on your server), a publishable key for prices. The buyer is a signed-in shopper of the marketplace: a marketplace shopper session (`xAuthToken`) or, for a marketplace that signs in its shoppers itself, an assertion signed with the marketplace's signing secret (`xExternalAuth`, carrying the business's `email`); send exactly one. A business applies once; once the marketplace approves it, it buys from every supplier, and each supplier keeps its own terms, credit and price list for it. A key of a retail marketplace is refused (`400 wrong_commerce_model`). Money is in major units in the marketplace's currency.

```typescript
const wholesale = new Tybrite({ apiKey: 'tybrite_sk_live_marketplace_...' });
const xAuthToken = 'SHOPPER_SESSION_TOKEN'; // from the marketplace's shopper sign-in

// Apply once; `status` is 'pending' until the marketplace approves the business.
await wholesale.marketplace.applyMarketplaceB2BBuyer({ xAuthToken, requestBody: { company_name: 'Acme Trading', country: 'GB' } });
const { data: buyer } = await wholesale.marketplace.getMarketplaceB2BBuyer({ xAuthToken });
// buyer.status, and per supplier: payment_terms, credit_limit, credit_available, on_hold

// What the suppliers sell (no prices: a price depends on the business). A publishable key is enough, and no shopper is needed.
const { data: catalog } = await wholesale.marketplace.listMarketplaceB2BCatalog({ q: 'bolts', limit: 24 });
// catalog.products[].variants[].id is what the price and order calls take; catalog.prices_visible_to_guests

// The price each supplier gives this business, and whether each line can be ordered as it stands.
const lines = [
  { variant_id: 'ab8411a6-06bf-4383-ae14-a4800ec02005', quantity: 24 },
  { variant_id: '6c6be067-441c-44a6-93ec-0f9f27d3129e', quantity: 6 },
];
const { data: prices } = await wholesale.marketplace.getMarketplaceB2BPrices({ xAuthToken, requestBody: { lines } });
// prices.lines[].unit_price, .purchasable, .reason ('below_moq', 'pack_size', 'not_priced', ...); prices.suppliers[].subtotal

// One order across suppliers, all or nothing (409 checkout_blocked lists each supplier that cannot take its part).
const { data: order } = await wholesale.marketplace.marketplaceB2BCheckout({
  xAuthToken, idempotencyKey: 'order-2026-12-08-0001',
  requestBody: { lines, shipping_address: '1 Dock Road, Leeds LS1 4AP' },
});
// order.amount_due_now is charged once on the marketplace's account: confirm it with order.client_secret (Stripe.js).
// Suppliers on credit terms invoice the business instead: order.sub_orders[].settlement, .invoice_id

// Ask several suppliers for quotes at once, then accept or decline each quote.
const { data: request } = await wholesale.marketplace.createMarketplaceB2BRfqs({
  xAuthToken, idempotencyKey: 'rfq-2026-12-08-0001', requestBody: { lines, note: 'Delivery to the north warehouse' },
});
const { data: rfqs } = await wholesale.marketplace.listMarketplaceB2BRfqs({ xAuthToken });
const quote = rfqs?.[0]?.quotes?.[0];
if (quote) await wholesale.marketplace.acceptMarketplaceB2BQuote({ id: quote.id!, xAuthToken });

// Orders (one purchase order per supplier) and invoices, with what is still due.
const { data: orders } = await wholesale.marketplace.listMarketplaceB2BOrders({ xAuthToken });
const { data: invoices } = await wholesale.marketplace.listMarketplaceB2BInvoices({ xAuthToken });

// Pay an invoice the marketplace collects (invoice.paid_through_marketplace), all of the balance or part of it.
const due = invoices?.find((i) => i.paid_through_marketplace && (i.amount_due ?? 0) > 0);
if (due) {
  const { data: payment } = await wholesale.marketplace.payMarketplaceB2BInvoice({
    id: due.id!, xAuthToken, idempotencyKey: 'inv-pay-2026-12-14-0001', requestBody: { amount: 100 },
  });
  // Confirm payment.client_secret with Stripe.js; the invoice records the payment once the processor confirms it.
}
```

### Returns
A return is a record a shopper raises against one of their own online orders; it starts `pending` and the **merchant** resolves it from their admin (approve/reject per line, then refund, store credit, or an even-swap exchange). This API is the **storefront half**: your code lodges returns, tracks their status (overall and per line item), and — when the merchant offers store credit — lets the shopper accept it or ask for a refund instead. There is no approve/refund method here by design; those are merchant actions. On a marketplace key the order must be one the shopper bought through the marketplace, the return is refund-only (`return_type: 'store_credit'` answers `400`), and `getStoreCredit` answers `400` — marketplace credit lives in the shopper's marketplace wallet (`marketplace.getMarketplaceWallet`).

Store credit is the one resolution the shopper must agree to: an offer arrives as `credit_offer.status === 'pending'`, the shopper accepts (balance is theirs to spend) or declines (merchant arranges a refund directly). Accepted credit is a redeemable balance you read with `getStoreCredit` and spend at checkout via `orders.createOrder({ apply_store_credit: true })`.

The reason list needs only an API key; lodging, listing, getting, and the store-credit actions additionally need a customer session token (`xAuthToken`, or `xExternalAuth` for bring-your-own-auth).

```typescript
const client = new Tybrite({ apiKey: 'tybrite_pk_live_YOUR_API_KEY' });

// Build the reason dropdown (no customer session needed)
const { data: reasons } = await client.returns.listReturnReasons();

// Lodge a return for the signed-in customer's order
const customerToken = 'CUSTOMER_SESSION_TOKEN'; // from client.authentication.login(...)
const { data: lodged } = await client.returns.createReturn({
  xAuthToken: customerToken,
  requestBody: {
    order_id: '770a0622-0401-63f6-c938-557766551111',
    reason_code: 'damaged',
    return_type: 'full_refund',
    items: [
      {
        order_item_id: '9c4f1d2e-aaaa-bbbb-cccc-1234567890ab',
        quantity: 1,
        condition: 'damaged',
        media: ['https://cdn.example.com/return-photo-1.jpg'],
      },
    ],
  },
});

// Track the customer's returns
const { data: myReturns } = await client.returns.listReturns({
  xAuthToken: customerToken,
  status: 'pending',
});
const detail = await client.returns.getReturn({ id: lodged.id, xAuthToken: customerToken });

// If the merchant offered store credit (detail.data.credit_offer.status === 'pending'),
// the shopper either accepts it or asks for a refund instead:
await client.returns.acceptReturnCredit({ id: lodged.id, xAuthToken: customerToken });
// or: await client.returns.requestReturnRefund({ id: lodged.id, xAuthToken: customerToken });

// Their redeemable balance, and spending it at checkout:
const { data: credit } = await client.returns.getStoreCredit({ xAuthToken: customerToken });
const result = await client.orders.createOrder({
  idempotencyKey: `order-${Date.now()}`,
  xTimestamp: Math.floor(Date.now() / 1000),
  xSignature: hmacSignature,
  requestBody: {
    customer_id: gcCustomerId,
    customer_email: 'jane@tybritelabs.com',
    customer_name: 'Jane Doe',
    billing_address: addr, shipping_address: addr,
    subtotal: 5000, total_amount: 5000, payment_method: 'card',
    items: [{ product_id: 'product-uuid', quantity: 1, unit_price: 5000, total_price: 5000 }],
    apply_store_credit: true, // spend the customer's balance; capped at the total
  },
});
console.log(result.store_credit_applied); // how much credit was applied
```

### Disputes
A dispute is how a shopper raises a problem with one of their own **marketplace** orders — item not received, damaged, or not as described. On a marketplace the operator sits between shopper and merchant: the shopper opens a dispute, the operator reviews it and applies a resolution (a refund, store credit, or another remedy), and the merchant is kept in the loop. This API is the **shopper half**: open a dispute, list and track their own, message the thread, and cancel one they opened while it is still open. There is no resolve/refund method here by design — the resolution is the operator's decision, surfaced back to your storefront via `resolution` and `resolution_amount`. When the operator decides a dispute as credit, the amount is added to the shopper's marketplace wallet (`marketplace.getMarketplaceWallet`).

A shopper can have only one open dispute per order. The reason list needs only an API key; every other action additionally needs a customer session (`xAuthToken`, or `xExternalAuth` for bring-your-own-auth).

```typescript
const client = new Tybrite({ apiKey: 'tybrite_pk_live_YOUR_API_KEY' });
const customerToken = 'CUSTOMER_SESSION_TOKEN'; // from client.authentication.login(...)

// Build the reason dropdown (no customer session needed)
const { data: reasons } = await client.disputes.listDisputeReasons();

// Open a dispute on the shopper's own order
const { data: dispute } = await client.disputes.openDispute({
  xAuthToken: customerToken,
  requestBody: {
    order_id: '770a0622-0401-63f6-c938-557766551111',
    reason: 'not_received',
    description: 'Tracking never updated and the parcel never arrived.',
  },
});

// Add a message to the dispute's thread while it's reviewed
await client.disputes.addDisputeMessage({
  id: dispute.id,
  xAuthToken: customerToken,
  requestBody: { message: 'Attaching a screenshot showing no tracking movement for 10 days.' },
});

// Track it, and read the operator's resolution once resolved
const { data: mine } = await client.disputes.listDisputes({ xAuthToken: customerToken, status: 'open' });
const detail = await client.disputes.getDispute({ id: dispute.id, xAuthToken: customerToken });
// detail.data.resolution / detail.data.resolution_amount once status === 'resolved'

// Cancel it while still open (e.g. the parcel turned up)
await client.disputes.cancelDispute({ id: dispute.id, xAuthToken: customerToken });
```

## Resources

- **Product:** [gc.tybritelabs.com](https://gc.tybritelabs.com)
- **Documentation:** [docs.tybritelabs.com](https://docs.tybritelabs.com) — [API Reference](https://docs.tybritelabs.com/api-reference/introduction) · [SDK Reference](https://docs.tybritelabs.com/sdk/introduction) · [Workflow Examples](https://docs.tybritelabs.com/workflows/introduction)

## License

MIT © Tybrite Labs

## Online tips

`payments.getPaymentMethods` includes `tipping` when the store accepts online tips. Pickup and
verified local delivery checkouts can offer a zero tip, configured suggestions and, where permitted,
a custom amount in the store currency. For a pending payable order, `orders.createOrder` accepts
`tip_amount` separately from `total_amount`. The payment amount is the returned order's
`grand_total`, which includes the tip after any store credit. A tip cannot be edited after creation.
