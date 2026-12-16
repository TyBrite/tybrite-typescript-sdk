/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { SearchRedirect } from '../models/SearchRedirect';
import type { ShopperSubscription } from '../models/ShopperSubscription';
import type { SubscribeSaveOffer } from '../models/SubscribeSaveOffer';
import type { CancelablePromise } from '../core/CancelablePromise';
import type { BaseHttpRequest } from '../core/BaseHttpRequest';
export class AgentService {
    constructor(public readonly httpRequest: BaseHttpRequest) {}
    /**
     * List the agent tools
     * The tool manifest for this store. Each entry names a tool, its HTTP operation, a JSON Schema for its
     * request and for its response `data`, the credential it needs, and its cost class: `deterministic` tools
     * read store data and cost what any storefront read costs; `hosted_helper` tools run a model and debit the
     * store's AI credits.
     *
     * `hosted_helpers_available` says whether the two hosted helpers can be called right now. When it is
     * false, calling one with a publishable key returns `403 helpers_unavailable`, the same answer whatever
     * the reason; a secret key receives the reason. The deterministic tools are always available.
     *
     * `assistant` carries the name and logo the merchant has given their shopping assistant, so an assistant
     * shopping the store can introduce itself the way the store does. Each field is null when the merchant
     * has not set it.
     *
     * Every Agent API response shares one envelope: `data`, `evidence` (where each figure was read from),
     * `computed_at`, `currency` and `environment`.
     *
     * Called with a marketplace operator key, the manifest lists the tools that span every seller of that
     * marketplace — search, compare, alternatives, quote, the hosted helpers and the drafts they make, and the
     * checkout intent tools — with `marketplace: true`,
     * and the marketplace shapes of their requests and responses. The single-store tools answer `403` to a
     * marketplace key; they need the store's own key.
     * @returns any The manifest
     * @throws ApiError
     */
    public getCapabilities(): CancelablePromise<{
        data: {
            tools?: Array<{
                name?: string;
                method?: string;
                path?: string;
                auth?: 'publishable' | 'secret' | 'shopper' | 'shopper_optional' | 'shopper_or_guest_token';
                cost_class?: 'deterministic' | 'hosted_helper';
                description?: string;
                request_schema?: any | null;
                response_schema?: Record<string, any>;
            }>;
            /**
             * Present and true when the key is a marketplace operator key.
             */
            marketplace?: boolean;
            /**
             * Whether the hosted helpers can be called right now.
             */
            hosted_helpers_available?: boolean;
            /**
             * Marketplace keys only. Whether a guest's checkout confirmation needs the six-digit code emailed to them (`person_proof`); the marketplace's setting.
             */
            guest_person_proof_required?: boolean;
            /**
             * The shopping assistant as the merchant has named it. Null fields are not set.
             */
            assistant?: {
                /**
                 * The assistant's display name.
                 */
                name: string | null;
                /**
                 * The assistant's logo image.
                 */
                logo_url: string | null;
            };
            response_contract?: Record<string, any>;
        };
        /**
         * Where each figure in `data` was read from.
         */
        evidence: Array<{
            source?: string;
            operation?: string;
            id?: string;
            field?: string;
            note?: string;
        }>;
        computed_at: string;
        /**
         * ISO 4217 code every amount in `data` is expressed in.
         */
        currency?: string | null;
        environment: 'production' | 'sandbox';
    }> {
        return this.httpRequest.request({
            method: 'GET',
            url: '/v1/agent/capabilities',
            errors: {
                401: `Authentication failed - invalid or missing API key`,
                402: `The store's subscription is not active, or the store is deactivated. Every API-keyed request for that store answers \`402\` with \`subscription_expired\` until the subscription is renewed.`,
                403: `Insufficient permissions for this key. A GC Connect key that was not granted the operation's scope (for example \`agent:read\` or \`orders:write\`) receives \`insufficient_scope\`, and the message names the scope. A request that needs a secret key (a publishable key on a write, whatever scopes it holds), or a marketplace operator key calling a single-store operation, receives \`forbidden\`. A store whose plan does not include the feature the route belongs to receives \`feature_not_available\`, whatever the key. A publishable key limited to the products that carry any of its tags receives \`out_of_scope\` for a product, variant, promotion, review or quote line outside its slice, and \`endpoint_not_allowed\` on a route that has no slice behaviour.`,
                429: `Too many requests. Besides the two codes every endpoint can answer (\`rate_limited\`, \`quota_exceeded\`), the shopping assistant endpoints answer \`agent_rate_limited\` when one shopper (their sign-in or guest session, with their network address, at this store) or one network address at this store passes the store's fair-use budget. There are two budgets: the tools (search, compare, product context, fit, alternatives, cart insights, quotes and drafts) and the AI helpers (\`interpret\`, \`cart-drafts/from-intent\`), which have a tighter one. Other shoppers at the store are unaffected. \`details\` names the budget, the window and when it resets; wait \`Retry-After\` seconds and retry. Not counted against the monthly quota.
                A guest (a session with no shopper credential) and a signed-in customer have separate budgets. When a guest reaches a guest budget that is lower than the signed-in budget, the code is \`guest_limit_reached\` instead: \`details.scope\` is \`guest\`, \`details.signed_in_limit\` is the signed-in shopper's budget for the same bucket and window, and \`details.sign_in_raises_limit\` is \`true\`. A storefront shows its sign-in prompt for this code and retries after sign-in, or after \`Retry-After\` seconds. A signed-in customer at their budget, and a guest stopped by a per-address or per-store ceiling, or whose budget is not lower than the signed-in one, still get \`agent_rate_limited\`. Both codes carry the same headers.`,
                500: `Internal server error. A 5xx response never carries \`details\`.`,
            },
        });
    }
    /**
     * Search by constraints
     * Constraint search over the store's catalogue, ranked by the store's own search. With a `query`, the order is the
     * order the store's search gives that query (`POST /v1/search` where the store's plan includes semantic search,
     * otherwise `GET /v1/search`), with the merchant's search rules applied: a product pinned for the query is shown
     * first in the merchant's order, a boosted one is lifted and a buried one is shown last. The constraints only remove
     * results, so what remains keeps the store's order (`ranking: store_search`). Products the store's search did not
     * return are added after its results and before any it buried: a direct match on brand, category, SKU or tags, and
     * the products of a collection the query names (`collections`), so "summer" finds the store's Summer collection.
     * Without a `query` the store's search has no order to give: the store's most-added-to-cart products come first,
     * then products on sale or in an offer, then the rest by name (`ranking: catalogue`).
     *
     * The store's search also applies the merchant's synonyms, its ranking by popularity, promotions and stock when the
     * store has turned it on, and its reading of a sentence that matches no product name (`searchProducts`): "best
     * products for summer" is read as "summer", so the storefront's search and this search return the same products. The
     * direct match here reads the query the same way, setting aside words that carry no product meaning.
     *
     * **Redirects.** When the merchant sends the query somewhere (a page address, a collection, a category or a
     * product), `redirect` names it, with the same shape as the store search's `redirect`. It is a suggestion to offer
     * the shopper beside the results; nothing navigates on its own. Null when there is none.
     *
     * **Paging.** `limit` results are returned from `offset` (default 0) of one ordered set: the store's search order,
     * then what this search adds, then what a rule buried. `next_cursor` (or `next_offset`) continues it; a cursor is
     * valid only for the constraints and personalisation it was issued for, and a mismatched one is refused with `400`.
     * `total_matched` is the size of the whole set; `has_more` is false on its last page. The order is recomputed the same
     * way for every page, so a page repeats nothing and skips nothing unless the catalogue changes between requests.
     * Paging is for store keys; a marketplace search returns one page.
     *
     * Every result carries `match_reasons` (why it is in the results, in words a shopper can read) and `badges` (short
     * labels for display). A result never carries a score. A product a rule pins or boosts carries the `featured` badge,
     * labelled "Featured"; which products a rule buries is not disclosed.
     *
     * | Badge `code` | Shown when | `label` |
     * |---|---|---|
     * | `featured` | The merchant's search rule pins or boosts the product for this query | Featured |
     * | `collection` | The product is in a collection the query names | The collection's name |
     * | `on_sale` | The product's online sale price is below its online price | On sale |
     * | `offer` | The product is part of a live buy-one-get-one or bundle offer | Buy one, get one / Bundle deal |
     * | `bestseller` | The product is among the store's most-added-to-cart products over the last 7 days (a measured list only) | Popular |
     * | `in_your_size` | A size was asked for in `attributes` and the product has it | In your size |
     * | `in_stock_low` | The product is in stock at or below the store's low-stock threshold | Only N left |
     *
     * With a shopper credential (`x-auth-token`, `x-external-auth` or `x-idp-token`) for a shopper who has granted
     * personalisation (`POST /v1/agent/me/consent`), the store's search ranks toward that shopper's taste, as it does on
     * the storefront (`personalised: true`). A credential that does not verify is refused with `401`.
     *
     * `attributes` are matched against each product's variant attributes, product attributes, brand and category — use
     * `POST /v1/agent/fit` to check a product's published specifications.
     *
     * `price` is the shopper price of the product's default variant, the same figure the product dossier, compare and
     * quote show: its online sale price when one applies, otherwise its online price, with the store's active dynamic
     * pricing rules applied in priority order. The in-store price is never used. `list_price` is that variant's online
     * price. The `on_sale` badge also shows when a pricing rule brings the price below it. The amount a shopper is
     * charged, after promotions, shipping and tax, comes from `POST /v1/agent/quote`.
     *
     * `in_stock_only` checks the variants of up to 20 multi-variant products per request; a product beyond that
     * is excluded unless its default variant is in stock.
     *
     * With a marketplace operator key the search spans every active seller of that marketplace and no other.
     * Each result names its seller (`merchant_store_id`, `merchant_name`), `price` is in the marketplace's
     * currency, `sellers_matched` counts the sellers among the results, and matching is on name, brand,
     * category, SKU and tags (`semantic_search: not_requested`).
     * @returns any Matching products
     * @throws ApiError
     */
    public search({
        requestBody,
        fields,
        xAuthToken,
        xExternalAuth,
        xIdpToken,
    }: {
        requestBody: {
            /**
             * Free text. Matched by meaning where the store has semantic search, and against name, brand, category, SKU and tags.
             */
            query?: string;
            price_min?: number;
            price_max?: number;
            /**
             * A category or subcategory name (case-insensitive).
             */
            category?: string;
            /**
             * Attribute name to wanted value, e.g. `{"color": "black"}`.
             */
            attributes?: Record<string, string>;
            in_stock_only?: boolean;
            limit?: number;
            /**
             * Skip this many results of the ordered set. Send `offset` or `cursor`, not both.
             */
            offset?: number;
            /**
             * The `next_cursor` of the previous page, sent with the same constraints. Send `offset` or `cursor`, not both.
             */
            cursor?: string;
        },
        /**
         * Comma-separated top-level keys of `data` to return, e.g. `fields=grand_total,lines`.
         */
        fields?: string,
        /**
         * The signed-in shopper, for a personalised ranking when they have granted personalisation. Customer session token from `POST /v1/auth/login` or `POST /v1/auth/verify-otp`. At most one of `x-auth-token`, `x-external-auth`, or `x-idp-token`.
         */
        xAuthToken?: string,
        /**
         * A bring-your-own-auth assertion identifying the shopper, for a personalised ranking. At most one of `x-auth-token`, `x-external-auth`, or `x-idp-token`.
         */
        xExternalAuth?: string,
        /**
         * A raw token from the store's own identity provider for the shopper, for a personalised ranking. At most one of `x-auth-token`, `x-external-auth`, or `x-idp-token`.
         */
        xIdpToken?: string,
    }): CancelablePromise<{
        data: {
            results?: Array<{
                product_id?: string;
                /**
                 * Marketplace key only — the seller of this product.
                 */
                merchant_store_id?: string;
                /**
                 * Marketplace key only — the seller's name.
                 */
                merchant_name?: string | null;
                variant_id?: string | null;
                name?: string;
                brand?: string | null;
                category?: string | null;
                subcategory?: string | null;
                price?: number | null;
                list_price?: number | null;
                currency?: string | null;
                in_stock?: boolean;
                stock?: number | null;
                has_variants?: boolean;
                thumbnail_url?: string | null;
                attributes?: Record<string, string>;
                /**
                 * Why the product is in the results, worded for a shopper. `constraint` is `query`, `price`, `category`, `attribute:<name>`, `in_stock_only`, `featured` or `collection`.
                 */
                match_reasons?: Array<{
                    constraint?: string;
                    detail?: string;
                }>;
                /**
                 * Short display labels, in display order (see the table above). Empty on a marketplace operator key.
                 */
                badges?: Array<{
                    code: 'featured' | 'collection' | 'on_sale' | 'offer' | 'bestseller' | 'in_your_size' | 'in_stock_low';
                    label: string;
                }>;
            }>;
            /**
             * Results in the whole ordered set, across every page.
             */
            total_matched?: number;
            /**
             * Where this page starts in the ordered set.
             */
            offset?: number;
            limit?: number;
            has_more?: boolean;
            /**
             * The `offset` of the next page; null on the last page.
             */
            next_offset?: number | null;
            /**
             * Continues this search from the next result; null on the last page.
             */
            next_cursor?: string | null;
            /**
             * Where the merchant sends this query, as a suggestion to offer beside the results; null when there is none.
             */
            redirect?: (SearchRedirect | null);
            /**
             * A one- or two-sentence lead-in to show above the results, built from facts this search computed over the whole result set, not the current page, so every page of one search reads the same (matches, the collection the words named, how many results are on sale and in stock, their price range, the filters applied). Amounts print in the store's currency, such as `$12.00`. Always present, for example `Here are 25 picks for summer, led by the Summer Essentials collection; 4 are on sale and everything is in stock; prices run from $12.00 to $80.00.`
             */
            summary?: string;
            /**
             * Marketplace key only — how many sellers the results come from.
             */
            sellers_matched?: number;
            /**
             * Products considered.
             */
            scanned?: number;
            /**
             * True when the catalogue is larger than one search considers (1,000 products).
             */
            catalog_truncated?: boolean;
            /**
             * Whether the store's semantic search ranked the results.
             */
            semantic_search?: 'used' | 'unavailable' | 'not_requested';
            /**
             * `store_search`: ordered by the store's own search for `query`. `catalogue`: no query, or the store's search could not be read, so the order is popularity, offers, then name.
             */
            ranking?: 'store_search' | 'catalogue';
            /**
             * The store's search ranked toward the identified shopper's taste.
             */
            personalised?: boolean;
            /**
             * The store's collections the query names, whose products are in the results.
             */
            collections?: Array<{
                collection_id?: string;
                name?: string;
                slug?: string | null;
            }>;
            constraints?: {
                /**
                 * Free text. Matched by meaning where the store has semantic search, and against name, brand, category, SKU and tags.
                 */
                query?: string;
                price_min?: number;
                price_max?: number;
                /**
                 * A category or subcategory name (case-insensitive).
                 */
                category?: string;
                /**
                 * Attribute name to wanted value, e.g. `{"color": "black"}`.
                 */
                attributes?: Record<string, string>;
                in_stock_only?: boolean;
            };
        };
        /**
         * Where each figure in `data` was read from.
         */
        evidence: Array<{
            source?: string;
            operation?: string;
            id?: string;
            field?: string;
            note?: string;
        }>;
        computed_at: string;
        /**
         * ISO 4217 code every amount in `data` is expressed in.
         */
        currency?: string | null;
        environment: 'production' | 'sandbox';
    }> {
        return this.httpRequest.request({
            method: 'POST',
            url: '/v1/agent/search',
            headers: {
                'x-auth-token': xAuthToken,
                'x-external-auth': xExternalAuth,
                'x-idp-token': xIdpToken,
            },
            query: {
                'fields': fields,
            },
            body: requestBody,
            mediaType: 'application/json',
            errors: {
                400: `The request is invalid`,
                401: `Authentication failed - invalid or missing API key`,
                402: `The store's subscription is not active, or the store is deactivated. Every API-keyed request for that store answers \`402\` with \`subscription_expired\` until the subscription is renewed.`,
                403: `Insufficient permissions for this key. A GC Connect key that was not granted the operation's scope (for example \`agent:read\` or \`orders:write\`) receives \`insufficient_scope\`, and the message names the scope. A request that needs a secret key (a publishable key on a write, whatever scopes it holds), or a marketplace operator key calling a single-store operation, receives \`forbidden\`. A store whose plan does not include the feature the route belongs to receives \`feature_not_available\`, whatever the key. A publishable key limited to the products that carry any of its tags receives \`out_of_scope\` for a product, variant, promotion, review or quote line outside its slice, and \`endpoint_not_allowed\` on a route that has no slice behaviour. A request that identifies a customer (\`x-auth-token\`, \`x-external-auth\` or \`x-idp-token\`) whose account has been closed receives \`account_closed\`.`,
                429: `Too many requests. Besides the two codes every endpoint can answer (\`rate_limited\`, \`quota_exceeded\`), the shopping assistant endpoints answer \`agent_rate_limited\` when one shopper (their sign-in or guest session, with their network address, at this store) or one network address at this store passes the store's fair-use budget. There are two budgets: the tools (search, compare, product context, fit, alternatives, cart insights, quotes and drafts) and the AI helpers (\`interpret\`, \`cart-drafts/from-intent\`), which have a tighter one. Other shoppers at the store are unaffected. \`details\` names the budget, the window and when it resets; wait \`Retry-After\` seconds and retry. Not counted against the monthly quota.
                A guest (a session with no shopper credential) and a signed-in customer have separate budgets. When a guest reaches a guest budget that is lower than the signed-in budget, the code is \`guest_limit_reached\` instead: \`details.scope\` is \`guest\`, \`details.signed_in_limit\` is the signed-in shopper's budget for the same bucket and window, and \`details.sign_in_raises_limit\` is \`true\`. A storefront shows its sign-in prompt for this code and retries after sign-in, or after \`Retry-After\` seconds. A signed-in customer at their budget, and a guest stopped by a per-address or per-store ceiling, or whose budget is not lower than the signed-in one, still get \`agent_rate_limited\`. Both codes carry the same headers.`,
                500: `Internal server error. A 5xx response never carries \`details\`.`,
                502: `The store's catalogue could not be read.`,
            },
        });
    }
    /**
     * Read a shopper's message
     * A shopper's message in, what kind of message it is (`intent`) out, and for a product request the exact constraint
     * object `POST /v1/agent/search` accepts, plus `unresolved` — the parts of the request it could not map to a
     * constraint.
     *
     * **It works without the hosted helpers.** A greeting, a thank-you, a goodbye, a question about an order and a plain
     * question about the store (delivery with an optional place, returns, opening hours, payment, contact) are read by
     * fixed rules and cost nothing, whether or not the store has hosted helpers on; a message that asks several of those
     * is answered for each. Every other message is read by the hosted helper when the store has it on, and by the same
     * rules over the store's own vocabulary when it does not: a price limit ("under 50", "between 20 and 40"), `in stock`,
     * a colour that is one of the store's own colour values, and a category named as the store names it become
     * constraints; any other words stay in `query`; a word the rules cannot turn into a filter is listed in `unresolved`.
     * `classified_by` says which read the message. The call never answers `403 helpers_unavailable`.
     *
     * | `intent` | The message | `constraints` | `reply` |
     * |---|---|---|---|
     * | `shop` | Asks for products, or changes an earlier product request | The search to run | Absent |
     * | `question` | Asks about the store: delivery, returns, opening hours, contact, payment | Empty | The store's published answer, or, when the store has published none and the question is not one the assistant can answer, an invitation to pass it to the store team (`can_escalate`) |
     * | `small_talk` | A greeting, a thank-you or a goodbye | Empty | A short answer |
     * | `order_help` | Asks about an existing order | Empty | How to check an order, with the store's contact |
     * | `unclear` | Cannot be read as any of these | Empty | A request for more detail |
     * | `product` | Names one of the store's products ("Tell me about the 2-Person Trail Tent") | Empty | The product's live price, stock and rating; `products[]` carries its id |
     * | `compare` | Names two or more of the store's products | Empty | Each product's live price and stock; `products[]` carries the ids to send to `compare` |
     * | `alternatives` | Asks for items like one named product ("something like the trail tent but cheaper") | `price_max` below the product's price when the shopper asked for cheaper and gave no figure; `category` of the product | A sentence naming the product; `products[0]` is the product and `alternatives_mode` is `similar` or `cheaper` |
     *
     * A product is recognised by its name in the store's catalogue, whole or as an unambiguous part ("trail tent"); a
     * reference that fits more than one product is not resolved. These three intents are read without a model and debit
     * nothing.
     *
     * Only a `shop` message carries a search, so a greeting is never searched for. A `reply` is composed from what the
     * store has published: its shipping zones and distance tiers, its returns setting and window, its payment methods,
     * its profile (contact, support hours) and the opening of its published shipping or returns policy. A fact the store
     * has not published is never stated; the reply says the store has not published it and gives the contact the store
     * did publish. A greeting, a thank-you or a goodbye on its own is recognised without a model and debits nothing
     * (`usage.credits_debited: 0`).
     *
     * **Passing a question to the store team.** When a `question` is one the assistant cannot answer from the store's
     * published information, the response carries `can_escalate: true` and `escalation_prompt`
     * (`Want me to pass this question to the store team?`), and `reply` ends with that sentence. Nothing is sent: the
     * shopper's yes is `POST /v1/agent/escalate`. A greeting, an `unclear` message, an order question and any message
     * answered from the store's facts or products never carries it.
     *
     * `suggestions` holds two or three follow-up prompts drawn from the store's live collections and the categories its
     * online products are in. Each `text` can be sent back to `interpret` as it is.
     *
     * A message read by the hosted helper debits the store's AI credits at the true cost of the call; `usage` reports what
     * was debited (`credits_debited: 0` for a message read by rules). A failed helper call keeps no credits and the
     * message is read by the rules instead. The call is limited per shopper at the store as described under the agent
     * fair-use budgets, in addition to the standard limits.
     *
     * **A publishable key spends the store's credits too, when the helper reads the message.** A publishable key is
     * public, so anyone holding it can make these calls, and each one the helper reads debits the merchant's balance (and
     * can trigger the merchant's automatic top-up). The merchant sets a daily limit on that spend, counted over the last
     * 24 hours; once it is reached, or when the helpers are off, paused or out of credits, the message is read by the
     * rules and nothing is debited.
     *
     * **With a marketplace operator key** a message read by the helper is paid from the marketplace operator's own AI
     * credits, never a seller's; when the operator has not switched hosted helpers on or its credits are exhausted, the
     * rules read the message.
     *
     * **A follow-up in a saved conversation.** With `conversation_id`, the request is read in the context of that
     * storefront conversation (`/v1/agent/me/conversations`): its last six turns, the prices of the results the storefront
     * last showed, and the constraints the previous `interpret` on it returned. "cheaper ones" or "in blue" then refine
     * the earlier request. The call names the conversation's owner the way the conversation endpoints do (a shopper
     * credential, or `x-session-id` for a guest), and is refused with the same codes when the store's assistant settings
     * do not allow it (`403 shopping_assistant_disabled`, `history_disabled`, `guests_not_allowed`) or when the
     * conversation is not the caller's (`404 not_found`). The constraints returned are kept on the conversation for the
     * next follow-up; no turn is added. Only a `shop` message updates them, so "cheaper ones" after "thanks" still refines
     * the last product request. A follow-up keeps the earlier request and applies the change: a new value replaces the old
     * one, a new attribute is added, "cheaper" sets `price_max` just below the lowest price last shown, and "more expensive"
     * sets `price_min` just above the highest.
     * @returns any The constraints
     * @throws ApiError
     */
    public interpret({
        requestBody,
        xAuthToken,
        xExternalAuth,
        xIdpToken,
        xSessionId,
    }: {
        requestBody: {
            query: string;
            /**
             * A saved storefront conversation whose context the request is read in. Needs the conversation's owner (a shopper credential or `x-session-id`).
             */
            conversation_id?: string;
        },
        /**
         * With `conversation_id`, the signed-in shopper who owns it. Customer session token from `POST /v1/auth/login` or `POST /v1/auth/verify-otp`. At most one of `x-auth-token`, `x-external-auth`, or `x-idp-token`.
         */
        xAuthToken?: string,
        /**
         * With `conversation_id`, a bring-your-own-auth assertion identifying the shopper who owns it. At most one of `x-auth-token`, `x-external-auth`, or `x-idp-token`.
         */
        xExternalAuth?: string,
        /**
         * With `conversation_id`, a raw token from the store's own identity provider for the shopper who owns it. At most one of `x-auth-token`, `x-external-auth`, or `x-idp-token`.
         */
        xIdpToken?: string,
        /**
         * With `conversation_id` and no shopper credential, the guest session that owns it.
         */
        xSessionId?: string,
    }): CancelablePromise<{
        data: {
            /**
             * What kind of message it is (see the table above).
             */
            intent?: 'shop' | 'question' | 'small_talk' | 'order_help' | 'unclear' | 'product' | 'compare' | 'alternatives';
            /**
             * Present when `intent` is not `shop`. Composed only from what the store has published.
             */
            reply?: string;
            /**
             * Present and `true` when the assistant cannot answer a store question and the shopper may choose to pass it to the store team with `POST /v1/agent/escalate`. Absent otherwise.
             */
            can_escalate?: boolean;
            /**
             * With `can_escalate`, the sentence that offers the hand-off. It is also the last sentence of `reply`, so a client that shows `reply` and a button needs no second line.
             */
            escalation_prompt?: string;
            /**
             * The store's products the message names, for the `product`, `compare` and `alternatives` intents.
             */
            products?: Array<{
                product_id: string;
                name: string;
                price?: number;
                currency?: string;
                in_stock?: boolean;
                total_stock?: number;
                rating?: {
                    average?: number;
                    count?: number;
                };
            }>;
            /**
             * With the `alternatives` intent.
             */
            alternatives_mode?: 'similar' | 'cheaper';
            /**
             * Two or three follow-up prompts from the store's live collections and categories; empty when the store has neither.
             */
            suggestions?: Array<{
                /**
                 * A prompt the shopper can send back to `interpret`, e.g. `Show me Summer Essentials`.
                 */
                text: string;
                kind: 'collection' | 'category';
                /**
                 * With `kind` `collection`.
                 */
                collection_id?: string;
                /**
                 * With `kind` `category`.
                 */
                category?: string;
            }>;
            /**
             * The search for a `shop` message; empty otherwise.
             */
            constraints?: {
                /**
                 * Free text. Matched by meaning where the store has semantic search, and against name, brand, category, SKU and tags.
                 */
                query?: string;
                price_min?: number;
                price_max?: number;
                /**
                 * A category or subcategory name (case-insensitive).
                 */
                category?: string;
                /**
                 * Attribute name to wanted value, e.g. `{"color": "black"}`.
                 */
                attributes?: Record<string, string>;
                in_stock_only?: boolean;
            };
            unresolved?: Array<string>;
            /**
             * `rules`: read by fixed rules over the store's own vocabulary, at no cost. `helper`: read by the hosted helper.
             */
            classified_by?: 'rules' | 'helper';
            /**
             * The conversation the request was read in, when `conversation_id` was sent.
             */
            conversation_id?: string;
            /**
             * Present when this call named the conversation, which had no title, with a short noun phrase from the first shopping request, such as `Summer Essentials`, `Blue lamps` or `Summer picks`. A title already set is never changed.
             */
            conversation_title?: string;
        };
        /**
         * Where each figure in `data` was read from.
         */
        evidence: Array<{
            source?: string;
            operation?: string;
            id?: string;
            field?: string;
            note?: string;
        }>;
        computed_at: string;
        /**
         * ISO 4217 code every amount in `data` is expressed in.
         */
        currency?: string | null;
        environment: 'production' | 'sandbox';
        /**
         * What the call cost. Present on the hosted-helper tools only.
         */
        usage?: {
            /**
             * AI credits debited, in US dollars.
             */
            credits_debited?: number;
            model_class?: 'fast';
        };
    }> {
        return this.httpRequest.request({
            method: 'POST',
            url: '/v1/agent/interpret',
            headers: {
                'x-auth-token': xAuthToken,
                'x-external-auth': xExternalAuth,
                'x-idp-token': xIdpToken,
                'x-session-id': xSessionId,
            },
            body: requestBody,
            mediaType: 'application/json',
            errors: {
                400: `The request is invalid`,
                401: `Authentication failed - invalid or missing API key`,
                402: `Not returned by this endpoint. A store without AI credits has its messages read by the rules at no cost.`,
                403: `With \`conversation_id\`, \`shopping_assistant_disabled\`, \`history_disabled\` or \`guests_not_allowed\` when the store's assistant settings do not allow the conversation to be read. Hosted helpers being off is never a refusal here. A shopper whose account has been closed receives \`account_closed\`.`,
                404: `Resource not found`,
                429: `Too many requests. Besides the two codes every endpoint can answer (\`rate_limited\`, \`quota_exceeded\`), the shopping assistant endpoints answer \`agent_rate_limited\` when one shopper (their sign-in or guest session, with their network address, at this store) or one network address at this store passes the store's fair-use budget. There are two budgets: the tools (search, compare, product context, fit, alternatives, cart insights, quotes and drafts) and the AI helpers (\`interpret\`, \`cart-drafts/from-intent\`), which have a tighter one. Other shoppers at the store are unaffected. \`details\` names the budget, the window and when it resets; wait \`Retry-After\` seconds and retry. Not counted against the monthly quota.
                A guest (a session with no shopper credential) and a signed-in customer have separate budgets. When a guest reaches a guest budget that is lower than the signed-in budget, the code is \`guest_limit_reached\` instead: \`details.scope\` is \`guest\`, \`details.signed_in_limit\` is the signed-in shopper's budget for the same bucket and window, and \`details.sign_in_raises_limit\` is \`true\`. A storefront shows its sign-in prompt for this code and retries after sign-in, or after \`Retry-After\` seconds. A signed-in customer at their budget, and a guest stopped by a per-address or per-store ceiling, or whose budget is not lower than the signed-in one, still get \`agent_rate_limited\`. Both codes carry the same headers.`,
                500: `Internal server error. A 5xx response never carries \`details\`.`,
                502: `The hosted helper did not complete`,
            },
        });
    }
    /**
     * Get a product dossier
     * Everything an agent needs to reason about one product: each variant with its live stock and the price
     * a shopper is charged, the promotion that applies to one unit, published specifications (per variant and
     * merged), the review summary, where the store ships and at what base fees, and the store's return
     * window.
     *
     * A specification the merchant has not published is absent, never inferred. The exact shipping fee for an
     * address comes from `POST /v1/agent/quote`.
     *
     * Cached at the edge for up to five minutes and purged when the catalogue changes.
     * @returns any The product dossier
     * @throws ApiError
     */
    public getProductContext({
        id,
        fields,
    }: {
        /**
         * The product.
         */
        id: string,
        /**
         * Comma-separated top-level keys of `data` to return, e.g. `fields=grand_total,lines`.
         */
        fields?: string,
    }): CancelablePromise<{
        data: {
            product?: Record<string, any>;
            variants?: Array<Record<string, any>>;
            price_range?: any | null;
            total_stock?: number | null;
            promotion?: any | null;
            specifications?: Record<string, any>;
            reviews?: any | null;
            shipping?: any | null;
            returns?: {
                accepted?: boolean;
                window_days?: number | null;
            };
        };
        /**
         * Where each figure in `data` was read from.
         */
        evidence: Array<{
            source?: string;
            operation?: string;
            id?: string;
            field?: string;
            note?: string;
        }>;
        computed_at: string;
        /**
         * ISO 4217 code every amount in `data` is expressed in.
         */
        currency?: string | null;
        environment: 'production' | 'sandbox';
    }> {
        return this.httpRequest.request({
            method: 'GET',
            url: '/v1/agent/products/{id}/context',
            path: {
                'id': id,
            },
            query: {
                'fields': fields,
            },
            errors: {
                400: `The request is invalid`,
                401: `Authentication failed - invalid or missing API key`,
                402: `The store's subscription is not active, or the store is deactivated. Every API-keyed request for that store answers \`402\` with \`subscription_expired\` until the subscription is renewed.`,
                403: `Insufficient permissions for this key. A GC Connect key that was not granted the operation's scope (for example \`agent:read\` or \`orders:write\`) receives \`insufficient_scope\`, and the message names the scope. A request that needs a secret key (a publishable key on a write, whatever scopes it holds), or a marketplace operator key calling a single-store operation, receives \`forbidden\`. A store whose plan does not include the feature the route belongs to receives \`feature_not_available\`, whatever the key. A publishable key limited to the products that carry any of its tags receives \`out_of_scope\` for a product, variant, promotion, review or quote line outside its slice, and \`endpoint_not_allowed\` on a route that has no slice behaviour.`,
                404: `Not found`,
                429: `Too many requests. Besides the two codes every endpoint can answer (\`rate_limited\`, \`quota_exceeded\`), the shopping assistant endpoints answer \`agent_rate_limited\` when one shopper (their sign-in or guest session, with their network address, at this store) or one network address at this store passes the store's fair-use budget. There are two budgets: the tools (search, compare, product context, fit, alternatives, cart insights, quotes and drafts) and the AI helpers (\`interpret\`, \`cart-drafts/from-intent\`), which have a tighter one. Other shoppers at the store are unaffected. \`details\` names the budget, the window and when it resets; wait \`Retry-After\` seconds and retry. Not counted against the monthly quota.
                A guest (a session with no shopper credential) and a signed-in customer have separate budgets. When a guest reaches a guest budget that is lower than the signed-in budget, the code is \`guest_limit_reached\` instead: \`details.scope\` is \`guest\`, \`details.signed_in_limit\` is the signed-in shopper's budget for the same bucket and window, and \`details.sign_in_raises_limit\` is \`true\`. A storefront shows its sign-in prompt for this code and retries after sign-in, or after \`Retry-After\` seconds. A signed-in customer at their budget, and a guest stopped by a per-address or per-store ceiling, or whose budget is not lower than the signed-in one, still get \`agent_rate_limited\`. Both codes carry the same headers.`,
                500: `Internal server error. A 5xx response never carries \`details\`.`,
                502: `The product could not be read.`,
            },
        });
    }
    /**
     * Compare products
     * Two to five products side by side: price and price range, stock, rating, and the store's return
     * window, with `spec_rows` aligning every published specification across them. A specification a product
     * does not publish is `null` in its column.
     *
     * With a marketplace operator key the products may come from different sellers of that marketplace; each
     * carries `merchant_store_id` and `merchant_name`, prices are in the marketplace's currency, the return
     * window is the seller's own, and `rating` is null. A product not sold on that marketplace answers `404`.
     * @returns any The comparison
     * @throws ApiError
     */
    public compare({
        requestBody,
        fields,
    }: {
        requestBody: {
            product_ids: Array<string>;
        },
        /**
         * Comma-separated top-level keys of `data` to return, e.g. `fields=grand_total,lines`.
         */
        fields?: string,
    }): CancelablePromise<{
        data: {
            products?: Array<Record<string, any>>;
            spec_rows?: Array<{
                key?: string;
                values?: Record<string, any>;
            }>;
        };
        /**
         * Where each figure in `data` was read from.
         */
        evidence: Array<{
            source?: string;
            operation?: string;
            id?: string;
            field?: string;
            note?: string;
        }>;
        computed_at: string;
        /**
         * ISO 4217 code every amount in `data` is expressed in.
         */
        currency?: string | null;
        environment: 'production' | 'sandbox';
    }> {
        return this.httpRequest.request({
            method: 'POST',
            url: '/v1/agent/compare',
            query: {
                'fields': fields,
            },
            body: requestBody,
            mediaType: 'application/json',
            errors: {
                400: `The request is invalid`,
                401: `Authentication failed - invalid or missing API key`,
                402: `The store's subscription is not active, or the store is deactivated. Every API-keyed request for that store answers \`402\` with \`subscription_expired\` until the subscription is renewed.`,
                403: `Insufficient permissions for this key. A GC Connect key that was not granted the operation's scope (for example \`agent:read\` or \`orders:write\`) receives \`insufficient_scope\`, and the message names the scope. A request that needs a secret key (a publishable key on a write, whatever scopes it holds), or a marketplace operator key calling a single-store operation, receives \`forbidden\`. A store whose plan does not include the feature the route belongs to receives \`feature_not_available\`, whatever the key. A publishable key limited to the products that carry any of its tags receives \`out_of_scope\` for a product, variant, promotion, review or quote line outside its slice, and \`endpoint_not_allowed\` on a route that has no slice behaviour.`,
                404: `Not found`,
                429: `Too many requests. Besides the two codes every endpoint can answer (\`rate_limited\`, \`quota_exceeded\`), the shopping assistant endpoints answer \`agent_rate_limited\` when one shopper (their sign-in or guest session, with their network address, at this store) or one network address at this store passes the store's fair-use budget. There are two budgets: the tools (search, compare, product context, fit, alternatives, cart insights, quotes and drafts) and the AI helpers (\`interpret\`, \`cart-drafts/from-intent\`), which have a tighter one. Other shoppers at the store are unaffected. \`details\` names the budget, the window and when it resets; wait \`Retry-After\` seconds and retry. Not counted against the monthly quota.
                A guest (a session with no shopper credential) and a signed-in customer have separate budgets. When a guest reaches a guest budget that is lower than the signed-in budget, the code is \`guest_limit_reached\` instead: \`details.scope\` is \`guest\`, \`details.signed_in_limit\` is the signed-in shopper's budget for the same bucket and window, and \`details.sign_in_raises_limit\` is \`true\`. A storefront shows its sign-in prompt for this code and retries after sign-in, or after \`Retry-After\` seconds. A signed-in customer at their budget, and a guest stopped by a per-address or per-store ceiling, or whose budget is not lower than the signed-in one, still get \`agent_rate_limited\`. Both codes carry the same headers.`,
                500: `Internal server error. A 5xx response never carries \`details\`.`,
            },
        });
    }
    /**
     * Check a product against constraints
     * Which constraints a product meets, which it misses, and which cannot be judged because the merchant
     * has not published the attribute (`unknown`). A price constraint is met when any variant's price fits
     * it, and stock when any variant is in stock. When something is missed or unknown, `alternatives` lists
     * in-stock products that meet more of the constraints.
     * @returns any The verdict
     * @throws ApiError
     */
    public checkFit({
        requestBody,
        fields,
    }: {
        requestBody: {
            product_id: string;
            constraints: {
                /**
                 * Free text. Matched by meaning where the store has semantic search, and against name, brand, category, SKU and tags.
                 */
                query?: string;
                price_min?: number;
                price_max?: number;
                /**
                 * A category or subcategory name (case-insensitive).
                 */
                category?: string;
                /**
                 * Attribute name to wanted value, e.g. `{"color": "black"}`.
                 */
                attributes?: Record<string, string>;
                in_stock_only?: boolean;
            };
        },
        /**
         * Comma-separated top-level keys of `data` to return, e.g. `fields=grand_total,lines`.
         */
        fields?: string,
    }): CancelablePromise<{
        data: {
            product_id?: string;
            met?: Array<{
                constraint?: string;
                detail?: string;
            }>;
            missed?: Array<{
                constraint?: string;
                detail?: string;
            }>;
            unknown?: Array<{
                constraint?: string;
                detail?: string;
            }>;
            /**
             * In-stock products that meet more of the constraints.
             */
            alternatives?: Array<{
                product_id?: string;
                name?: string;
                price?: number;
                in_stock?: boolean;
                met?: Array<{
                    constraint?: string;
                    detail?: string;
                }>;
            }>;
        };
        /**
         * Where each figure in `data` was read from.
         */
        evidence: Array<{
            source?: string;
            operation?: string;
            id?: string;
            field?: string;
            note?: string;
        }>;
        computed_at: string;
        /**
         * ISO 4217 code every amount in `data` is expressed in.
         */
        currency?: string | null;
        environment: 'production' | 'sandbox';
    }> {
        return this.httpRequest.request({
            method: 'POST',
            url: '/v1/agent/fit',
            query: {
                'fields': fields,
            },
            body: requestBody,
            mediaType: 'application/json',
            errors: {
                400: `The request is invalid`,
                401: `Authentication failed - invalid or missing API key`,
                402: `The store's subscription is not active, or the store is deactivated. Every API-keyed request for that store answers \`402\` with \`subscription_expired\` until the subscription is renewed.`,
                403: `Insufficient permissions for this key. A GC Connect key that was not granted the operation's scope (for example \`agent:read\` or \`orders:write\`) receives \`insufficient_scope\`, and the message names the scope. A request that needs a secret key (a publishable key on a write, whatever scopes it holds), or a marketplace operator key calling a single-store operation, receives \`forbidden\`. A store whose plan does not include the feature the route belongs to receives \`feature_not_available\`, whatever the key. A publishable key limited to the products that carry any of its tags receives \`out_of_scope\` for a product, variant, promotion, review or quote line outside its slice, and \`endpoint_not_allowed\` on a route that has no slice behaviour.`,
                404: `Not found`,
                429: `Too many requests. Besides the two codes every endpoint can answer (\`rate_limited\`, \`quota_exceeded\`), the shopping assistant endpoints answer \`agent_rate_limited\` when one shopper (their sign-in or guest session, with their network address, at this store) or one network address at this store passes the store's fair-use budget. There are two budgets: the tools (search, compare, product context, fit, alternatives, cart insights, quotes and drafts) and the AI helpers (\`interpret\`, \`cart-drafts/from-intent\`), which have a tighter one. Other shoppers at the store are unaffected. \`details\` names the budget, the window and when it resets; wait \`Retry-After\` seconds and retry. Not counted against the monthly quota.
                A guest (a session with no shopper credential) and a signed-in customer have separate budgets. When a guest reaches a guest budget that is lower than the signed-in budget, the code is \`guest_limit_reached\` instead: \`details.scope\` is \`guest\`, \`details.signed_in_limit\` is the signed-in shopper's budget for the same bucket and window, and \`details.sign_in_raises_limit\` is \`true\`. A storefront shows its sign-in prompt for this code and retries after sign-in, or after \`Retry-After\` seconds. A signed-in customer at their budget, and a guest stopped by a per-address or per-store ceiling, or whose budget is not lower than the signed-in one, still get \`agent_rate_limited\`. Both codes carry the same headers.`,
                500: `Internal server error. A 5xx response never carries \`details\`.`,
            },
        });
    }
    /**
     * Find alternatives to a product
     * Alternatives to a product, by `mode`: `similar`, `cheaper` (priced below the product's lowest variant),
     * `in_stock`, or `same_spec` (matching every specification both products publish, ignoring identity
     * fields such as model). Candidates come from the store's recommendations where available
     * (`basis: recommendations`), otherwise from the same subcategory or category (`basis: same_category`).
     * Every `price`, and the comparison behind `cheaper`, is the shopper price with the store's active dynamic pricing
     * applied, as on `POST /v1/agent/search`.
     *
     * With a marketplace operator key the alternatives come from any seller of that marketplace — the same
     * subcategory first, then the same category — and each names its seller (`merchant_store_id`,
     * `merchant_name`). A product not sold on that marketplace answers `404`.
     * @returns any The alternatives
     * @throws ApiError
     */
    public getAlternatives({
        requestBody,
        fields,
    }: {
        requestBody: {
            product_id: string;
            mode: 'cheaper' | 'similar' | 'in_stock' | 'same_spec';
            limit?: number;
        },
        /**
         * Comma-separated top-level keys of `data` to return, e.g. `fields=grand_total,lines`.
         */
        fields?: string,
    }): CancelablePromise<{
        data: {
            base?: Record<string, any>;
            mode?: string;
            basis?: 'recommendations' | 'same_category';
            alternatives?: Array<{
                /**
                 * Marketplace key only — the seller.
                 */
                merchant_store_id?: string | null;
                /**
                 * Marketplace key only — the seller's name.
                 */
                merchant_name?: string | null;
                product_id?: string;
                variant_id?: string | null;
                name?: string;
                brand?: string | null;
                price?: number | null;
                currency?: string | null;
                in_stock?: boolean;
                stock?: number | null;
                thumbnail_url?: string | null;
                attributes?: Record<string, string>;
                match_reasons?: Array<{
                    constraint?: string;
                    detail?: string;
                }>;
            }>;
        };
        /**
         * Where each figure in `data` was read from.
         */
        evidence: Array<{
            source?: string;
            operation?: string;
            id?: string;
            field?: string;
            note?: string;
        }>;
        computed_at: string;
        /**
         * ISO 4217 code every amount in `data` is expressed in.
         */
        currency?: string | null;
        environment: 'production' | 'sandbox';
    }> {
        return this.httpRequest.request({
            method: 'POST',
            url: '/v1/agent/alternatives',
            query: {
                'fields': fields,
            },
            body: requestBody,
            mediaType: 'application/json',
            errors: {
                400: `The request is invalid`,
                401: `Authentication failed - invalid or missing API key`,
                402: `The store's subscription is not active, or the store is deactivated. Every API-keyed request for that store answers \`402\` with \`subscription_expired\` until the subscription is renewed.`,
                403: `Insufficient permissions for this key. A GC Connect key that was not granted the operation's scope (for example \`agent:read\` or \`orders:write\`) receives \`insufficient_scope\`, and the message names the scope. A request that needs a secret key (a publishable key on a write, whatever scopes it holds), or a marketplace operator key calling a single-store operation, receives \`forbidden\`. A store whose plan does not include the feature the route belongs to receives \`feature_not_available\`, whatever the key. A publishable key limited to the products that carry any of its tags receives \`out_of_scope\` for a product, variant, promotion, review or quote line outside its slice, and \`endpoint_not_allowed\` on a route that has no slice behaviour.`,
                404: `Not found`,
                429: `Too many requests. Besides the two codes every endpoint can answer (\`rate_limited\`, \`quota_exceeded\`), the shopping assistant endpoints answer \`agent_rate_limited\` when one shopper (their sign-in or guest session, with their network address, at this store) or one network address at this store passes the store's fair-use budget. There are two budgets: the tools (search, compare, product context, fit, alternatives, cart insights, quotes and drafts) and the AI helpers (\`interpret\`, \`cart-drafts/from-intent\`), which have a tighter one. Other shoppers at the store are unaffected. \`details\` names the budget, the window and when it resets; wait \`Retry-After\` seconds and retry. Not counted against the monthly quota.
                A guest (a session with no shopper credential) and a signed-in customer have separate budgets. When a guest reaches a guest budget that is lower than the signed-in budget, the code is \`guest_limit_reached\` instead: \`details.scope\` is \`guest\`, \`details.signed_in_limit\` is the signed-in shopper's budget for the same bucket and window, and \`details.sign_in_raises_limit\` is \`true\`. A storefront shows its sign-in prompt for this code and retries after sign-in, or after \`Retry-After\` seconds. A signed-in customer at their budget, and a guest stopped by a per-address or per-store ceiling, or whose budget is not lower than the signed-in one, still get \`agent_rate_limited\`. Both codes carry the same headers.`,
                500: `Internal server error. A 5xx response never carries \`details\`.`,
            },
        });
    }
    /**
     * Pass a question to the store team
     * Passes a question the shopping assistant could not answer to the store's team, as a message thread the merchant
     * sees in their inbox and is notified about. It is the shopper's choice and is never sent automatically:
     * `POST /v1/agent/interpret` offers it (`can_escalate: true`), and this call is made only after the shopper agrees.
     *
     * The request must carry `confirm: true`, the shopper's own words in `message`, and a way to reach them: a signed-in
     * shopper's credential (their account email is used), or a valid `email` for a guest. A credential that does not
     * verify is refused with `401`; it is never treated as a guest.
     *
     * A shopper may pass on at most **2 questions in 24 hours per email address and 2 per network address** at a store,
     * and a store accepts at most **10 a day** across all shoppers. The same
     * question sent again from the same email or address within 24 hours is accepted and not sent a second time. Past
     * a limit the answer is `429 escalation_limit_reached`; it never says which limit applied, and a repeated question
     * answers exactly as a new one does.
     * @returns any The question was passed to the store team (or the same question had already been passed on).
     * @throws ApiError
     */
    public escalateQuestion({
        requestBody,
        xAuthToken,
        xExternalAuth,
        xIdpToken,
    }: {
        requestBody: {
            /**
             * The shopper's explicit agreement to pass the question on. Any other value is refused with `400 confirmation_required`.
             */
            confirm: boolean;
            /**
             * The shopper's question, in their own words.
             */
            message: string;
            /**
             * Where the store team replies. Required unless the shopper is signed in; a signed-in shopper's account email is used instead.
             */
            email?: string;
            name?: string;
        },
        /**
         * A signed-in shopper. Customer session token from `POST /v1/auth/login` or `POST /v1/auth/verify-otp`. At most one of `x-auth-token`, `x-external-auth`, or `x-idp-token`.
         */
        xAuthToken?: string,
        /**
         * A bring-your-own-auth assertion identifying the shopper. At most one of `x-auth-token`, `x-external-auth`, or `x-idp-token`.
         */
        xExternalAuth?: string,
        /**
         * A raw token from the store's own identity provider. At most one of `x-auth-token`, `x-external-auth`, or `x-idp-token`.
         */
        xIdpToken?: string,
    }): CancelablePromise<{
        data: {
            received: boolean;
            message: string;
        };
        evidence: Array<{
            source?: string;
            field?: string;
        }>;
        computed_at: string;
        currency?: string | null;
        environment: 'production' | 'sandbox';
    }> {
        return this.httpRequest.request({
            method: 'POST',
            url: '/v1/agent/escalate',
            headers: {
                'x-auth-token': xAuthToken,
                'x-external-auth': xExternalAuth,
                'x-idp-token': xIdpToken,
            },
            body: requestBody,
            mediaType: 'application/json',
            errors: {
                400: `Invalid request - malformed data or missing required fields`,
                401: `Authentication failed - invalid or missing API key`,
                403: `Insufficient permissions for this key. A GC Connect key that was not granted the operation's scope (for example \`agent:read\` or \`orders:write\`) receives \`insufficient_scope\`, and the message names the scope. A request that needs a secret key (a publishable key on a write, whatever scopes it holds), or a marketplace operator key calling a single-store operation, receives \`forbidden\`. A store whose plan does not include the feature the route belongs to receives \`feature_not_available\`, whatever the key. A publishable key limited to the products that carry any of its tags receives \`out_of_scope\` for a product, variant, promotion, review or quote line outside its slice, and \`endpoint_not_allowed\` on a route that has no slice behaviour.`,
                429: `A limit was reached (\`escalation_limit_reached\`), or the shopper's assistant budget was (\`agent_rate_limited\`).`,
                500: `Internal server error. A 5xx response never carries \`details\`.`,
                503: `The question could not be passed on. Nothing was sent; try again shortly.`,
            },
        });
    }
    /**
     * Price a basket
     * The landed price of a basket: each line at the price a shopper is charged, the best promotion for the
     * basket, shipping and tax for the address, and the grand total. The steps run in the order an order is
     * priced — the promotion first, shipping on the discounted amount, tax last — so a quote and the order
     * placed from it agree.
     *
     * A line that cannot be bought as asked is flagged with `available: false` and an `unavailable_reason`,
     * never dropped, and is left out of the totals. Without an address, shipping and tax report
     * `address_required` and `total_is_final` is false.
     *
     * **With a marketplace operator key** the basket may span several sellers of that marketplace. The quote
     * is the marketplace checkout's own pricing: each line at the marketplace's price, each seller's
     * merchandise total and shipping in `sellers`, marketplace-wide promotions in `discount.amount`, and the
     * `grand_total` the checkout charges. Tax is not added (`tax.status: not_charged`, `amount: 0`): the
     * marketplace checkout charges no tax, so `grand_total` is exactly the amount the shopper pays and the
     * quote can be final. A line may name its seller with `merchant_store_id`; a variant not sold on that
     * marketplace is flagged
     * `not_available_on_this_marketplace`, and one sold by a different seller than named
     * `not_sold_by_that_seller`. `shipping_selections` chooses a carrier option a seller offered in an earlier
     * quote.
     * @returns any The quote
     * @throws ApiError
     */
    public quote({
        requestBody,
        fields,
    }: {
        requestBody: {
            items: Array<{
                variant_id: string;
                /**
                 * Defaults to 1. A variant's total across lines is at most 100.
                 */
                quantity?: number;
                /**
                 * Marketplace key only — the seller of this variant. Optional; when given it must match.
                 */
                merchant_store_id?: string;
            }>;
            /**
             * Where the order is going. `country` (ISO 3166-1 alpha-2) is needed for tax; `line1` with `city`, or `latitude` with `longitude`, for shipping.
             */
            shipping_address?: {
                name?: string;
                line1?: string;
                line2?: string;
                city?: string;
                state?: string;
                postal_code?: string;
                country?: string;
                latitude?: number;
                longitude?: number;
            };
            /**
             * Marketplace key only — per seller, a carrier option chosen from an earlier quote.
             */
            shipping_selections?: Array<{
                merchant_store_id: string;
                rate_id?: string;
                rate_source?: 'custom' | 'shippo' | 'carrier';
            }>;
        },
        /**
         * Comma-separated top-level keys of `data` to return, e.g. `fields=grand_total,lines`.
         */
        fields?: string,
    }): CancelablePromise<{
        data: {
            lines?: Array<{
                variant_id?: string;
                /**
                 * Marketplace key only.
                 */
                merchant_store_id?: string | null;
                /**
                 * Marketplace key only.
                 */
                merchant_name?: string | null;
                product_id?: string | null;
                name?: string | null;
                variant_name?: string | null;
                sku?: string | null;
                quantity?: number;
                unit_price?: number | null;
                list_price?: number | null;
                line_total?: number | null;
                category_name?: string | null;
                available?: boolean;
                stock?: number | null;
                unavailable_reason?: 'not_found' | 'insufficient_stock' | 'no_price' | 'not_available_on_this_marketplace' | 'not_sold_by_that_seller';
            }>;
            /**
             * Present and true on a marketplace quote.
             */
            marketplace?: boolean;
            /**
             * Marketplace key only — each seller's share of the basket.
             */
            sellers?: Array<{
                merchant_store_id?: string;
                merchant_name?: string | null;
                variant_ids?: Array<string>;
                merchandise_total?: number | null;
                /**
                 * The seller's shipping — `amount`, `pricing`, `fulfilled_by`, `is_free`, `description`, and any carrier `rates`.
                 */
                shipping?: any | null;
            }>;
            /**
             * Marketplace key only — the carrier choices this quote was priced with.
             */
            shipping_selections?: Array<Record<string, any>>;
            subtotal?: number;
            discount?: {
                amount?: number;
                promotion?: any | null;
            };
            shipping?: {
                status?: 'quoted' | 'not_configured' | 'not_deliverable' | 'address_required' | 'unavailable';
                amount?: number | null;
                description?: string | null;
                free_threshold?: number | null;
                is_free?: boolean | null;
            };
            tax?: {
                /**
                 * `not_charged` is returned with a marketplace key: the marketplace checkout adds no tax, so `amount` is 0 and `grand_total` is the amount charged.
                 */
                status?: 'quoted' | 'address_required' | 'unavailable' | 'not_charged';
                amount?: number | null;
                source?: 'automatic' | 'fallback';
                /**
                 * When true the tax is contained in the line prices and is not added to the total.
                 */
                prices_include_tax?: boolean;
            };
            /**
             * Null on a marketplace quote until shipping can be priced for an address.
             */
            grand_total?: number | null;
            /**
             * True when every line is available and both shipping and tax were priced for the address.
             */
            total_is_final?: boolean;
            unavailable_count?: number;
            currency?: string | null;
            shipping_address?: any | null;
        };
        /**
         * Where each figure in `data` was read from.
         */
        evidence: Array<{
            source?: string;
            operation?: string;
            id?: string;
            field?: string;
            note?: string;
        }>;
        computed_at: string;
        /**
         * ISO 4217 code every amount in `data` is expressed in.
         */
        currency?: string | null;
        environment: 'production' | 'sandbox';
    }> {
        return this.httpRequest.request({
            method: 'POST',
            url: '/v1/agent/quote',
            query: {
                'fields': fields,
            },
            body: requestBody,
            mediaType: 'application/json',
            errors: {
                400: `The request is invalid`,
                401: `Authentication failed - invalid or missing API key`,
                402: `The store's subscription is not active, or the store is deactivated. Every API-keyed request for that store answers \`402\` with \`subscription_expired\` until the subscription is renewed.`,
                403: `Insufficient permissions for this key. A GC Connect key that was not granted the operation's scope (for example \`agent:read\` or \`orders:write\`) receives \`insufficient_scope\`, and the message names the scope. A request that needs a secret key (a publishable key on a write, whatever scopes it holds), or a marketplace operator key calling a single-store operation, receives \`forbidden\`. A store whose plan does not include the feature the route belongs to receives \`feature_not_available\`, whatever the key. A publishable key limited to the products that carry any of its tags receives \`out_of_scope\` for a product, variant, promotion, review or quote line outside its slice, and \`endpoint_not_allowed\` on a route that has no slice behaviour.`,
                429: `Too many requests. Besides the two codes every endpoint can answer (\`rate_limited\`, \`quota_exceeded\`), the shopping assistant endpoints answer \`agent_rate_limited\` when one shopper (their sign-in or guest session, with their network address, at this store) or one network address at this store passes the store's fair-use budget. There are two budgets: the tools (search, compare, product context, fit, alternatives, cart insights, quotes and drafts) and the AI helpers (\`interpret\`, \`cart-drafts/from-intent\`), which have a tighter one. Other shoppers at the store are unaffected. \`details\` names the budget, the window and when it resets; wait \`Retry-After\` seconds and retry. Not counted against the monthly quota.
                A guest (a session with no shopper credential) and a signed-in customer have separate budgets. When a guest reaches a guest budget that is lower than the signed-in budget, the code is \`guest_limit_reached\` instead: \`details.scope\` is \`guest\`, \`details.signed_in_limit\` is the signed-in shopper's budget for the same bucket and window, and \`details.sign_in_raises_limit\` is \`true\`. A storefront shows its sign-in prompt for this code and retries after sign-in, or after \`Retry-After\` seconds. A signed-in customer at their budget, and a guest stopped by a per-address or per-store ceiling, or whose budget is not lower than the signed-in one, still get \`agent_rate_limited\`. Both codes carry the same headers.`,
                500: `Internal server error. A 5xx response never carries \`details\`.`,
            },
        });
    }
    /**
     * Create a cart draft
     * A draft cart, kept apart from the shopper's live cart, with its quote. A draft expires after 24 hours.
     * Sending a shopper credential records the draft against that shopper; without one it is anonymous.
     * `POST /v1/agent/cart-drafts/{id}/apply` moves it into the shopper's live cart.
     * @returns any The draft
     * @throws ApiError
     */
    public createCartDraft({
        requestBody,
        xAuthToken,
        xExternalAuth,
        xIdpToken,
    }: {
        requestBody: {
            items: Array<{
                variant_id: string;
                quantity: number;
            }>;
            /**
             * Where the order is going. `country` (ISO 3166-1 alpha-2) is needed for tax; `line1` with `city`, or `latitude` with `longitude`, for shipping.
             */
            shipping_address?: {
                name?: string;
                line1?: string;
                line2?: string;
                city?: string;
                state?: string;
                postal_code?: string;
                country?: string;
                latitude?: number;
                longitude?: number;
            };
        },
        /**
         * Customer session token from `POST /v1/auth/login` or `POST /v1/auth/verify-otp`. Provide exactly one of `x-auth-token`, `x-external-auth`, or `x-idp-token`.
         */
        xAuthToken?: string,
        /**
         * Bring-your-own-auth assertion identifying the customer. Provide exactly one of `x-auth-token`, `x-external-auth`, or `x-idp-token`.
         */
        xExternalAuth?: string,
        /**
         * A raw token from the store's own identity provider, verified by the store's configured Auth verifier. Provide exactly one of `x-auth-token`, `x-external-auth`, or `x-idp-token`.
         */
        xIdpToken?: string,
    }): CancelablePromise<{
        data: {
            draft?: {
                id?: string;
                items?: Array<{
                    variant_id: string;
                    quantity: number;
                }>;
                source?: 'items' | 'intent';
                expires_at?: string;
                applied_at?: string | null;
                created_at?: string;
            };
            quote?: {
                lines?: Array<{
                    variant_id?: string;
                    product_id?: string | null;
                    name?: string | null;
                    variant_name?: string | null;
                    sku?: string | null;
                    quantity?: number;
                    unit_price?: number | null;
                    list_price?: number | null;
                    line_total?: number | null;
                    category_name?: string | null;
                    available?: boolean;
                    stock?: number | null;
                    unavailable_reason?: 'not_found' | 'insufficient_stock' | 'no_price';
                }>;
                subtotal?: number;
                discount?: {
                    amount?: number;
                    promotion?: any | null;
                };
                shipping?: {
                    status?: 'quoted' | 'not_configured' | 'not_deliverable' | 'address_required' | 'unavailable';
                    amount?: number | null;
                    description?: string | null;
                    free_threshold?: number | null;
                    is_free?: boolean | null;
                };
                tax?: {
                    status?: 'quoted' | 'address_required' | 'unavailable';
                    amount?: number | null;
                    source?: 'automatic' | 'fallback';
                    /**
                     * When true the tax is contained in the line prices and is not added to the total.
                     */
                    prices_include_tax?: boolean;
                };
                grand_total?: number;
                /**
                 * True when every line is available and both shipping and tax were priced for the address.
                 */
                total_is_final?: boolean;
                unavailable_count?: number;
                currency?: string | null;
                shipping_address?: any | null;
            };
        };
        /**
         * Where each figure in `data` was read from.
         */
        evidence: Array<{
            source?: string;
            operation?: string;
            id?: string;
            field?: string;
            note?: string;
        }>;
        computed_at: string;
        /**
         * ISO 4217 code every amount in `data` is expressed in.
         */
        currency?: string | null;
        environment: 'production' | 'sandbox';
    }> {
        return this.httpRequest.request({
            method: 'POST',
            url: '/v1/agent/cart-drafts',
            headers: {
                'x-auth-token': xAuthToken,
                'x-external-auth': xExternalAuth,
                'x-idp-token': xIdpToken,
            },
            body: requestBody,
            mediaType: 'application/json',
            errors: {
                400: `The request is invalid`,
                401: `Authentication failed - invalid or missing API key`,
                402: `The store's subscription is not active, or the store is deactivated. Every API-keyed request for that store answers \`402\` with \`subscription_expired\` until the subscription is renewed.`,
                403: `Insufficient permissions for this key. A GC Connect key that was not granted the operation's scope (for example \`agent:read\` or \`orders:write\`) receives \`insufficient_scope\`, and the message names the scope. A request that needs a secret key (a publishable key on a write, whatever scopes it holds), or a marketplace operator key calling a single-store operation, receives \`forbidden\`. A store whose plan does not include the feature the route belongs to receives \`feature_not_available\`, whatever the key. A publishable key limited to the products that carry any of its tags receives \`out_of_scope\` for a product, variant, promotion, review or quote line outside its slice, and \`endpoint_not_allowed\` on a route that has no slice behaviour. A request that identifies a customer (\`x-auth-token\`, \`x-external-auth\` or \`x-idp-token\`) whose account has been closed receives \`account_closed\`.`,
                429: `Too many requests. Besides the two codes every endpoint can answer (\`rate_limited\`, \`quota_exceeded\`), the shopping assistant endpoints answer \`agent_rate_limited\` when one shopper (their sign-in or guest session, with their network address, at this store) or one network address at this store passes the store's fair-use budget. There are two budgets: the tools (search, compare, product context, fit, alternatives, cart insights, quotes and drafts) and the AI helpers (\`interpret\`, \`cart-drafts/from-intent\`), which have a tighter one. Other shoppers at the store are unaffected. \`details\` names the budget, the window and when it resets; wait \`Retry-After\` seconds and retry. Not counted against the monthly quota.
                A guest (a session with no shopper credential) and a signed-in customer have separate budgets. When a guest reaches a guest budget that is lower than the signed-in budget, the code is \`guest_limit_reached\` instead: \`details.scope\` is \`guest\`, \`details.signed_in_limit\` is the signed-in shopper's budget for the same bucket and window, and \`details.sign_in_raises_limit\` is \`true\`. A storefront shows its sign-in prompt for this code and retries after sign-in, or after \`Retry-After\` seconds. A signed-in customer at their budget, and a guest stopped by a per-address or per-store ceiling, or whose budget is not lower than the signed-in one, still get \`agent_rate_limited\`. Both codes carry the same headers.`,
                500: `Internal server error. A 5xx response never carries \`details\`.`,
            },
        });
    }
    /**
     * Draft a cart from an intent
     * A hosted helper: an intent such as "a birthday gift for a runner, under 80" and an optional `budget`
     * become a priced, stock-checked draft. The request is turned into constraints, the catalogue is searched
     * for in-stock products, and a model selects from those results only, by variant — it never supplies a
     * price. Every amount in the draft comes from the quote. `over_budget` reports whether the quoted total
     * exceeds the budget.
     *
     * It debits the store's AI credits for both model steps; `usage` reports the total. A publishable key is
     * subject to the merchant's daily limit on public helper spend, as described on `POST /v1/agent/interpret`.
     *
     * **With a marketplace operator key** the candidates come only from that marketplace's sellers, each
     * selection names its seller (`merchant_store_id`), and the draft is priced with the marketplace quote
     * (`quote.sellers`). Both model steps are paid from the marketplace operator's own AI credits,
     * never a seller's, and are refused on the same terms as `POST /v1/agent/interpret`. The draft is read back with
     * `GET /v1/agent/cart-drafts/{id}` using the same key and turned into an order with
     * `POST /v1/agent/checkout-intents`.
     * @returns any The draft
     * @throws ApiError
     */
    public draftCartFromIntent({
        requestBody,
    }: {
        requestBody: {
            intent: string;
            budget?: number;
            /**
             * Where the order is going. `country` (ISO 3166-1 alpha-2) is needed for tax; `line1` with `city`, or `latitude` with `longitude`, for shipping.
             */
            shipping_address?: {
                name?: string;
                line1?: string;
                line2?: string;
                city?: string;
                state?: string;
                postal_code?: string;
                country?: string;
                latitude?: number;
                longitude?: number;
            };
        },
    }): CancelablePromise<{
        data?: {
            draft?: {
                id?: string;
                items?: Array<{
                    variant_id: string;
                    quantity: number;
                    /**
                     * Marketplace key only.
                     */
                    merchant_store_id?: string;
                }>;
                source?: 'items' | 'intent';
                expires_at?: string;
                applied_at?: string | null;
                created_at?: string;
            };
            quote?: {
                lines?: Array<{
                    /**
                     * Marketplace key only.
                     */
                    merchant_store_id?: string | null;
                    /**
                     * Marketplace key only.
                     */
                    merchant_name?: string | null;
                    variant_id?: string;
                    product_id?: string | null;
                    name?: string | null;
                    variant_name?: string | null;
                    sku?: string | null;
                    quantity?: number;
                    unit_price?: number | null;
                    list_price?: number | null;
                    line_total?: number | null;
                    category_name?: string | null;
                    available?: boolean;
                    stock?: number | null;
                    unavailable_reason?: 'not_found' | 'insufficient_stock' | 'no_price' | 'not_available_on_this_marketplace' | 'not_sold_by_that_seller';
                }>;
                marketplace?: boolean;
                sellers?: Array<Record<string, any>>;
                shipping_selections?: Array<Record<string, any>>;
                subtotal?: number;
                discount?: {
                    amount?: number;
                    promotion?: any | null;
                };
                shipping?: {
                    status?: 'quoted' | 'not_configured' | 'not_deliverable' | 'address_required' | 'unavailable';
                    amount?: number | null;
                    description?: string | null;
                    free_threshold?: number | null;
                    is_free?: boolean | null;
                };
                tax?: {
                    status?: 'quoted' | 'address_required' | 'unavailable' | 'not_charged';
                    amount?: number | null;
                    source?: 'automatic' | 'fallback';
                    /**
                     * When true the tax is contained in the line prices and is not added to the total.
                     */
                    prices_include_tax?: boolean;
                };
                grand_total?: number | null;
                /**
                 * True when every line is available and both shipping and tax were priced for the address.
                 */
                total_is_final?: boolean;
                unavailable_count?: number;
                currency?: string | null;
                shipping_address?: any | null;
            };
            selections?: Array<{
                variant_id?: string;
                quantity?: number;
                reason?: string | null;
            }>;
            constraints?: {
                /**
                 * Free text. Matched by meaning where the store has semantic search, and against name, brand, category, SKU and tags.
                 */
                query?: string;
                price_min?: number;
                price_max?: number;
                /**
                 * A category or subcategory name (case-insensitive).
                 */
                category?: string;
                /**
                 * Attribute name to wanted value, e.g. `{"color": "black"}`.
                 */
                attributes?: Record<string, string>;
                in_stock_only?: boolean;
            };
            unresolved?: Array<string>;
            over_budget?: boolean | null;
        };
        /**
         * Where each figure in `data` was read from.
         */
        evidence?: Array<{
            source?: string;
            operation?: string;
            id?: string;
            field?: string;
            note?: string;
        }>;
        computed_at?: string;
        /**
         * ISO 4217 code every amount in `data` is expressed in.
         */
        currency?: string | null;
        environment?: 'production' | 'sandbox';
        /**
         * What the call cost. Present on the hosted-helper tools only.
         */
        usage?: {
            /**
             * AI credits debited, in US dollars.
             */
            credits_debited?: number;
            model_class?: 'fast';
        };
    }> {
        return this.httpRequest.request({
            method: 'POST',
            url: '/v1/agent/cart-drafts/from-intent',
            body: requestBody,
            mediaType: 'application/json',
            errors: {
                400: `The request is invalid`,
                401: `Authentication failed - invalid or missing API key`,
                402: `The store has no AI credits available. Returned to a secret key only; a publishable key receives \`403 helpers_unavailable\` instead.`,
                403: `Hosted helpers are unavailable. To a publishable key this is the one answer for every reason and carries no \`details\`. A secret key receives \`details.reason\` (\`disabled\`, \`paused\` or \`unavailable\`), and \`402 insufficient_credits\` when the store is out of credits.`,
                404: `Nothing to draft. \`details.reason\` is \`no_candidates\` (nothing in stock matches the intent), \`no_selection\` (the helper selected nothing that fits) or \`no_product_request\` (the intent asks for no product, for example a greeting or a question about an order; \`details.intent\` names what it is).`,
                429: `Too many requests. Besides the two codes every endpoint can answer (\`rate_limited\`, \`quota_exceeded\`), the shopping assistant endpoints answer \`agent_rate_limited\` when one shopper (their sign-in or guest session, with their network address, at this store) or one network address at this store passes the store's fair-use budget. There are two budgets: the tools (search, compare, product context, fit, alternatives, cart insights, quotes and drafts) and the AI helpers (\`interpret\`, \`cart-drafts/from-intent\`), which have a tighter one. Other shoppers at the store are unaffected. \`details\` names the budget, the window and when it resets; wait \`Retry-After\` seconds and retry. Not counted against the monthly quota.
                A guest (a session with no shopper credential) and a signed-in customer have separate budgets. When a guest reaches a guest budget that is lower than the signed-in budget, the code is \`guest_limit_reached\` instead: \`details.scope\` is \`guest\`, \`details.signed_in_limit\` is the signed-in shopper's budget for the same bucket and window, and \`details.sign_in_raises_limit\` is \`true\`. A storefront shows its sign-in prompt for this code and retries after sign-in, or after \`Retry-After\` seconds. A signed-in customer at their budget, and a guest stopped by a per-address or per-store ceiling, or whose budget is not lower than the signed-in one, still get \`agent_rate_limited\`. Both codes carry the same headers.`,
                500: `Internal server error. A 5xx response never carries \`details\`.`,
                502: `The hosted helper did not complete`,
            },
        });
    }
    /**
     * Get a cart draft
     * A draft with a fresh quote: prices, promotion, availability, and — when the draft was created with an
     * address — shipping and tax, all re-read now.
     *
     * The quote's `shipping_address` is returned to a secret key and to the shopper credential the draft belongs to;
     * with a publishable key alone, or for a draft that belongs to no shopper, it is `null`.
     *
     * With a marketplace operator key only that marketplace's drafts are found, and the fresh quote is the
     * marketplace quote, broken down per seller.
     * @returns any The draft, re-quoted
     * @throws ApiError
     */
    public getCartDraft({
        id,
        fields,
        xAuthToken,
        xExternalAuth,
        xIdpToken,
    }: {
        /**
         * The draft.
         */
        id: string,
        /**
         * Comma-separated top-level keys of `data` to return, e.g. `fields=grand_total,lines`.
         */
        fields?: string,
        /**
         * Customer session token from `POST /v1/auth/login` or `POST /v1/auth/verify-otp`. Provide exactly one of `x-auth-token`, `x-external-auth`, or `x-idp-token`. With a publishable key, the draft's own customer's credential returns `quote.shipping_address`; any other caller gets null.
         */
        xAuthToken?: string,
        /**
         * Bring-your-own-auth assertion identifying the customer. Provide exactly one of `x-auth-token`, `x-external-auth`, or `x-idp-token`.
         */
        xExternalAuth?: string,
        /**
         * A raw token from the store's own identity provider, verified by the store's configured Auth verifier. Provide exactly one of `x-auth-token`, `x-external-auth`, or `x-idp-token`.
         */
        xIdpToken?: string,
    }): CancelablePromise<{
        data: {
            draft?: {
                id?: string;
                items?: Array<{
                    variant_id: string;
                    quantity: number;
                    /**
                     * Marketplace key only.
                     */
                    merchant_store_id?: string;
                }>;
                source?: 'items' | 'intent';
                expires_at?: string;
                applied_at?: string | null;
                created_at?: string;
            };
            quote?: {
                lines?: Array<{
                    /**
                     * Marketplace key only.
                     */
                    merchant_store_id?: string | null;
                    /**
                     * Marketplace key only.
                     */
                    merchant_name?: string | null;
                    variant_id?: string;
                    product_id?: string | null;
                    name?: string | null;
                    variant_name?: string | null;
                    sku?: string | null;
                    quantity?: number;
                    unit_price?: number | null;
                    list_price?: number | null;
                    line_total?: number | null;
                    category_name?: string | null;
                    available?: boolean;
                    stock?: number | null;
                    unavailable_reason?: 'not_found' | 'insufficient_stock' | 'no_price' | 'not_available_on_this_marketplace' | 'not_sold_by_that_seller';
                }>;
                marketplace?: boolean;
                sellers?: Array<Record<string, any>>;
                shipping_selections?: Array<Record<string, any>>;
                subtotal?: number;
                discount?: {
                    amount?: number;
                    promotion?: any | null;
                };
                shipping?: {
                    status?: 'quoted' | 'not_configured' | 'not_deliverable' | 'address_required' | 'unavailable';
                    amount?: number | null;
                    description?: string | null;
                    free_threshold?: number | null;
                    is_free?: boolean | null;
                };
                tax?: {
                    status?: 'quoted' | 'address_required' | 'unavailable' | 'not_charged';
                    amount?: number | null;
                    source?: 'automatic' | 'fallback';
                    /**
                     * When true the tax is contained in the line prices and is not added to the total.
                     */
                    prices_include_tax?: boolean;
                };
                grand_total?: number | null;
                /**
                 * True when every line is available and both shipping and tax were priced for the address.
                 */
                total_is_final?: boolean;
                unavailable_count?: number;
                currency?: string | null;
                shipping_address?: any | null;
            };
        };
        /**
         * Where each figure in `data` was read from.
         */
        evidence: Array<{
            source?: string;
            operation?: string;
            id?: string;
            field?: string;
            note?: string;
        }>;
        computed_at: string;
        /**
         * ISO 4217 code every amount in `data` is expressed in.
         */
        currency?: string | null;
        environment: 'production' | 'sandbox';
    }> {
        return this.httpRequest.request({
            method: 'GET',
            url: '/v1/agent/cart-drafts/{id}',
            path: {
                'id': id,
            },
            headers: {
                'x-auth-token': xAuthToken,
                'x-external-auth': xExternalAuth,
                'x-idp-token': xIdpToken,
            },
            query: {
                'fields': fields,
            },
            errors: {
                400: `The request is invalid`,
                401: `Authentication failed - invalid or missing API key`,
                402: `The store's subscription is not active, or the store is deactivated. Every API-keyed request for that store answers \`402\` with \`subscription_expired\` until the subscription is renewed.`,
                403: `Insufficient permissions for this key. A GC Connect key that was not granted the operation's scope (for example \`agent:read\` or \`orders:write\`) receives \`insufficient_scope\`, and the message names the scope. A request that needs a secret key (a publishable key on a write, whatever scopes it holds), or a marketplace operator key calling a single-store operation, receives \`forbidden\`. A store whose plan does not include the feature the route belongs to receives \`feature_not_available\`, whatever the key. A publishable key limited to the products that carry any of its tags receives \`out_of_scope\` for a product, variant, promotion, review or quote line outside its slice, and \`endpoint_not_allowed\` on a route that has no slice behaviour. A request that identifies a customer (\`x-auth-token\`, \`x-external-auth\` or \`x-idp-token\`) whose account has been closed receives \`account_closed\`.`,
                404: `Not found`,
                429: `Too many requests. Besides the two codes every endpoint can answer (\`rate_limited\`, \`quota_exceeded\`), the shopping assistant endpoints answer \`agent_rate_limited\` when one shopper (their sign-in or guest session, with their network address, at this store) or one network address at this store passes the store's fair-use budget. There are two budgets: the tools (search, compare, product context, fit, alternatives, cart insights, quotes and drafts) and the AI helpers (\`interpret\`, \`cart-drafts/from-intent\`), which have a tighter one. Other shoppers at the store are unaffected. \`details\` names the budget, the window and when it resets; wait \`Retry-After\` seconds and retry. Not counted against the monthly quota.
                A guest (a session with no shopper credential) and a signed-in customer have separate budgets. When a guest reaches a guest budget that is lower than the signed-in budget, the code is \`guest_limit_reached\` instead: \`details.scope\` is \`guest\`, \`details.signed_in_limit\` is the signed-in shopper's budget for the same bucket and window, and \`details.sign_in_raises_limit\` is \`true\`. A storefront shows its sign-in prompt for this code and retries after sign-in, or after \`Retry-After\` seconds. A signed-in customer at their budget, and a guest stopped by a per-address or per-store ceiling, or whose budget is not lower than the signed-in one, still get \`agent_rate_limited\`. Both codes carry the same headers.`,
                500: `Internal server error. A 5xx response never carries \`details\`.`,
            },
        });
    }
    /**
     * Add a draft to the shopper's cart
     * Adds each of the draft's items to the shopper's live cart and returns the cart. `applied` reports
     * each item; a draft is applied once. Requires the shopper's credential.
     * @returns any The cart after the items were added
     * @throws ApiError
     */
    public applyCartDraft({
        id,
        xAuthToken,
        xExternalAuth,
        xIdpToken,
    }: {
        /**
         * The draft.
         */
        id: string,
        /**
         * Customer session token from `POST /v1/auth/login` or `POST /v1/auth/verify-otp`. Provide exactly one of `x-auth-token`, `x-external-auth`, or `x-idp-token`.
         */
        xAuthToken?: string,
        /**
         * Bring-your-own-auth assertion identifying the customer. Provide exactly one of `x-auth-token`, `x-external-auth`, or `x-idp-token`.
         */
        xExternalAuth?: string,
        /**
         * A raw token from the store's own identity provider, verified by the store's configured Auth verifier. Provide exactly one of `x-auth-token`, `x-external-auth`, or `x-idp-token`.
         */
        xIdpToken?: string,
    }): CancelablePromise<{
        data: {
            draft_id?: string;
            applied?: Array<{
                variant_id?: string;
                quantity?: number;
                added?: boolean;
                error?: Record<string, any>;
            }>;
            cart?: any | null;
        };
        /**
         * Where each figure in `data` was read from.
         */
        evidence: Array<{
            source?: string;
            operation?: string;
            id?: string;
            field?: string;
            note?: string;
        }>;
        computed_at: string;
        /**
         * ISO 4217 code every amount in `data` is expressed in.
         */
        currency?: string | null;
        environment: 'production' | 'sandbox';
    }> {
        return this.httpRequest.request({
            method: 'POST',
            url: '/v1/agent/cart-drafts/{id}/apply',
            path: {
                'id': id,
            },
            headers: {
                'x-auth-token': xAuthToken,
                'x-external-auth': xExternalAuth,
                'x-idp-token': xIdpToken,
            },
            errors: {
                400: `The request is invalid`,
                401: `Authentication failed - invalid or missing API key`,
                402: `The store's subscription is not active, or the store is deactivated. Every API-keyed request for that store answers \`402\` with \`subscription_expired\` until the subscription is renewed.`,
                403: `Insufficient permissions for this key. A GC Connect key that was not granted the operation's scope (for example \`agent:read\` or \`orders:write\`) receives \`insufficient_scope\`, and the message names the scope. A request that needs a secret key (a publishable key on a write, whatever scopes it holds), or a marketplace operator key calling a single-store operation, receives \`forbidden\`. A store whose plan does not include the feature the route belongs to receives \`feature_not_available\`, whatever the key. A publishable key limited to the products that carry any of its tags receives \`out_of_scope\` for a product, variant, promotion, review or quote line outside its slice, and \`endpoint_not_allowed\` on a route that has no slice behaviour. A request that identifies a customer (\`x-auth-token\`, \`x-external-auth\` or \`x-idp-token\`) whose account has been closed receives \`account_closed\`.`,
                404: `Not found`,
                409: `Already applied (\`conflict\`), or no item could be added (an envelope whose \`applied[].error\` gives the cart's reason for each refused line).`,
                429: `Too many requests. Besides the two codes every endpoint can answer (\`rate_limited\`, \`quota_exceeded\`), the shopping assistant endpoints answer \`agent_rate_limited\` when one shopper (their sign-in or guest session, with their network address, at this store) or one network address at this store passes the store's fair-use budget. There are two budgets: the tools (search, compare, product context, fit, alternatives, cart insights, quotes and drafts) and the AI helpers (\`interpret\`, \`cart-drafts/from-intent\`), which have a tighter one. Other shoppers at the store are unaffected. \`details\` names the budget, the window and when it resets; wait \`Retry-After\` seconds and retry. Not counted against the monthly quota.
                A guest (a session with no shopper credential) and a signed-in customer have separate budgets. When a guest reaches a guest budget that is lower than the signed-in budget, the code is \`guest_limit_reached\` instead: \`details.scope\` is \`guest\`, \`details.signed_in_limit\` is the signed-in shopper's budget for the same bucket and window, and \`details.sign_in_raises_limit\` is \`true\`. A storefront shows its sign-in prompt for this code and retries after sign-in, or after \`Retry-After\` seconds. A signed-in customer at their budget, and a guest stopped by a per-address or per-store ceiling, or whose budget is not lower than the signed-in one, still get \`agent_rate_limited\`. Both codes carry the same headers.`,
                500: `Internal server error. A 5xx response never carries \`details\`.`,
            },
        });
    }
    /**
     * Get insights on a cart
     * For a draft (`draft_id`) or the shopper's live cart (a shopper credential, or `x-session-id` for an
     * anonymous cart): lines that can no longer be bought as they are, prices that changed since each item was
     * added, the promotion the cart qualifies for, the gap to free shipping when a destination is given, and
     * complementary items where the store's recommendations provide them. Quotes at most 25 lines.
     * @returns any The insights
     * @throws ApiError
     */
    public getCartInsights({
        draftId,
        country,
        postalCode,
        city,
        state,
        line1,
        xSessionId,
        fields,
        xAuthToken,
        xExternalAuth,
        xIdpToken,
    }: {
        /**
         * A cart draft. Omit to read the live cart.
         */
        draftId?: string,
        /**
         * Destination country (ISO 3166-1 alpha-2), for the free-shipping gap.
         */
        country?: string,
        postalCode?: string,
        city?: string,
        state?: string,
        line1?: string,
        /**
         * The anonymous cart's session, when there is no shopper credential.
         */
        xSessionId?: string,
        /**
         * Comma-separated top-level keys of `data` to return, e.g. `fields=grand_total,lines`.
         */
        fields?: string,
        /**
         * Customer session token from `POST /v1/auth/login` or `POST /v1/auth/verify-otp`. Provide exactly one of `x-auth-token`, `x-external-auth`, or `x-idp-token`.
         */
        xAuthToken?: string,
        /**
         * Bring-your-own-auth assertion identifying the customer. Provide exactly one of `x-auth-token`, `x-external-auth`, or `x-idp-token`.
         */
        xExternalAuth?: string,
        /**
         * A raw token from the store's own identity provider, verified by the store's configured Auth verifier. Provide exactly one of `x-auth-token`, `x-external-auth`, or `x-idp-token`.
         */
        xIdpToken?: string,
    }): CancelablePromise<{
        data: {
            source?: 'draft' | 'cart';
            unavailable?: Array<Record<string, any>>;
            price_changes?: Array<{
                variant_id?: string;
                name?: string | null;
                price_when_added?: number;
                price_now?: number;
            }>;
            promotion?: any | null;
            free_shipping?: any | null;
            free_shipping_status?: string;
            complementary?: Array<Record<string, any>>;
            complementary_basis?: 'recommendations' | 'unavailable';
            subtotal?: number;
            draft_id?: string;
            empty?: boolean;
        };
        /**
         * Where each figure in `data` was read from.
         */
        evidence: Array<{
            source?: string;
            operation?: string;
            id?: string;
            field?: string;
            note?: string;
        }>;
        computed_at: string;
        /**
         * ISO 4217 code every amount in `data` is expressed in.
         */
        currency?: string | null;
        environment: 'production' | 'sandbox';
    }> {
        return this.httpRequest.request({
            method: 'GET',
            url: '/v1/agent/cart-insights',
            headers: {
                'x-session-id': xSessionId,
                'x-auth-token': xAuthToken,
                'x-external-auth': xExternalAuth,
                'x-idp-token': xIdpToken,
            },
            query: {
                'draft_id': draftId,
                'country': country,
                'postal_code': postalCode,
                'city': city,
                'state': state,
                'line1': line1,
                'fields': fields,
            },
            errors: {
                400: `The request is invalid`,
                401: `Authentication failed - invalid or missing API key`,
                402: `The store's subscription is not active, or the store is deactivated. Every API-keyed request for that store answers \`402\` with \`subscription_expired\` until the subscription is renewed.`,
                403: `Insufficient permissions for this key. A GC Connect key that was not granted the operation's scope (for example \`agent:read\` or \`orders:write\`) receives \`insufficient_scope\`, and the message names the scope. A request that needs a secret key (a publishable key on a write, whatever scopes it holds), or a marketplace operator key calling a single-store operation, receives \`forbidden\`. A store whose plan does not include the feature the route belongs to receives \`feature_not_available\`, whatever the key. A publishable key limited to the products that carry any of its tags receives \`out_of_scope\` for a product, variant, promotion, review or quote line outside its slice, and \`endpoint_not_allowed\` on a route that has no slice behaviour. A request that identifies a customer (\`x-auth-token\`, \`x-external-auth\` or \`x-idp-token\`) whose account has been closed receives \`account_closed\`.`,
                404: `Not found`,
                429: `Too many requests. Besides the two codes every endpoint can answer (\`rate_limited\`, \`quota_exceeded\`), the shopping assistant endpoints answer \`agent_rate_limited\` when one shopper (their sign-in or guest session, with their network address, at this store) or one network address at this store passes the store's fair-use budget. There are two budgets: the tools (search, compare, product context, fit, alternatives, cart insights, quotes and drafts) and the AI helpers (\`interpret\`, \`cart-drafts/from-intent\`), which have a tighter one. Other shoppers at the store are unaffected. \`details\` names the budget, the window and when it resets; wait \`Retry-After\` seconds and retry. Not counted against the monthly quota.
                A guest (a session with no shopper credential) and a signed-in customer have separate budgets. When a guest reaches a guest budget that is lower than the signed-in budget, the code is \`guest_limit_reached\` instead: \`details.scope\` is \`guest\`, \`details.signed_in_limit\` is the signed-in shopper's budget for the same bucket and window, and \`details.sign_in_raises_limit\` is \`true\`. A storefront shows its sign-in prompt for this code and retries after sign-in, or after \`Retry-After\` seconds. A signed-in customer at their budget, and a guest stopped by a per-address or per-store ceiling, or whose budget is not lower than the signed-in one, still get \`agent_rate_limited\`. Both codes carry the same headers.`,
                500: `Internal server error. A 5xx response never carries \`details\`.`,
            },
        });
    }
    /**
     * Get the shopper's personalisation consent
     * Whether the shopper has allowed agent tools to use their own history. Requires the shopper's credential.
     * @returns any The consent
     * @throws ApiError
     */
    public getConsent({
        xAuthToken,
        xExternalAuth,
        xIdpToken,
    }: {
        /**
         * Customer session token from `POST /v1/auth/login` or `POST /v1/auth/verify-otp`. Provide exactly one of `x-auth-token`, `x-external-auth`, or `x-idp-token`.
         */
        xAuthToken?: string,
        /**
         * Bring-your-own-auth assertion identifying the customer. Provide exactly one of `x-auth-token`, `x-external-auth`, or `x-idp-token`.
         */
        xExternalAuth?: string,
        /**
         * A raw token from the store's own identity provider, verified by the store's configured Auth verifier. Provide exactly one of `x-auth-token`, `x-external-auth`, or `x-idp-token`.
         */
        xIdpToken?: string,
    }): CancelablePromise<{
        data: {
            personalization?: boolean;
            granted_at?: string | null;
            revoked_at?: string | null;
            updated_at?: string | null;
        };
        /**
         * Where each figure in `data` was read from.
         */
        evidence: Array<{
            source?: string;
            operation?: string;
            id?: string;
            field?: string;
            note?: string;
        }>;
        computed_at: string;
        /**
         * ISO 4217 code every amount in `data` is expressed in.
         */
        currency?: string | null;
        environment: 'production' | 'sandbox';
    }> {
        return this.httpRequest.request({
            method: 'GET',
            url: '/v1/agent/me/consent',
            headers: {
                'x-auth-token': xAuthToken,
                'x-external-auth': xExternalAuth,
                'x-idp-token': xIdpToken,
            },
            errors: {
                400: `The request is invalid`,
                401: `Authentication failed - invalid or missing API key`,
                402: `The store's subscription is not active, or the store is deactivated. Every API-keyed request for that store answers \`402\` with \`subscription_expired\` until the subscription is renewed.`,
                403: `Insufficient permissions for this key. A GC Connect key that was not granted the operation's scope (for example \`agent:read\` or \`orders:write\`) receives \`insufficient_scope\`, and the message names the scope. A request that needs a secret key (a publishable key on a write, whatever scopes it holds), or a marketplace operator key calling a single-store operation, receives \`forbidden\`. A store whose plan does not include the feature the route belongs to receives \`feature_not_available\`, whatever the key. A publishable key limited to the products that carry any of its tags receives \`out_of_scope\` for a product, variant, promotion, review or quote line outside its slice, and \`endpoint_not_allowed\` on a route that has no slice behaviour. A request that identifies a customer (\`x-auth-token\`, \`x-external-auth\` or \`x-idp-token\`) whose account has been closed receives \`account_closed\`.`,
                429: `Too many requests. Besides the two codes every endpoint can answer (\`rate_limited\`, \`quota_exceeded\`), the shopping assistant endpoints answer \`agent_rate_limited\` when one shopper (their sign-in or guest session, with their network address, at this store) or one network address at this store passes the store's fair-use budget. There are two budgets: the tools (search, compare, product context, fit, alternatives, cart insights, quotes and drafts) and the AI helpers (\`interpret\`, \`cart-drafts/from-intent\`), which have a tighter one. Other shoppers at the store are unaffected. \`details\` names the budget, the window and when it resets; wait \`Retry-After\` seconds and retry. Not counted against the monthly quota.
                A guest (a session with no shopper credential) and a signed-in customer have separate budgets. When a guest reaches a guest budget that is lower than the signed-in budget, the code is \`guest_limit_reached\` instead: \`details.scope\` is \`guest\`, \`details.signed_in_limit\` is the signed-in shopper's budget for the same bucket and window, and \`details.sign_in_raises_limit\` is \`true\`. A storefront shows its sign-in prompt for this code and retries after sign-in, or after \`Retry-After\` seconds. A signed-in customer at their budget, and a guest stopped by a per-address or per-store ceiling, or whose budget is not lower than the signed-in one, still get \`agent_rate_limited\`. Both codes carry the same headers.`,
                500: `Internal server error. A 5xx response never carries \`details\`.`,
            },
        });
    }
    /**
     * Grant or revoke personalisation consent
     * Records the shopper's choice. With consent, `GET /v1/agent/me/context` and
     * `GET /v1/agent/me/reorder-suggestions` read the shopper's own orders; without it they return
     * `403 consent_required`. This consent is separate from email marketing consent.
     * @returns any The consent
     * @throws ApiError
     */
    public setConsent({
        requestBody,
        xAuthToken,
        xExternalAuth,
        xIdpToken,
    }: {
        requestBody: {
            personalization: boolean;
        },
        /**
         * Customer session token from `POST /v1/auth/login` or `POST /v1/auth/verify-otp`. Provide exactly one of `x-auth-token`, `x-external-auth`, or `x-idp-token`.
         */
        xAuthToken?: string,
        /**
         * Bring-your-own-auth assertion identifying the customer. Provide exactly one of `x-auth-token`, `x-external-auth`, or `x-idp-token`.
         */
        xExternalAuth?: string,
        /**
         * A raw token from the store's own identity provider, verified by the store's configured Auth verifier. Provide exactly one of `x-auth-token`, `x-external-auth`, or `x-idp-token`.
         */
        xIdpToken?: string,
    }): CancelablePromise<{
        data: {
            personalization?: boolean;
            granted_at?: string | null;
            revoked_at?: string | null;
            updated_at?: string | null;
        };
        /**
         * Where each figure in `data` was read from.
         */
        evidence: Array<{
            source?: string;
            operation?: string;
            id?: string;
            field?: string;
            note?: string;
        }>;
        computed_at: string;
        /**
         * ISO 4217 code every amount in `data` is expressed in.
         */
        currency?: string | null;
        environment: 'production' | 'sandbox';
    }> {
        return this.httpRequest.request({
            method: 'POST',
            url: '/v1/agent/me/consent',
            headers: {
                'x-auth-token': xAuthToken,
                'x-external-auth': xExternalAuth,
                'x-idp-token': xIdpToken,
            },
            body: requestBody,
            mediaType: 'application/json',
            errors: {
                400: `The request is invalid`,
                401: `Authentication failed - invalid or missing API key`,
                402: `The store's subscription is not active, or the store is deactivated. Every API-keyed request for that store answers \`402\` with \`subscription_expired\` until the subscription is renewed.`,
                403: `Insufficient permissions for this key. A GC Connect key that was not granted the operation's scope (for example \`agent:read\` or \`orders:write\`) receives \`insufficient_scope\`, and the message names the scope. A request that needs a secret key (a publishable key on a write, whatever scopes it holds), or a marketplace operator key calling a single-store operation, receives \`forbidden\`. A store whose plan does not include the feature the route belongs to receives \`feature_not_available\`, whatever the key. A publishable key limited to the products that carry any of its tags receives \`out_of_scope\` for a product, variant, promotion, review or quote line outside its slice, and \`endpoint_not_allowed\` on a route that has no slice behaviour. A request that identifies a customer (\`x-auth-token\`, \`x-external-auth\` or \`x-idp-token\`) whose account has been closed receives \`account_closed\`.`,
                429: `Too many requests. Besides the two codes every endpoint can answer (\`rate_limited\`, \`quota_exceeded\`), the shopping assistant endpoints answer \`agent_rate_limited\` when one shopper (their sign-in or guest session, with their network address, at this store) or one network address at this store passes the store's fair-use budget. There are two budgets: the tools (search, compare, product context, fit, alternatives, cart insights, quotes and drafts) and the AI helpers (\`interpret\`, \`cart-drafts/from-intent\`), which have a tighter one. Other shoppers at the store are unaffected. \`details\` names the budget, the window and when it resets; wait \`Retry-After\` seconds and retry. Not counted against the monthly quota.
                A guest (a session with no shopper credential) and a signed-in customer have separate budgets. When a guest reaches a guest budget that is lower than the signed-in budget, the code is \`guest_limit_reached\` instead: \`details.scope\` is \`guest\`, \`details.signed_in_limit\` is the signed-in shopper's budget for the same bucket and window, and \`details.sign_in_raises_limit\` is \`true\`. A storefront shows its sign-in prompt for this code and retries after sign-in, or after \`Retry-After\` seconds. A signed-in customer at their budget, and a guest stopped by a per-address or per-store ceiling, or whose budget is not lower than the signed-in one, still get \`agent_rate_limited\`. Both codes carry the same headers.`,
                500: `Internal server error. A 5xx response never carries \`details\`.`,
            },
        });
    }
    /**
     * Get the shopper's own context
     * From the shopper's own data only: sizes they have ordered, the price band of what they buy, their
     * recent orders, and their wishlist with availability. Requires the shopper's credential and their
     * consent.
     * @returns any The shopper's context
     * @throws ApiError
     */
    public getShopperContext({
        xAuthToken,
        xExternalAuth,
        xIdpToken,
        fields,
    }: {
        /**
         * Customer session token from `POST /v1/auth/login` or `POST /v1/auth/verify-otp`. Provide exactly one of `x-auth-token`, `x-external-auth`, or `x-idp-token`.
         */
        xAuthToken?: string,
        /**
         * Bring-your-own-auth assertion identifying the customer. Provide exactly one of `x-auth-token`, `x-external-auth`, or `x-idp-token`.
         */
        xExternalAuth?: string,
        /**
         * A raw token from the store's own identity provider, verified by the store's configured Auth verifier. Provide exactly one of `x-auth-token`, `x-external-auth`, or `x-idp-token`.
         */
        xIdpToken?: string,
        /**
         * Comma-separated top-level keys of `data` to return, e.g. `fields=grand_total,lines`.
         */
        fields?: string,
    }): CancelablePromise<{
        data: {
            sizes?: Array<string>;
            /**
             * Computed from the same most recent orders.
             */
            price_band?: any | null;
            recent_orders?: Array<Record<string, any>>;
            /**
             * The number of the shopper's most recent non-cancelled orders the other figures are computed from, at most 50. It is not a lifetime count.
             */
            recent_order_count?: number;
            wishlist?: any[] | null;
        };
        /**
         * Where each figure in `data` was read from.
         */
        evidence: Array<{
            source?: string;
            operation?: string;
            id?: string;
            field?: string;
            note?: string;
        }>;
        computed_at: string;
        /**
         * ISO 4217 code every amount in `data` is expressed in.
         */
        currency?: string | null;
        environment: 'production' | 'sandbox';
    }> {
        return this.httpRequest.request({
            method: 'GET',
            url: '/v1/agent/me/context',
            headers: {
                'x-auth-token': xAuthToken,
                'x-external-auth': xExternalAuth,
                'x-idp-token': xIdpToken,
            },
            query: {
                'fields': fields,
            },
            errors: {
                400: `The request is invalid`,
                401: `Authentication failed - invalid or missing API key`,
                402: `The store's subscription is not active, or the store is deactivated. Every API-keyed request for that store answers \`402\` with \`subscription_expired\` until the subscription is renewed.`,
                403: `The shopper has not granted personalisation A shopper whose account has been closed receives \`account_closed\`.`,
                429: `Too many requests. Besides the two codes every endpoint can answer (\`rate_limited\`, \`quota_exceeded\`), the shopping assistant endpoints answer \`agent_rate_limited\` when one shopper (their sign-in or guest session, with their network address, at this store) or one network address at this store passes the store's fair-use budget. There are two budgets: the tools (search, compare, product context, fit, alternatives, cart insights, quotes and drafts) and the AI helpers (\`interpret\`, \`cart-drafts/from-intent\`), which have a tighter one. Other shoppers at the store are unaffected. \`details\` names the budget, the window and when it resets; wait \`Retry-After\` seconds and retry. Not counted against the monthly quota.
                A guest (a session with no shopper credential) and a signed-in customer have separate budgets. When a guest reaches a guest budget that is lower than the signed-in budget, the code is \`guest_limit_reached\` instead: \`details.scope\` is \`guest\`, \`details.signed_in_limit\` is the signed-in shopper's budget for the same bucket and window, and \`details.sign_in_raises_limit\` is \`true\`. A storefront shows its sign-in prompt for this code and retries after sign-in, or after \`Retry-After\` seconds. A signed-in customer at their budget, and a guest stopped by a per-address or per-store ceiling, or whose budget is not lower than the signed-in one, still get \`agent_rate_limited\`. Both codes carry the same headers.`,
                500: `Internal server error. A 5xx response never carries \`details\`.`,
            },
        });
    }
    /**
     * Get wishlist insights
     * The shopper's wishlist with each item's current stock and the price they would be charged now, and
     * whether that price is below the item's list price. Reads at most the first 25 wishlist items; the two counts cover those items. Requires the shopper's credential.
     * @returns any The wishlist
     * @throws ApiError
     */
    public getWishlistInsights({
        xAuthToken,
        xExternalAuth,
        xIdpToken,
        fields,
    }: {
        /**
         * Customer session token from `POST /v1/auth/login` or `POST /v1/auth/verify-otp`. Provide exactly one of `x-auth-token`, `x-external-auth`, or `x-idp-token`.
         */
        xAuthToken?: string,
        /**
         * Bring-your-own-auth assertion identifying the customer. Provide exactly one of `x-auth-token`, `x-external-auth`, or `x-idp-token`.
         */
        xExternalAuth?: string,
        /**
         * A raw token from the store's own identity provider, verified by the store's configured Auth verifier. Provide exactly one of `x-auth-token`, `x-external-auth`, or `x-idp-token`.
         */
        xIdpToken?: string,
        /**
         * Comma-separated top-level keys of `data` to return, e.g. `fields=grand_total,lines`.
         */
        fields?: string,
    }): CancelablePromise<{
        data: {
            items?: Array<Record<string, any>>;
            in_stock_count?: number;
            below_list_price_count?: number;
        };
        /**
         * Where each figure in `data` was read from.
         */
        evidence: Array<{
            source?: string;
            operation?: string;
            id?: string;
            field?: string;
            note?: string;
        }>;
        computed_at: string;
        /**
         * ISO 4217 code every amount in `data` is expressed in.
         */
        currency?: string | null;
        environment: 'production' | 'sandbox';
    }> {
        return this.httpRequest.request({
            method: 'GET',
            url: '/v1/agent/me/wishlist-insights',
            headers: {
                'x-auth-token': xAuthToken,
                'x-external-auth': xExternalAuth,
                'x-idp-token': xIdpToken,
            },
            query: {
                'fields': fields,
            },
            errors: {
                400: `The request is invalid`,
                401: `Authentication failed - invalid or missing API key`,
                402: `The store's subscription is not active, or the store is deactivated. Every API-keyed request for that store answers \`402\` with \`subscription_expired\` until the subscription is renewed.`,
                403: `Insufficient permissions for this key. A GC Connect key that was not granted the operation's scope (for example \`agent:read\` or \`orders:write\`) receives \`insufficient_scope\`, and the message names the scope. A request that needs a secret key (a publishable key on a write, whatever scopes it holds), or a marketplace operator key calling a single-store operation, receives \`forbidden\`. A store whose plan does not include the feature the route belongs to receives \`feature_not_available\`, whatever the key. A publishable key limited to the products that carry any of its tags receives \`out_of_scope\` for a product, variant, promotion, review or quote line outside its slice, and \`endpoint_not_allowed\` on a route that has no slice behaviour. A request that identifies a customer (\`x-auth-token\`, \`x-external-auth\` or \`x-idp-token\`) whose account has been closed receives \`account_closed\`.`,
                429: `Too many requests. Besides the two codes every endpoint can answer (\`rate_limited\`, \`quota_exceeded\`), the shopping assistant endpoints answer \`agent_rate_limited\` when one shopper (their sign-in or guest session, with their network address, at this store) or one network address at this store passes the store's fair-use budget. There are two budgets: the tools (search, compare, product context, fit, alternatives, cart insights, quotes and drafts) and the AI helpers (\`interpret\`, \`cart-drafts/from-intent\`), which have a tighter one. Other shoppers at the store are unaffected. \`details\` names the budget, the window and when it resets; wait \`Retry-After\` seconds and retry. Not counted against the monthly quota.
                A guest (a session with no shopper credential) and a signed-in customer have separate budgets. When a guest reaches a guest budget that is lower than the signed-in budget, the code is \`guest_limit_reached\` instead: \`details.scope\` is \`guest\`, \`details.signed_in_limit\` is the signed-in shopper's budget for the same bucket and window, and \`details.sign_in_raises_limit\` is \`true\`. A storefront shows its sign-in prompt for this code and retries after sign-in, or after \`Retry-After\` seconds. A signed-in customer at their budget, and a guest stopped by a per-address or per-store ceiling, or whose budget is not lower than the signed-in one, still get \`agent_rate_limited\`. Both codes carry the same headers.`,
                500: `Internal server error. A 5xx response never carries \`details\`.`,
            },
        });
    }
    /**
     * Get reorder suggestions
     * Items the shopper has bought before, most often first, with how many they usually buy and the current
     * price and stock. Considers the 10 most-ordered items from the shopper's 50 most recent orders. Requires the
     * shopper's credential and their consent.
     * @returns any The suggestions
     * @throws ApiError
     */
    public getReorderSuggestions({
        xAuthToken,
        xExternalAuth,
        xIdpToken,
        fields,
    }: {
        /**
         * Customer session token from `POST /v1/auth/login` or `POST /v1/auth/verify-otp`. Provide exactly one of `x-auth-token`, `x-external-auth`, or `x-idp-token`.
         */
        xAuthToken?: string,
        /**
         * Bring-your-own-auth assertion identifying the customer. Provide exactly one of `x-auth-token`, `x-external-auth`, or `x-idp-token`.
         */
        xExternalAuth?: string,
        /**
         * A raw token from the store's own identity provider, verified by the store's configured Auth verifier. Provide exactly one of `x-auth-token`, `x-external-auth`, or `x-idp-token`.
         */
        xIdpToken?: string,
        /**
         * Comma-separated top-level keys of `data` to return, e.g. `fields=grand_total,lines`.
         */
        fields?: string,
    }): CancelablePromise<{
        data: {
            suggestions?: Array<Record<string, any>>;
            orders_considered?: number;
        };
        /**
         * Where each figure in `data` was read from.
         */
        evidence: Array<{
            source?: string;
            operation?: string;
            id?: string;
            field?: string;
            note?: string;
        }>;
        computed_at: string;
        /**
         * ISO 4217 code every amount in `data` is expressed in.
         */
        currency?: string | null;
        environment: 'production' | 'sandbox';
    }> {
        return this.httpRequest.request({
            method: 'GET',
            url: '/v1/agent/me/reorder-suggestions',
            headers: {
                'x-auth-token': xAuthToken,
                'x-external-auth': xExternalAuth,
                'x-idp-token': xIdpToken,
            },
            query: {
                'fields': fields,
            },
            errors: {
                400: `The request is invalid`,
                401: `Authentication failed - invalid or missing API key`,
                402: `The store's subscription is not active, or the store is deactivated. Every API-keyed request for that store answers \`402\` with \`subscription_expired\` until the subscription is renewed.`,
                403: `The shopper has not granted personalisation A shopper whose account has been closed receives \`account_closed\`.`,
                429: `Too many requests. Besides the two codes every endpoint can answer (\`rate_limited\`, \`quota_exceeded\`), the shopping assistant endpoints answer \`agent_rate_limited\` when one shopper (their sign-in or guest session, with their network address, at this store) or one network address at this store passes the store's fair-use budget. There are two budgets: the tools (search, compare, product context, fit, alternatives, cart insights, quotes and drafts) and the AI helpers (\`interpret\`, \`cart-drafts/from-intent\`), which have a tighter one. Other shoppers at the store are unaffected. \`details\` names the budget, the window and when it resets; wait \`Retry-After\` seconds and retry. Not counted against the monthly quota.
                A guest (a session with no shopper credential) and a signed-in customer have separate budgets. When a guest reaches a guest budget that is lower than the signed-in budget, the code is \`guest_limit_reached\` instead: \`details.scope\` is \`guest\`, \`details.signed_in_limit\` is the signed-in shopper's budget for the same bucket and window, and \`details.sign_in_raises_limit\` is \`true\`. A storefront shows its sign-in prompt for this code and retries after sign-in, or after \`Retry-After\` seconds. A signed-in customer at their budget, and a guest stopped by a per-address or per-store ceiling, or whose budget is not lower than the signed-in one, still get \`agent_rate_limited\`. Both codes carry the same headers.`,
                500: `Internal server error. A 5xx response never carries \`details\`.`,
            },
        });
    }
    /**
     * Get an order's status
     * The status of one of the shopper's own orders: order and payment status, tracking, the return
     * window for this order, and `allowed_actions` — what the shopper can do next, such as `request_return`
     * until a date, `track_shipment`, or `complete_payment`. Requires the shopper's credential.
     * @returns any The order's status
     * @throws ApiError
     */
    public getOrderStatus({
        id,
        xAuthToken,
        xExternalAuth,
        xIdpToken,
        fields,
    }: {
        /**
         * The order.
         */
        id: string,
        /**
         * Customer session token from `POST /v1/auth/login` or `POST /v1/auth/verify-otp`. Provide exactly one of `x-auth-token`, `x-external-auth`, or `x-idp-token`.
         */
        xAuthToken?: string,
        /**
         * Bring-your-own-auth assertion identifying the customer. Provide exactly one of `x-auth-token`, `x-external-auth`, or `x-idp-token`.
         */
        xExternalAuth?: string,
        /**
         * A raw token from the store's own identity provider, verified by the store's configured Auth verifier. Provide exactly one of `x-auth-token`, `x-external-auth`, or `x-idp-token`.
         */
        xIdpToken?: string,
        /**
         * Comma-separated top-level keys of `data` to return, e.g. `fields=grand_total,lines`.
         */
        fields?: string,
    }): CancelablePromise<{
        data: {
            order_id?: string;
            order_number?: string;
            status?: string;
            payment_status?: string;
            total?: number;
            tracking_number?: string | null;
            /**
             * The carrier shipping the order, from the purchased label or the merchant's own entry. `null` when none is recorded.
             */
            carrier?: string | null;
            /**
             * The carrier's tracking page for `tracking_number`. `null` when none is recorded.
             */
            tracking_url?: string | null;
            estimated_delivery?: string | null;
            placed_through_agent?: boolean;
            shipped_at?: string | null;
            delivered_at?: string | null;
            placed_at?: string;
            returns?: any | null;
            allowed_actions?: Array<Record<string, any>>;
        };
        /**
         * Where each figure in `data` was read from.
         */
        evidence: Array<{
            source?: string;
            operation?: string;
            id?: string;
            field?: string;
            note?: string;
        }>;
        computed_at: string;
        /**
         * ISO 4217 code every amount in `data` is expressed in.
         */
        currency?: string | null;
        environment: 'production' | 'sandbox';
    }> {
        return this.httpRequest.request({
            method: 'GET',
            url: '/v1/agent/orders/{id}/status',
            path: {
                'id': id,
            },
            headers: {
                'x-auth-token': xAuthToken,
                'x-external-auth': xExternalAuth,
                'x-idp-token': xIdpToken,
            },
            query: {
                'fields': fields,
            },
            errors: {
                400: `The request is invalid`,
                401: `Authentication failed - invalid or missing API key`,
                402: `The store's subscription is not active, or the store is deactivated. Every API-keyed request for that store answers \`402\` with \`subscription_expired\` until the subscription is renewed.`,
                403: `Insufficient permissions for this key. A GC Connect key that was not granted the operation's scope (for example \`agent:read\` or \`orders:write\`) receives \`insufficient_scope\`, and the message names the scope. A request that needs a secret key (a publishable key on a write, whatever scopes it holds), or a marketplace operator key calling a single-store operation, receives \`forbidden\`. A store whose plan does not include the feature the route belongs to receives \`feature_not_available\`, whatever the key. A publishable key limited to the products that carry any of its tags receives \`out_of_scope\` for a product, variant, promotion, review or quote line outside its slice, and \`endpoint_not_allowed\` on a route that has no slice behaviour. A request that identifies a customer (\`x-auth-token\`, \`x-external-auth\` or \`x-idp-token\`) whose account has been closed receives \`account_closed\`.`,
                404: `Not found`,
                429: `Too many requests. Besides the two codes every endpoint can answer (\`rate_limited\`, \`quota_exceeded\`), the shopping assistant endpoints answer \`agent_rate_limited\` when one shopper (their sign-in or guest session, with their network address, at this store) or one network address at this store passes the store's fair-use budget. There are two budgets: the tools (search, compare, product context, fit, alternatives, cart insights, quotes and drafts) and the AI helpers (\`interpret\`, \`cart-drafts/from-intent\`), which have a tighter one. Other shoppers at the store are unaffected. \`details\` names the budget, the window and when it resets; wait \`Retry-After\` seconds and retry. Not counted against the monthly quota.
                A guest (a session with no shopper credential) and a signed-in customer have separate budgets. When a guest reaches a guest budget that is lower than the signed-in budget, the code is \`guest_limit_reached\` instead: \`details.scope\` is \`guest\`, \`details.signed_in_limit\` is the signed-in shopper's budget for the same bucket and window, and \`details.sign_in_raises_limit\` is \`true\`. A storefront shows its sign-in prompt for this code and retries after sign-in, or after \`Retry-After\` seconds. A signed-in customer at their budget, and a guest stopped by a per-address or per-store ceiling, or whose budget is not lower than the signed-in one, still get \`agent_rate_limited\`. Both codes carry the same headers.`,
                500: `Internal server error. A 5xx response never carries \`details\`.`,
            },
        });
    }
    /**
     * Request a return for an order
     * Lodges a return for one of the shopper's own orders — the action `getOrderStatus` lists as `request_return`
     * while the order is inside the store's return window. Omit `items` to return every line in full, or name
     * lines with `order_item_id` and a `quantity`. The store reviews the return and decides the refund; the shopper
     * is emailed that it was received. Requires the shopper's credential.
     * @returns any The return was lodged
     * @throws ApiError
     */
    public requestReturn({
        id,
        requestBody,
        xAuthToken,
        xExternalAuth,
        xIdpToken,
    }: {
        /**
         * The order.
         */
        id: string,
        requestBody: {
            reason_code: 'damaged' | 'defective' | 'wrong_item' | 'not_as_described' | 'wrong_size' | 'no_longer_needed' | 'arrived_late' | 'other';
            /**
             * Required when `reason_code` is `other`.
             */
            reason_description?: string;
            /**
             * Defaults to `full_refund`.
             */
            return_type?: 'full_refund' | 'partial_refund' | 'exchange' | 'store_credit';
            items?: Array<{
                order_item_id: string;
                quantity?: number;
                condition?: 'sellable' | 'damaged' | 'defective' | 'expired';
            }>;
        },
        /**
         * Customer session token from `POST /v1/auth/login` or `POST /v1/auth/verify-otp`. Provide exactly one of `x-auth-token`, `x-external-auth`, or `x-idp-token`.
         */
        xAuthToken?: string,
        /**
         * Bring-your-own-auth assertion identifying the customer. Provide exactly one of `x-auth-token`, `x-external-auth`, or `x-idp-token`.
         */
        xExternalAuth?: string,
        /**
         * A raw token from the store's own identity provider, verified by the store's configured Auth verifier. Provide exactly one of `x-auth-token`, `x-external-auth`, or `x-idp-token`.
         */
        xIdpToken?: string,
    }): CancelablePromise<{
        data: Record<string, any>;
        evidence: Array<Record<string, any>>;
        computed_at: string;
        currency?: string | null;
        environment: 'production' | 'sandbox';
    }> {
        return this.httpRequest.request({
            method: 'POST',
            url: '/v1/agent/orders/{id}/returns',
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
                401: `Authentication failed - invalid or missing API key`,
                402: `The store's subscription is not active, or the store is deactivated. Every API-keyed request for that store answers \`402\` with \`subscription_expired\` until the subscription is renewed.`,
                403: `Insufficient permissions for this key. A GC Connect key that was not granted the operation's scope (for example \`agent:read\` or \`orders:write\`) receives \`insufficient_scope\`, and the message names the scope. A request that needs a secret key (a publishable key on a write, whatever scopes it holds), or a marketplace operator key calling a single-store operation, receives \`forbidden\`. A store whose plan does not include the feature the route belongs to receives \`feature_not_available\`, whatever the key. A publishable key limited to the products that carry any of its tags receives \`out_of_scope\` for a product, variant, promotion, review or quote line outside its slice, and \`endpoint_not_allowed\` on a route that has no slice behaviour. A request that identifies a customer (\`x-auth-token\`, \`x-external-auth\` or \`x-idp-token\`) whose account has been closed receives \`account_closed\`.`,
                404: `Resource not found`,
                422: `The store has returns switched off (\`returns_disabled\`), or the order was not paid or was cancelled (\`order_not_paid\`).`,
                429: `Too many requests. Besides the two codes every endpoint can answer (\`rate_limited\`, \`quota_exceeded\`), the shopping assistant endpoints answer \`agent_rate_limited\` when one shopper (their sign-in or guest session, with their network address, at this store) or one network address at this store passes the store's fair-use budget. There are two budgets: the tools (search, compare, product context, fit, alternatives, cart insights, quotes and drafts) and the AI helpers (\`interpret\`, \`cart-drafts/from-intent\`), which have a tighter one. Other shoppers at the store are unaffected. \`details\` names the budget, the window and when it resets; wait \`Retry-After\` seconds and retry. Not counted against the monthly quota.
                A guest (a session with no shopper credential) and a signed-in customer have separate budgets. When a guest reaches a guest budget that is lower than the signed-in budget, the code is \`guest_limit_reached\` instead: \`details.scope\` is \`guest\`, \`details.signed_in_limit\` is the signed-in shopper's budget for the same bucket and window, and \`details.sign_in_raises_limit\` is \`true\`. A storefront shows its sign-in prompt for this code and retries after sign-in, or after \`Retry-After\` seconds. A signed-in customer at their budget, and a guest stopped by a per-address or per-store ceiling, or whose budget is not lower than the signed-in one, still get \`agent_rate_limited\`. Both codes carry the same headers.`,
                500: `Internal server error. A 5xx response never carries \`details\`.`,
            },
        });
    }
    /**
     * List the shopper's standing instructions
     * The shopper's standing instructions with this store, newest first, at most 50. Requires the shopper's credential and
     * personalization consent.
     * @returns any The standing instructions
     * @throws ApiError
     */
    public listMandates({
        xAuthToken,
        xExternalAuth,
        xIdpToken,
    }: {
        /**
         * Customer session token from `POST /v1/auth/login` or `POST /v1/auth/verify-otp`. Provide exactly one of `x-auth-token`, `x-external-auth`, or `x-idp-token`.
         */
        xAuthToken?: string,
        /**
         * Bring-your-own-auth assertion identifying the customer. Provide exactly one of `x-auth-token`, `x-external-auth`, or `x-idp-token`.
         */
        xExternalAuth?: string,
        /**
         * A raw token from the store's own identity provider, verified by the store's configured Auth verifier. Provide exactly one of `x-auth-token`, `x-external-auth`, or `x-idp-token`.
         */
        xIdpToken?: string,
    }): CancelablePromise<{
        data: {
            mandates?: Array<{
                id?: string;
                kind?: 'reorder' | 'price_drop' | 'back_in_stock';
                status?: 'active' | 'paused' | 'cancelled' | 'completed' | 'expired';
                /**
                 * Why it is no longer active: `cancelled_by_shopper`, `consent_revoked`, `fulfilled` or `expired`.
                 */
                status_reason?: string | null;
                product_id?: string;
                variant_id?: string;
                quantity?: number;
                max_unit_price?: number;
                currency?: string;
                interval_days?: number | null;
                max_triggers?: number;
                trigger_count?: number;
                shipping_address?: Record<string, any>;
                next_check_at?: string;
                last_triggered_at?: string | null;
                /**
                 * The checkout intent prepared the last time it fired.
                 */
                last_intent_id?: string | null;
                expires_at?: string;
                created_at?: string;
            }>;
        };
        evidence: Array<Record<string, any>>;
        computed_at: string;
        currency?: string | null;
        environment: 'production' | 'sandbox';
    }> {
        return this.httpRequest.request({
            method: 'GET',
            url: '/v1/agent/me/mandates',
            headers: {
                'x-auth-token': xAuthToken,
                'x-external-auth': xExternalAuth,
                'x-idp-token': xIdpToken,
            },
            errors: {
                400: `More than one shopper credential was sent`,
                401: `Authentication failed - invalid or missing API key`,
                402: `The store's subscription is not active, or the store is deactivated. Every API-keyed request for that store answers \`402\` with \`subscription_expired\` until the subscription is renewed.`,
                403: `Personalization consent has not been granted A shopper whose account has been closed receives \`account_closed\`.`,
                429: `Too many requests. Besides the two codes every endpoint can answer (\`rate_limited\`, \`quota_exceeded\`), the shopping assistant endpoints answer \`agent_rate_limited\` when one shopper (their sign-in or guest session, with their network address, at this store) or one network address at this store passes the store's fair-use budget. There are two budgets: the tools (search, compare, product context, fit, alternatives, cart insights, quotes and drafts) and the AI helpers (\`interpret\`, \`cart-drafts/from-intent\`), which have a tighter one. Other shoppers at the store are unaffected. \`details\` names the budget, the window and when it resets; wait \`Retry-After\` seconds and retry. Not counted against the monthly quota.
                A guest (a session with no shopper credential) and a signed-in customer have separate budgets. When a guest reaches a guest budget that is lower than the signed-in budget, the code is \`guest_limit_reached\` instead: \`details.scope\` is \`guest\`, \`details.signed_in_limit\` is the signed-in shopper's budget for the same bucket and window, and \`details.sign_in_raises_limit\` is \`true\`. A storefront shows its sign-in prompt for this code and retries after sign-in, or after \`Retry-After\` seconds. A signed-in customer at their budget, and a guest stopped by a per-address or per-store ceiling, or whose budget is not lower than the signed-in one, still get \`agent_rate_limited\`. Both codes carry the same headers.`,
                500: `Internal server error. A 5xx response never carries \`details\`.`,
            },
        });
    }
    /**
     * Create a standing instruction
     * Leaves a standing instruction for the shopper, bounded on every side: reorder an item every `interval_days`
     * (7–365, at most 12 times), or watch for it to come back in stock (`back_in_stock`) or to reach a price (`price_drop`) —
     * always at or below `max_unit_price` per unit. When the condition holds, Galactic Core prepares a hosted checkout
     * intent for the shopper, sends the `agent.mandate.triggered` webhook event with its confirmation link, and emails the
     * shopper that link under the store's own name. The shopper confirms; nothing is paid without them, and a prepared
     * checkout stays open for 48 hours. Requires the shopper's credential and personalization consent. A shopper can keep
     * at most 10 with one store; a mandate pauses if consent is withdrawn.
     * @returns any The standing instruction was created
     * @throws ApiError
     */
    public createMandate({
        requestBody,
        xAuthToken,
        xExternalAuth,
        xIdpToken,
    }: {
        requestBody: {
            kind: 'reorder' | 'price_drop' | 'back_in_stock';
            variant_id: string;
            /**
             * Defaults to 1.
             */
            quantity?: number;
            /**
             * The most the shopper will pay per unit, in the store's currency.
             */
            max_unit_price: number;
            /**
             * Required for `reorder`; not allowed otherwise.
             */
            interval_days?: number;
            /**
             * `reorder` only: how many times it may fire. Defaults to 1.
             */
            max_triggers?: number;
            /**
             * Defaults to 180.
             */
            expires_in_days?: number;
            /**
             * Where to deliver: `line1` (or `latitude`/`longitude`) and `country` are required.
             */
            shipping_address: {
                name?: string;
                line1?: string;
                line2?: string;
                city?: string;
                state?: string;
                postal_code?: string;
                country?: string;
            };
        },
        /**
         * Customer session token from `POST /v1/auth/login` or `POST /v1/auth/verify-otp`. Provide exactly one of `x-auth-token`, `x-external-auth`, or `x-idp-token`.
         */
        xAuthToken?: string,
        /**
         * Bring-your-own-auth assertion identifying the customer. Provide exactly one of `x-auth-token`, `x-external-auth`, or `x-idp-token`.
         */
        xExternalAuth?: string,
        /**
         * A raw token from the store's own identity provider, verified by the store's configured Auth verifier. Provide exactly one of `x-auth-token`, `x-external-auth`, or `x-idp-token`.
         */
        xIdpToken?: string,
    }): CancelablePromise<{
        data: {
            id?: string;
            kind?: 'reorder' | 'price_drop' | 'back_in_stock';
            status?: 'active' | 'paused' | 'cancelled' | 'completed' | 'expired';
            /**
             * Why it is no longer active: `cancelled_by_shopper`, `consent_revoked`, `fulfilled` or `expired`.
             */
            status_reason?: string | null;
            product_id?: string;
            variant_id?: string;
            quantity?: number;
            max_unit_price?: number;
            currency?: string;
            interval_days?: number | null;
            max_triggers?: number;
            trigger_count?: number;
            shipping_address?: Record<string, any>;
            next_check_at?: string;
            last_triggered_at?: string | null;
            /**
             * The checkout intent prepared the last time it fired.
             */
            last_intent_id?: string | null;
            expires_at?: string;
            created_at?: string;
        };
        evidence: Array<Record<string, any>>;
        computed_at: string;
        currency?: string | null;
        environment: 'production' | 'sandbox';
    }> {
        return this.httpRequest.request({
            method: 'POST',
            url: '/v1/agent/me/mandates',
            headers: {
                'x-auth-token': xAuthToken,
                'x-external-auth': xExternalAuth,
                'x-idp-token': xIdpToken,
            },
            body: requestBody,
            mediaType: 'application/json',
            errors: {
                400: `A bound was not met`,
                401: `Authentication failed - invalid or missing API key`,
                402: `The store's subscription is not active, or the store is deactivated. Every API-keyed request for that store answers \`402\` with \`subscription_expired\` until the subscription is renewed.`,
                403: `Personalization consent has not been granted A shopper whose account has been closed receives \`account_closed\`.`,
                404: `Resource not found`,
                409: `\`mandate_limit\` (10 already) or \`shipping_not_deliverable\``,
                429: `Too many requests. Besides the two codes every endpoint can answer (\`rate_limited\`, \`quota_exceeded\`), the shopping assistant endpoints answer \`agent_rate_limited\` when one shopper (their sign-in or guest session, with their network address, at this store) or one network address at this store passes the store's fair-use budget. There are two budgets: the tools (search, compare, product context, fit, alternatives, cart insights, quotes and drafts) and the AI helpers (\`interpret\`, \`cart-drafts/from-intent\`), which have a tighter one. Other shoppers at the store are unaffected. \`details\` names the budget, the window and when it resets; wait \`Retry-After\` seconds and retry. Not counted against the monthly quota.
                A guest (a session with no shopper credential) and a signed-in customer have separate budgets. When a guest reaches a guest budget that is lower than the signed-in budget, the code is \`guest_limit_reached\` instead: \`details.scope\` is \`guest\`, \`details.signed_in_limit\` is the signed-in shopper's budget for the same bucket and window, and \`details.sign_in_raises_limit\` is \`true\`. A storefront shows its sign-in prompt for this code and retries after sign-in, or after \`Retry-After\` seconds. A signed-in customer at their budget, and a guest stopped by a per-address or per-store ceiling, or whose budget is not lower than the signed-in one, still get \`agent_rate_limited\`. Both codes carry the same headers.`,
                500: `Internal server error. A 5xx response never carries \`details\`.`,
            },
        });
    }
    /**
     * Cancel a standing instruction
     * Cancels one of the shopper's standing instructions. A checkout it already prepared is unaffected and expires
     * unless the shopper confirms it. Requires the shopper's credential.
     * @returns any Cancelled
     * @throws ApiError
     */
    public cancelMandate({
        id,
        xAuthToken,
        xExternalAuth,
        xIdpToken,
    }: {
        /**
         * The standing instruction.
         */
        id: string,
        /**
         * Customer session token from `POST /v1/auth/login` or `POST /v1/auth/verify-otp`. Provide exactly one of `x-auth-token`, `x-external-auth`, or `x-idp-token`.
         */
        xAuthToken?: string,
        /**
         * Bring-your-own-auth assertion identifying the customer. Provide exactly one of `x-auth-token`, `x-external-auth`, or `x-idp-token`.
         */
        xExternalAuth?: string,
        /**
         * A raw token from the store's own identity provider, verified by the store's configured Auth verifier. Provide exactly one of `x-auth-token`, `x-external-auth`, or `x-idp-token`.
         */
        xIdpToken?: string,
    }): CancelablePromise<{
        data: {
            id?: string;
            kind?: 'reorder' | 'price_drop' | 'back_in_stock';
            status?: 'active' | 'paused' | 'cancelled' | 'completed' | 'expired';
            /**
             * Why it is no longer active: `cancelled_by_shopper`, `consent_revoked`, `fulfilled` or `expired`.
             */
            status_reason?: string | null;
            product_id?: string;
            variant_id?: string;
            quantity?: number;
            max_unit_price?: number;
            currency?: string;
            interval_days?: number | null;
            max_triggers?: number;
            trigger_count?: number;
            shipping_address?: Record<string, any>;
            next_check_at?: string;
            last_triggered_at?: string | null;
            /**
             * The checkout intent prepared the last time it fired.
             */
            last_intent_id?: string | null;
            expires_at?: string;
            created_at?: string;
        };
        evidence: Array<Record<string, any>>;
        computed_at: string;
        currency?: string | null;
        environment: 'production' | 'sandbox';
    }> {
        return this.httpRequest.request({
            method: 'POST',
            url: '/v1/agent/me/mandates/{id}/cancel',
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
                401: `Authentication failed - invalid or missing API key`,
                402: `The store's subscription is not active, or the store is deactivated. Every API-keyed request for that store answers \`402\` with \`subscription_expired\` until the subscription is renewed.`,
                403: `Insufficient permissions for this key. A GC Connect key that was not granted the operation's scope (for example \`agent:read\` or \`orders:write\`) receives \`insufficient_scope\`, and the message names the scope. A request that needs a secret key (a publishable key on a write, whatever scopes it holds), or a marketplace operator key calling a single-store operation, receives \`forbidden\`. A store whose plan does not include the feature the route belongs to receives \`feature_not_available\`, whatever the key. A publishable key limited to the products that carry any of its tags receives \`out_of_scope\` for a product, variant, promotion, review or quote line outside its slice, and \`endpoint_not_allowed\` on a route that has no slice behaviour. A request that identifies a customer (\`x-auth-token\`, \`x-external-auth\` or \`x-idp-token\`) whose account has been closed receives \`account_closed\`.`,
                404: `Resource not found`,
                409: `Not active (already cancelled, completed or expired)`,
                429: `Too many requests. Besides the two codes every endpoint can answer (\`rate_limited\`, \`quota_exceeded\`), the shopping assistant endpoints answer \`agent_rate_limited\` when one shopper (their sign-in or guest session, with their network address, at this store) or one network address at this store passes the store's fair-use budget. There are two budgets: the tools (search, compare, product context, fit, alternatives, cart insights, quotes and drafts) and the AI helpers (\`interpret\`, \`cart-drafts/from-intent\`), which have a tighter one. Other shoppers at the store are unaffected. \`details\` names the budget, the window and when it resets; wait \`Retry-After\` seconds and retry. Not counted against the monthly quota.
                A guest (a session with no shopper credential) and a signed-in customer have separate budgets. When a guest reaches a guest budget that is lower than the signed-in budget, the code is \`guest_limit_reached\` instead: \`details.scope\` is \`guest\`, \`details.signed_in_limit\` is the signed-in shopper's budget for the same bucket and window, and \`details.sign_in_raises_limit\` is \`true\`. A storefront shows its sign-in prompt for this code and retries after sign-in, or after \`Retry-After\` seconds. A signed-in customer at their budget, and a guest stopped by a per-address or per-store ceiling, or whose budget is not lower than the signed-in one, still get \`agent_rate_limited\`. Both codes carry the same headers.`,
                500: `Internal server error. A 5xx response never carries \`details\`.`,
            },
        });
    }
    /**
     * Subscribe & Save offers on a product
     * The Subscribe & Save offers that cover a product: each offer's label, the delivery intervals it allows,
     * its discount, any different discount on the first delivery, the minimum number of deliveries, the yearly
     * skip limit and whether shipping is free. The list is empty when the store offers none.
     *
     * With `variant_id`, each offer also carries `per_delivery`: the price of one delivery of that variant
     * (times `quantity`) for the first delivery and for every later one, worked out from the variant's live
     * catalogue price. These prices cover the items only; shipping and tax are added at checkout. Without
     * `variant_id`, `per_delivery` is null.
     *
     * A subscription is started with `POST /v1/agent/me/shopper-subscriptions`.
     * @returns any The offers
     * @throws ApiError
     */
    public getSubscribeSaveOffersForProduct({
        id,
        variantId,
        quantity = 1,
    }: {
        /**
         * The product.
         */
        id: string,
        /**
         * A variant of the product. When given, `per_delivery` is filled in.
         */
        variantId?: string,
        /**
         * Units of the variant in each delivery.
         */
        quantity?: number,
    }): CancelablePromise<{
        data: {
            product_id?: string;
            variant_id?: string | null;
            offers?: Array<(SubscribeSaveOffer & {
                /**
                 * The price of one delivery of the variant under this offer; null without `variant_id`.
                 */
                per_delivery?: any | null;
            })>;
        };
        evidence: Array<Record<string, any>>;
        computed_at: string;
        currency?: string | null;
        environment: 'production' | 'sandbox';
    }> {
        return this.httpRequest.request({
            method: 'GET',
            url: '/v1/agent/products/{id}/subscribe-save',
            path: {
                'id': id,
            },
            query: {
                'variant_id': variantId,
                'quantity': quantity,
            },
            errors: {
                400: `Invalid request - malformed data or missing required fields`,
                401: `Authentication failed - invalid or missing API key`,
                402: `The store's subscription is not active, or the store is deactivated. Every API-keyed request for that store answers \`402\` with \`subscription_expired\` until the subscription is renewed.`,
                403: `Insufficient permissions for this key. A GC Connect key that was not granted the operation's scope (for example \`agent:read\` or \`orders:write\`) receives \`insufficient_scope\`, and the message names the scope. A request that needs a secret key (a publishable key on a write, whatever scopes it holds), or a marketplace operator key calling a single-store operation, receives \`forbidden\`. A store whose plan does not include the feature the route belongs to receives \`feature_not_available\`, whatever the key. A publishable key limited to the products that carry any of its tags receives \`out_of_scope\` for a product, variant, promotion, review or quote line outside its slice, and \`endpoint_not_allowed\` on a route that has no slice behaviour.`,
                404: `Resource not found`,
                429: `Too many requests. Besides the two codes every endpoint can answer (\`rate_limited\`, \`quota_exceeded\`), the shopping assistant endpoints answer \`agent_rate_limited\` when one shopper (their sign-in or guest session, with their network address, at this store) or one network address at this store passes the store's fair-use budget. There are two budgets: the tools (search, compare, product context, fit, alternatives, cart insights, quotes and drafts) and the AI helpers (\`interpret\`, \`cart-drafts/from-intent\`), which have a tighter one. Other shoppers at the store are unaffected. \`details\` names the budget, the window and when it resets; wait \`Retry-After\` seconds and retry. Not counted against the monthly quota.
                A guest (a session with no shopper credential) and a signed-in customer have separate budgets. When a guest reaches a guest budget that is lower than the signed-in budget, the code is \`guest_limit_reached\` instead: \`details.scope\` is \`guest\`, \`details.signed_in_limit\` is the signed-in shopper's budget for the same bucket and window, and \`details.sign_in_raises_limit\` is \`true\`. A storefront shows its sign-in prompt for this code and retries after sign-in, or after \`Retry-After\` seconds. A signed-in customer at their budget, and a guest stopped by a per-address or per-store ceiling, or whose budget is not lower than the signed-in one, still get \`agent_rate_limited\`. Both codes carry the same headers.`,
                500: `Internal server error. A 5xx response never carries \`details\`.`,
            },
        });
    }
    /**
     * List the shopper's assistant conversations
     * The storefront shopping assistant's saved conversations of the caller, most recently active first. The caller is a
     * signed-in shopper (exactly one of `x-auth-token`, `x-external-auth`, `x-idp-token`) or, when the store allows
     * guests, a guest session (`x-session-id`). A shopper credential wins when both are sent. Only conversations in the
     * API key's environment are returned.
     *
     * The store's choices are published in `GET /v1/store/info` as `store.shopping_assistant`. While the assistant is
     * off the call answers `403 shopping_assistant_disabled`; while conversations are not saved, `403 history_disabled`;
     * a guest session while guests are not allowed, `403 guests_not_allowed`. Limited to 120 reads a minute per
     * address and store, in addition to the standard limits.
     * @returns any A page of conversations
     * @throws ApiError
     */
    public listAssistantConversations({
        xAuthToken,
        xExternalAuth,
        xIdpToken,
        xSessionId,
        limit = 20,
        cursor,
    }: {
        /**
         * Customer session token from `POST /v1/auth/login` or `POST /v1/auth/verify-otp`. At most one of `x-auth-token`, `x-external-auth`, or `x-idp-token`.
         */
        xAuthToken?: string,
        /**
         * Bring-your-own-auth assertion identifying the customer. At most one of `x-auth-token`, `x-external-auth`, or `x-idp-token`.
         */
        xExternalAuth?: string,
        /**
         * A raw token from the store's own identity provider, verified by the store's configured Auth verifier. At most one of `x-auth-token`, `x-external-auth`, or `x-idp-token`.
         */
        xIdpToken?: string,
        /**
         * The guest session, when no shopper credential is sent. Accepted only when the store allows guests.
         */
        xSessionId?: string,
        limit?: number,
        /**
         * `next_cursor` from the previous page.
         */
        cursor?: string,
    }): CancelablePromise<{
        data: {
            conversations: Array<{
                id: string;
                /**
                 * The title given at creation, else the start of the first user turn; null until then.
                 */
                title: string | null;
                created_at: string;
                /**
                 * When the last turn was added. Retention is counted from here.
                 */
                updated_at: string;
                turn_count: number;
            }>;
            /**
             * Pass as `cursor` for the next page; null on the last page.
             */
            next_cursor: string | null;
        };
        evidence: Array<{
            source?: string;
            field?: string;
        }>;
        computed_at: string;
        currency?: null;
        environment: 'production' | 'sandbox';
    }> {
        return this.httpRequest.request({
            method: 'GET',
            url: '/v1/agent/me/conversations',
            headers: {
                'x-auth-token': xAuthToken,
                'x-external-auth': xExternalAuth,
                'x-idp-token': xIdpToken,
                'x-session-id': xSessionId,
            },
            query: {
                'limit': limit,
                'cursor': cursor,
            },
            errors: {
                400: `Invalid request - malformed data or missing required fields`,
                401: `Authentication failed - invalid or missing API key`,
                403: `The store's assistant settings refuse the call (\`shopping_assistant_disabled\`, \`history_disabled\`, \`guests_not_allowed\`), or a connected app lacks the \`agent:read\` or \`agent:write\` scope (\`insufficient_scope\`). A shopper whose account has been closed receives \`account_closed\`.`,
                429: `Too many requests. Besides the two codes every endpoint can answer (\`rate_limited\`, \`quota_exceeded\`), the shopping assistant endpoints answer \`agent_rate_limited\` when one shopper (their sign-in or guest session, with their network address, at this store) or one network address at this store passes the store's fair-use budget. There are two budgets: the tools (search, compare, product context, fit, alternatives, cart insights, quotes and drafts) and the AI helpers (\`interpret\`, \`cart-drafts/from-intent\`), which have a tighter one. Other shoppers at the store are unaffected. \`details\` names the budget, the window and when it resets; wait \`Retry-After\` seconds and retry. Not counted against the monthly quota.
                A guest (a session with no shopper credential) and a signed-in customer have separate budgets. When a guest reaches a guest budget that is lower than the signed-in budget, the code is \`guest_limit_reached\` instead: \`details.scope\` is \`guest\`, \`details.signed_in_limit\` is the signed-in shopper's budget for the same bucket and window, and \`details.sign_in_raises_limit\` is \`true\`. A storefront shows its sign-in prompt for this code and retries after sign-in, or after \`Retry-After\` seconds. A signed-in customer at their budget, and a guest stopped by a per-address or per-store ceiling, or whose budget is not lower than the signed-in one, still get \`agent_rate_limited\`. Both codes carry the same headers.`,
                500: `Internal server error. A 5xx response never carries \`details\`.`,
            },
        });
    }
    /**
     * Start an assistant conversation
     * Starts a saved conversation for the caller (a signed-in shopper or, when the store allows guests, a guest session).
     * A shopper keeps at most 50 conversations and a guest session 10; starting one more deletes the least recently
     * active. Limited to 60 writes a minute per address and store.
     * @returns any The conversation
     * @throws ApiError
     */
    public createAssistantConversation({
        xAuthToken,
        xExternalAuth,
        xIdpToken,
        xSessionId,
        requestBody,
    }: {
        /**
         * Customer session token from `POST /v1/auth/login` or `POST /v1/auth/verify-otp`. At most one of `x-auth-token`, `x-external-auth`, or `x-idp-token`.
         */
        xAuthToken?: string,
        /**
         * Bring-your-own-auth assertion identifying the customer. At most one of `x-auth-token`, `x-external-auth`, or `x-idp-token`.
         */
        xExternalAuth?: string,
        /**
         * A raw token from the store's own identity provider, verified by the store's configured Auth verifier. At most one of `x-auth-token`, `x-external-auth`, or `x-idp-token`.
         */
        xIdpToken?: string,
        /**
         * The guest session, when no shopper credential is sent. Accepted only when the store allows guests.
         */
        xSessionId?: string,
        requestBody?: {
            /**
             * Optional. Without it, the title is the start of the first user turn.
             */
            title?: string;
        },
    }): CancelablePromise<{
        data: {
            id: string;
            /**
             * The title given at creation, else the start of the first user turn; null until then.
             */
            title: string | null;
            created_at: string;
            /**
             * When the last turn was added. Retention is counted from here.
             */
            updated_at: string;
            turn_count: number;
        };
        evidence: Array<{
            source?: string;
            field?: string;
        }>;
        computed_at: string;
        currency?: null;
        environment: 'production' | 'sandbox';
    }> {
        return this.httpRequest.request({
            method: 'POST',
            url: '/v1/agent/me/conversations',
            headers: {
                'x-auth-token': xAuthToken,
                'x-external-auth': xExternalAuth,
                'x-idp-token': xIdpToken,
                'x-session-id': xSessionId,
            },
            body: requestBody,
            mediaType: 'application/json',
            errors: {
                400: `Invalid request - malformed data or missing required fields`,
                401: `Authentication failed - invalid or missing API key`,
                403: `The store's assistant settings refuse the call (\`shopping_assistant_disabled\`, \`history_disabled\`, \`guests_not_allowed\`), or a connected app lacks the \`agent:read\` or \`agent:write\` scope (\`insufficient_scope\`). A shopper whose account has been closed receives \`account_closed\`.`,
                429: `Too many requests. Besides the two codes every endpoint can answer (\`rate_limited\`, \`quota_exceeded\`), the shopping assistant endpoints answer \`agent_rate_limited\` when one shopper (their sign-in or guest session, with their network address, at this store) or one network address at this store passes the store's fair-use budget. There are two budgets: the tools (search, compare, product context, fit, alternatives, cart insights, quotes and drafts) and the AI helpers (\`interpret\`, \`cart-drafts/from-intent\`), which have a tighter one. Other shoppers at the store are unaffected. \`details\` names the budget, the window and when it resets; wait \`Retry-After\` seconds and retry. Not counted against the monthly quota.
                A guest (a session with no shopper credential) and a signed-in customer have separate budgets. When a guest reaches a guest budget that is lower than the signed-in budget, the code is \`guest_limit_reached\` instead: \`details.scope\` is \`guest\`, \`details.signed_in_limit\` is the signed-in shopper's budget for the same bucket and window, and \`details.sign_in_raises_limit\` is \`true\`. A storefront shows its sign-in prompt for this code and retries after sign-in, or after \`Retry-After\` seconds. A signed-in customer at their budget, and a guest stopped by a per-address or per-store ceiling, or whose budget is not lower than the signed-in one, still get \`agent_rate_limited\`. Both codes carry the same headers.`,
                500: `Internal server error. A 5xx response never carries \`details\`.`,
            },
        });
    }
    /**
     * Delete all of the shopper's assistant conversations
     * Deletes every saved conversation of the caller (signed-in shopper or guest session) in the API key's environment.
     * Never refused by the store's assistant settings: a shopper can always delete their own conversations.
     * @returns any How many were deleted
     * @throws ApiError
     */
    public deleteAllAssistantConversations({
        xAuthToken,
        xExternalAuth,
        xIdpToken,
        xSessionId,
    }: {
        /**
         * Customer session token from `POST /v1/auth/login` or `POST /v1/auth/verify-otp`. At most one of `x-auth-token`, `x-external-auth`, or `x-idp-token`.
         */
        xAuthToken?: string,
        /**
         * Bring-your-own-auth assertion identifying the customer. At most one of `x-auth-token`, `x-external-auth`, or `x-idp-token`.
         */
        xExternalAuth?: string,
        /**
         * A raw token from the store's own identity provider, verified by the store's configured Auth verifier. At most one of `x-auth-token`, `x-external-auth`, or `x-idp-token`.
         */
        xIdpToken?: string,
        /**
         * The guest session, when no shopper credential is sent. Accepted only when the store allows guests.
         */
        xSessionId?: string,
    }): CancelablePromise<{
        data: {
            deleted: number;
        };
        evidence: Array<{
            source?: string;
            field?: string;
        }>;
        computed_at: string;
        currency?: null;
        environment: 'production' | 'sandbox';
    }> {
        return this.httpRequest.request({
            method: 'DELETE',
            url: '/v1/agent/me/conversations',
            headers: {
                'x-auth-token': xAuthToken,
                'x-external-auth': xExternalAuth,
                'x-idp-token': xIdpToken,
                'x-session-id': xSessionId,
            },
            errors: {
                400: `Invalid request - malformed data or missing required fields`,
                401: `Authentication failed - invalid or missing API key`,
                403: `Insufficient permissions for this key. A GC Connect key that was not granted the operation's scope (for example \`agent:read\` or \`orders:write\`) receives \`insufficient_scope\`, and the message names the scope. A request that needs a secret key (a publishable key on a write, whatever scopes it holds), or a marketplace operator key calling a single-store operation, receives \`forbidden\`. A store whose plan does not include the feature the route belongs to receives \`feature_not_available\`, whatever the key. A publishable key limited to the products that carry any of its tags receives \`out_of_scope\` for a product, variant, promotion, review or quote line outside its slice, and \`endpoint_not_allowed\` on a route that has no slice behaviour.`,
                429: `Too many requests. Besides the two codes every endpoint can answer (\`rate_limited\`, \`quota_exceeded\`), the shopping assistant endpoints answer \`agent_rate_limited\` when one shopper (their sign-in or guest session, with their network address, at this store) or one network address at this store passes the store's fair-use budget. There are two budgets: the tools (search, compare, product context, fit, alternatives, cart insights, quotes and drafts) and the AI helpers (\`interpret\`, \`cart-drafts/from-intent\`), which have a tighter one. Other shoppers at the store are unaffected. \`details\` names the budget, the window and when it resets; wait \`Retry-After\` seconds and retry. Not counted against the monthly quota.
                A guest (a session with no shopper credential) and a signed-in customer have separate budgets. When a guest reaches a guest budget that is lower than the signed-in budget, the code is \`guest_limit_reached\` instead: \`details.scope\` is \`guest\`, \`details.signed_in_limit\` is the signed-in shopper's budget for the same bucket and window, and \`details.sign_in_raises_limit\` is \`true\`. A storefront shows its sign-in prompt for this code and retries after sign-in, or after \`Retry-After\` seconds. A signed-in customer at their budget, and a guest stopped by a per-address or per-store ceiling, or whose budget is not lower than the signed-in one, still get \`agent_rate_limited\`. Both codes carry the same headers.`,
                500: `Internal server error. A 5xx response never carries \`details\`.`,
            },
        });
    }
    /**
     * Move a guest's conversations to the shopper who signed in
     * Call once after a guest signs in, with the new shopper credential **and** the guest's `x-session-id`. Every saved
     * conversation of that guest session (same store and environment) becomes the shopper's, and the guest session no
     * longer reaches it. The shopper's 50-conversation limit then applies (`pruned` counts any deleted to keep it). The
     * same shape as moving a guest cart with `POST /v1/cart/merge`. Calling it again moves nothing.
     * @returns any What moved
     * @throws ApiError
     */
    public adoptGuestAssistantConversations({
        xSessionId,
        xAuthToken,
        xExternalAuth,
        xIdpToken,
    }: {
        /**
         * The guest session whose conversations move to the shopper.
         */
        xSessionId: string,
        /**
         * The signed-in shopper. Exactly one of `x-auth-token`, `x-external-auth`, or `x-idp-token` is required.
         */
        xAuthToken?: string,
        /**
         * Bring-your-own-auth assertion identifying the shopper. Exactly one of `x-auth-token`, `x-external-auth`, or `x-idp-token` is required.
         */
        xExternalAuth?: string,
        /**
         * A raw token from the store's own identity provider. Exactly one of `x-auth-token`, `x-external-auth`, or `x-idp-token` is required.
         */
        xIdpToken?: string,
    }): CancelablePromise<{
        data: {
            adopted: number;
            pruned: number;
        };
        evidence: Array<{
            source?: string;
            field?: string;
        }>;
        computed_at: string;
        currency?: null;
        environment: 'production' | 'sandbox';
    }> {
        return this.httpRequest.request({
            method: 'POST',
            url: '/v1/agent/me/conversations/adopt',
            headers: {
                'x-auth-token': xAuthToken,
                'x-external-auth': xExternalAuth,
                'x-idp-token': xIdpToken,
                'x-session-id': xSessionId,
            },
            errors: {
                400: `Invalid request - malformed data or missing required fields`,
                401: `Authentication failed - invalid or missing API key`,
                403: `The store's assistant settings refuse the call (\`shopping_assistant_disabled\`, \`history_disabled\`, \`guests_not_allowed\`), or a connected app lacks the \`agent:read\` or \`agent:write\` scope (\`insufficient_scope\`). A shopper whose account has been closed receives \`account_closed\`.`,
                429: `Too many requests. Besides the two codes every endpoint can answer (\`rate_limited\`, \`quota_exceeded\`), the shopping assistant endpoints answer \`agent_rate_limited\` when one shopper (their sign-in or guest session, with their network address, at this store) or one network address at this store passes the store's fair-use budget. There are two budgets: the tools (search, compare, product context, fit, alternatives, cart insights, quotes and drafts) and the AI helpers (\`interpret\`, \`cart-drafts/from-intent\`), which have a tighter one. Other shoppers at the store are unaffected. \`details\` names the budget, the window and when it resets; wait \`Retry-After\` seconds and retry. Not counted against the monthly quota.
                A guest (a session with no shopper credential) and a signed-in customer have separate budgets. When a guest reaches a guest budget that is lower than the signed-in budget, the code is \`guest_limit_reached\` instead: \`details.scope\` is \`guest\`, \`details.signed_in_limit\` is the signed-in shopper's budget for the same bucket and window, and \`details.sign_in_raises_limit\` is \`true\`. A storefront shows its sign-in prompt for this code and retries after sign-in, or after \`Retry-After\` seconds. A signed-in customer at their budget, and a guest stopped by a per-address or per-store ceiling, or whose budget is not lower than the signed-in one, still get \`agent_rate_limited\`. Both codes carry the same headers.`,
                500: `Internal server error. A 5xx response never carries \`details\`.`,
            },
        });
    }
    /**
     * Get an assistant conversation with its turns
     * One of the caller's saved conversations and every turn in order. A conversation that does not exist and one that
     * belongs to someone else both answer `404 not_found`. Money in a turn's results is in major units, as the
     * storefront showed it.
     * @returns any The conversation
     * @throws ApiError
     */
    public getAssistantConversation({
        id,
        xAuthToken,
        xExternalAuth,
        xIdpToken,
        xSessionId,
    }: {
        id: string,
        /**
         * Customer session token from `POST /v1/auth/login` or `POST /v1/auth/verify-otp`. At most one of `x-auth-token`, `x-external-auth`, or `x-idp-token`.
         */
        xAuthToken?: string,
        /**
         * Bring-your-own-auth assertion identifying the customer. At most one of `x-auth-token`, `x-external-auth`, or `x-idp-token`.
         */
        xExternalAuth?: string,
        /**
         * A raw token from the store's own identity provider, verified by the store's configured Auth verifier. At most one of `x-auth-token`, `x-external-auth`, or `x-idp-token`.
         */
        xIdpToken?: string,
        /**
         * The guest session, when no shopper credential is sent. Accepted only when the store allows guests.
         */
        xSessionId?: string,
    }): CancelablePromise<{
        data: {
            id: string;
            title: string | null;
            created_at: string;
            updated_at: string;
            turn_count: number;
            turns: Array<{
                seq: number;
                role: 'user' | 'assistant';
                text: string;
                at: string;
                results: Array<{
                    product_id: string;
                    variant_id?: string | null;
                    name: string;
                    /**
                     * The price shown, in major units (12.50).
                     */
                    price?: number | null;
                    /**
                     * The price before a discount, in major units, when one was shown.
                     */
                    list_price?: number | null;
                    currency?: string | null;
                    /**
                     * An https URL.
                     */
                    thumbnail_url?: string | null;
                    in_stock?: boolean | null;
                }>;
                unresolved: Array<string>;
                /**
                 * A cart draft (`/v1/agent/cart-drafts/{id}`) the turn offered.
                 */
                draft_id: string | null;
            }>;
        };
        evidence: Array<{
            source?: string;
            field?: string;
        }>;
        computed_at: string;
        currency?: null;
        environment: 'production' | 'sandbox';
    }> {
        return this.httpRequest.request({
            method: 'GET',
            url: '/v1/agent/me/conversations/{id}',
            path: {
                'id': id,
            },
            headers: {
                'x-auth-token': xAuthToken,
                'x-external-auth': xExternalAuth,
                'x-idp-token': xIdpToken,
                'x-session-id': xSessionId,
            },
            errors: {
                400: `Invalid request - malformed data or missing required fields`,
                401: `Authentication failed - invalid or missing API key`,
                403: `The store's assistant settings refuse the call (\`shopping_assistant_disabled\`, \`history_disabled\`, \`guests_not_allowed\`), or a connected app lacks the \`agent:read\` or \`agent:write\` scope (\`insufficient_scope\`). A shopper whose account has been closed receives \`account_closed\`.`,
                404: `Resource not found`,
                429: `Too many requests. Besides the two codes every endpoint can answer (\`rate_limited\`, \`quota_exceeded\`), the shopping assistant endpoints answer \`agent_rate_limited\` when one shopper (their sign-in or guest session, with their network address, at this store) or one network address at this store passes the store's fair-use budget. There are two budgets: the tools (search, compare, product context, fit, alternatives, cart insights, quotes and drafts) and the AI helpers (\`interpret\`, \`cart-drafts/from-intent\`), which have a tighter one. Other shoppers at the store are unaffected. \`details\` names the budget, the window and when it resets; wait \`Retry-After\` seconds and retry. Not counted against the monthly quota.
                A guest (a session with no shopper credential) and a signed-in customer have separate budgets. When a guest reaches a guest budget that is lower than the signed-in budget, the code is \`guest_limit_reached\` instead: \`details.scope\` is \`guest\`, \`details.signed_in_limit\` is the signed-in shopper's budget for the same bucket and window, and \`details.sign_in_raises_limit\` is \`true\`. A storefront shows its sign-in prompt for this code and retries after sign-in, or after \`Retry-After\` seconds. A signed-in customer at their budget, and a guest stopped by a per-address or per-store ceiling, or whose budget is not lower than the signed-in one, still get \`agent_rate_limited\`. Both codes carry the same headers.`,
                500: `Internal server error. A 5xx response never carries \`details\`.`,
            },
        });
    }
    /**
     * Delete an assistant conversation
     * Deletes one of the caller's conversations and its turns. Never refused by the store's assistant settings. Someone
     * else's conversation answers `404 not_found`.
     * @returns any Deleted
     * @throws ApiError
     */
    public deleteAssistantConversation({
        id,
        xAuthToken,
        xExternalAuth,
        xIdpToken,
        xSessionId,
    }: {
        id: string,
        /**
         * Customer session token from `POST /v1/auth/login` or `POST /v1/auth/verify-otp`. At most one of `x-auth-token`, `x-external-auth`, or `x-idp-token`.
         */
        xAuthToken?: string,
        /**
         * Bring-your-own-auth assertion identifying the customer. At most one of `x-auth-token`, `x-external-auth`, or `x-idp-token`.
         */
        xExternalAuth?: string,
        /**
         * A raw token from the store's own identity provider, verified by the store's configured Auth verifier. At most one of `x-auth-token`, `x-external-auth`, or `x-idp-token`.
         */
        xIdpToken?: string,
        /**
         * The guest session, when no shopper credential is sent. Accepted only when the store allows guests.
         */
        xSessionId?: string,
    }): CancelablePromise<{
        data: {
            id: string;
            deleted: boolean;
        };
        evidence: Array<{
            source?: string;
            field?: string;
        }>;
        computed_at: string;
        currency?: null;
        environment: 'production' | 'sandbox';
    }> {
        return this.httpRequest.request({
            method: 'DELETE',
            url: '/v1/agent/me/conversations/{id}',
            path: {
                'id': id,
            },
            headers: {
                'x-auth-token': xAuthToken,
                'x-external-auth': xExternalAuth,
                'x-idp-token': xIdpToken,
                'x-session-id': xSessionId,
            },
            errors: {
                400: `Invalid request - malformed data or missing required fields`,
                401: `Authentication failed - invalid or missing API key`,
                403: `Insufficient permissions for this key. A GC Connect key that was not granted the operation's scope (for example \`agent:read\` or \`orders:write\`) receives \`insufficient_scope\`, and the message names the scope. A request that needs a secret key (a publishable key on a write, whatever scopes it holds), or a marketplace operator key calling a single-store operation, receives \`forbidden\`. A store whose plan does not include the feature the route belongs to receives \`feature_not_available\`, whatever the key. A publishable key limited to the products that carry any of its tags receives \`out_of_scope\` for a product, variant, promotion, review or quote line outside its slice, and \`endpoint_not_allowed\` on a route that has no slice behaviour.`,
                404: `Resource not found`,
                429: `Too many requests. Besides the two codes every endpoint can answer (\`rate_limited\`, \`quota_exceeded\`), the shopping assistant endpoints answer \`agent_rate_limited\` when one shopper (their sign-in or guest session, with their network address, at this store) or one network address at this store passes the store's fair-use budget. There are two budgets: the tools (search, compare, product context, fit, alternatives, cart insights, quotes and drafts) and the AI helpers (\`interpret\`, \`cart-drafts/from-intent\`), which have a tighter one. Other shoppers at the store are unaffected. \`details\` names the budget, the window and when it resets; wait \`Retry-After\` seconds and retry. Not counted against the monthly quota.
                A guest (a session with no shopper credential) and a signed-in customer have separate budgets. When a guest reaches a guest budget that is lower than the signed-in budget, the code is \`guest_limit_reached\` instead: \`details.scope\` is \`guest\`, \`details.signed_in_limit\` is the signed-in shopper's budget for the same bucket and window, and \`details.sign_in_raises_limit\` is \`true\`. A storefront shows its sign-in prompt for this code and retries after sign-in, or after \`Retry-After\` seconds. A signed-in customer at their budget, and a guest stopped by a per-address or per-store ceiling, or whose budget is not lower than the signed-in one, still get \`agent_rate_limited\`. Both codes carry the same headers.`,
                500: `Internal server error. A 5xx response never carries \`details\`.`,
            },
        });
    }
    /**
     * Add a turn to an assistant conversation
     * Saves one turn exactly as the storefront showed it: what the shopper wrote (`role: user`) or what the assistant
     * answered (`role: assistant`), with the products shown (money in major units), the parts of the request that could
     * not be matched, and a cart draft if one was offered. Nothing is generated or changed. A conversation holds at most
     * 200 turns (`409 conversation_full`); start a new one after that.
     *
     * Send an `Idempotency-Key` to make a retry safe: the same key on the same conversation returns the turn already
     * saved, with `200`, instead of adding it twice.
     * @returns any The same `Idempotency-Key` was already used on this conversation; the turn saved then is returned.
     * @throws ApiError
     */
    public appendAssistantConversationTurn({
        id,
        requestBody,
        idempotencyKey,
        xAuthToken,
        xExternalAuth,
        xIdpToken,
        xSessionId,
    }: {
        id: string,
        requestBody: {
            role: 'user' | 'assistant';
            text: string;
            results?: Array<{
                product_id: string;
                variant_id?: string | null;
                name: string;
                /**
                 * The price shown, in major units (12.50).
                 */
                price?: number | null;
                /**
                 * The price before a discount, in major units, when one was shown.
                 */
                list_price?: number | null;
                currency?: string | null;
                /**
                 * An https URL.
                 */
                thumbnail_url?: string | null;
                in_stock?: boolean | null;
            }>;
            unresolved?: Array<string>;
            draft_id?: string | null;
        },
        idempotencyKey?: string,
        /**
         * Customer session token from `POST /v1/auth/login` or `POST /v1/auth/verify-otp`. At most one of `x-auth-token`, `x-external-auth`, or `x-idp-token`.
         */
        xAuthToken?: string,
        /**
         * Bring-your-own-auth assertion identifying the customer. At most one of `x-auth-token`, `x-external-auth`, or `x-idp-token`.
         */
        xExternalAuth?: string,
        /**
         * A raw token from the store's own identity provider, verified by the store's configured Auth verifier. At most one of `x-auth-token`, `x-external-auth`, or `x-idp-token`.
         */
        xIdpToken?: string,
        /**
         * The guest session, when no shopper credential is sent. Accepted only when the store allows guests.
         */
        xSessionId?: string,
    }): CancelablePromise<{
        data: {
            turn: {
                seq: number;
                role: 'user' | 'assistant';
                text: string;
                at: string;
                results: Array<{
                    product_id: string;
                    variant_id?: string | null;
                    name: string;
                    /**
                     * The price shown, in major units (12.50).
                     */
                    price?: number | null;
                    /**
                     * The price before a discount, in major units, when one was shown.
                     */
                    list_price?: number | null;
                    currency?: string | null;
                    /**
                     * An https URL.
                     */
                    thumbnail_url?: string | null;
                    in_stock?: boolean | null;
                }>;
                unresolved: Array<string>;
                /**
                 * A cart draft (`/v1/agent/cart-drafts/{id}`) the turn offered.
                 */
                draft_id: string | null;
            };
            turn_count: number;
        };
        evidence: Array<{
            source?: string;
            field?: string;
        }>;
        computed_at: string;
        currency?: null;
        environment: 'production' | 'sandbox';
    }> {
        return this.httpRequest.request({
            method: 'POST',
            url: '/v1/agent/me/conversations/{id}/turns',
            path: {
                'id': id,
            },
            headers: {
                'Idempotency-Key': idempotencyKey,
                'x-auth-token': xAuthToken,
                'x-external-auth': xExternalAuth,
                'x-idp-token': xIdpToken,
                'x-session-id': xSessionId,
            },
            body: requestBody,
            mediaType: 'application/json',
            errors: {
                400: `Invalid request - malformed data or missing required fields`,
                401: `Authentication failed - invalid or missing API key`,
                403: `The store's assistant settings refuse the call (\`shopping_assistant_disabled\`, \`history_disabled\`, \`guests_not_allowed\`), or a connected app lacks the \`agent:read\` or \`agent:write\` scope (\`insufficient_scope\`). A shopper whose account has been closed receives \`account_closed\`.`,
                404: `Resource not found`,
                409: `The conversation already holds 200 turns`,
                429: `Too many requests. Besides the two codes every endpoint can answer (\`rate_limited\`, \`quota_exceeded\`), the shopping assistant endpoints answer \`agent_rate_limited\` when one shopper (their sign-in or guest session, with their network address, at this store) or one network address at this store passes the store's fair-use budget. There are two budgets: the tools (search, compare, product context, fit, alternatives, cart insights, quotes and drafts) and the AI helpers (\`interpret\`, \`cart-drafts/from-intent\`), which have a tighter one. Other shoppers at the store are unaffected. \`details\` names the budget, the window and when it resets; wait \`Retry-After\` seconds and retry. Not counted against the monthly quota.
                A guest (a session with no shopper credential) and a signed-in customer have separate budgets. When a guest reaches a guest budget that is lower than the signed-in budget, the code is \`guest_limit_reached\` instead: \`details.scope\` is \`guest\`, \`details.signed_in_limit\` is the signed-in shopper's budget for the same bucket and window, and \`details.sign_in_raises_limit\` is \`true\`. A storefront shows its sign-in prompt for this code and retries after sign-in, or after \`Retry-After\` seconds. A signed-in customer at their budget, and a guest stopped by a per-address or per-store ceiling, or whose budget is not lower than the signed-in one, still get \`agent_rate_limited\`. Both codes carry the same headers.`,
                500: `Internal server error. A 5xx response never carries \`details\`.`,
            },
        });
    }
    /**
     * List the shopper's Subscribe & Save subscriptions
     * The shopper's Subscribe & Save subscriptions with this store, newest first (at most 100): status, delivery interval,
     * the date of the next delivery, the items, the terms the shopper accepted, and the saved card's brand and
     * last four digits. Requires the shopper's credential and personalization consent.
     * @returns any The subscriptions
     * @throws ApiError
     */
    public listAgentShopperSubscriptions({
        xAuthToken,
        xExternalAuth,
        xIdpToken,
    }: {
        /**
         * Customer session token from `POST /v1/auth/login` or `POST /v1/auth/verify-otp`. Provide exactly one of `x-auth-token`, `x-external-auth`, or `x-idp-token`.
         */
        xAuthToken?: string,
        /**
         * Bring-your-own-auth assertion identifying the customer. Provide exactly one of `x-auth-token`, `x-external-auth`, or `x-idp-token`.
         */
        xExternalAuth?: string,
        /**
         * A raw token from the store's own identity provider, verified by the store's configured Auth verifier. Provide exactly one of `x-auth-token`, `x-external-auth`, or `x-idp-token`.
         */
        xIdpToken?: string,
    }): CancelablePromise<{
        data: {
            subscriptions?: Array<ShopperSubscription>;
        };
        evidence: Array<Record<string, any>>;
        computed_at: string;
        currency?: string | null;
        environment: 'production' | 'sandbox';
    }> {
        return this.httpRequest.request({
            method: 'GET',
            url: '/v1/agent/me/shopper-subscriptions',
            headers: {
                'x-auth-token': xAuthToken,
                'x-external-auth': xExternalAuth,
                'x-idp-token': xIdpToken,
            },
            errors: {
                400: `Invalid request - malformed data or missing required fields`,
                401: `Authentication failed - invalid or missing API key`,
                402: `The store's subscription is not active, or the store is deactivated. Every API-keyed request for that store answers \`402\` with \`subscription_expired\` until the subscription is renewed.`,
                403: `The shopper has not granted personalization consent (\`consent_required\`), or the key lacks the \`agent:read\` scope. A shopper whose account has been closed receives \`account_closed\`.`,
                429: `Too many requests. Besides the two codes every endpoint can answer (\`rate_limited\`, \`quota_exceeded\`), the shopping assistant endpoints answer \`agent_rate_limited\` when one shopper (their sign-in or guest session, with their network address, at this store) or one network address at this store passes the store's fair-use budget. There are two budgets: the tools (search, compare, product context, fit, alternatives, cart insights, quotes and drafts) and the AI helpers (\`interpret\`, \`cart-drafts/from-intent\`), which have a tighter one. Other shoppers at the store are unaffected. \`details\` names the budget, the window and when it resets; wait \`Retry-After\` seconds and retry. Not counted against the monthly quota.
                A guest (a session with no shopper credential) and a signed-in customer have separate budgets. When a guest reaches a guest budget that is lower than the signed-in budget, the code is \`guest_limit_reached\` instead: \`details.scope\` is \`guest\`, \`details.signed_in_limit\` is the signed-in shopper's budget for the same bucket and window, and \`details.sign_in_raises_limit\` is \`true\`. A storefront shows its sign-in prompt for this code and retries after sign-in, or after \`Retry-After\` seconds. A signed-in customer at their budget, and a guest stopped by a per-address or per-store ceiling, or whose budget is not lower than the signed-in one, still get \`agent_rate_limited\`. Both codes carry the same headers.`,
                500: `Internal server error. A 5xx response never carries \`details\`.`,
            },
        });
    }
    /**
     * Start a Subscribe & Save subscription
     * Prepares the first order of a Subscribe & Save subscription as a hosted checkout and returns the link
     * the shopper opens. The items are priced for the address with the offer's first-delivery discount, and
     * the stock is held for 30 minutes, as for any checkout intent.
     *
     * The shopper confirms the order on the store's own checkout page, never through the API. The page shows
     * the terms in `subscribe_save.terms`: the items, the price per delivery with the discount, the interval,
     * that it renews until cancelled, how to cancel, the minimum number of deliveries and the dates of the
     * first charge and the next delivery. The shopper ticks an unticked consent box, and the exact wording
     * accepted is recorded with the subscription. Confirming a subscription with the confirmation token
     * through `POST /v1/agent/checkout-intents/{id}/confirm` answers `409 hosted_confirmation_required`.
     *
     * The card used for the first payment is kept for the later deliveries where the store's payment provider
     * allows it; otherwise the shopper is sent a payment link for each delivery. The subscription begins when
     * the first order is paid, never before.
     *
     * Requires the shopper's credential and personalization consent. A request without a shopper credential
     * answers `409 account_required`. A replay of the same `Idempotency-Key` returns the same intent with
     * `confirmation_token` and `confirmation_url` null.
     * @returns any A replay of an earlier request with the same `Idempotency-Key`; the token and link are null and `data.replayed` is true.
     * @throws ApiError
     */
    public createAgentShopperSubscription({
        idempotencyKey,
        requestBody,
        xAuthToken,
        xExternalAuth,
        xIdpToken,
    }: {
        /**
         * Unique per subscription. A retry with the same key returns the same checkout.
         */
        idempotencyKey: string,
        requestBody: {
            /**
             * An offer from `GET /v1/agent/products/{id}/subscribe-save`.
             */
            offer_id: string;
            interval_unit: 'week' | 'month';
            /**
             * With `interval_unit`, one of the intervals the offer allows.
             */
            interval_count: number;
            /**
             * The first order. The lines the offer covers become the subscription; any others are bought once.
             */
            items: Array<{
                variant_id: string;
                quantity: number;
            }>;
            /**
             * Where the first order is delivered. `line1` (or coordinates) and `country` are required.
             */
            shipping_address: {
                name?: string;
                line1?: string;
                line2?: string;
                city?: string;
                state?: string;
                postal_code?: string;
                country?: string;
                latitude?: number;
                longitude?: number;
            };
            /**
             * Optional. A subscription is always confirmed on the hosted page.
             */
            confirmation_mode?: 'hosted';
        },
        /**
         * Customer session token from `POST /v1/auth/login` or `POST /v1/auth/verify-otp`. Provide exactly one of `x-auth-token`, `x-external-auth`, or `x-idp-token`.
         */
        xAuthToken?: string,
        /**
         * Bring-your-own-auth assertion identifying the customer. Provide exactly one of `x-auth-token`, `x-external-auth`, or `x-idp-token`.
         */
        xExternalAuth?: string,
        /**
         * A raw token from the store's own identity provider, verified by the store's configured Auth verifier. Provide exactly one of `x-auth-token`, `x-external-auth`, or `x-idp-token`.
         */
        xIdpToken?: string,
    }): CancelablePromise<{
        /**
         * The checkout intent, as in the 201, with `replayed` true.
         */
        data: Record<string, any>;
        evidence?: Array<Record<string, any>>;
        computed_at?: string;
        currency?: string | null;
        environment?: string;
    }> {
        return this.httpRequest.request({
            method: 'POST',
            url: '/v1/agent/me/shopper-subscriptions',
            headers: {
                'Idempotency-Key': idempotencyKey,
                'x-auth-token': xAuthToken,
                'x-external-auth': xExternalAuth,
                'x-idp-token': xIdpToken,
            },
            body: requestBody,
            mediaType: 'application/json',
            errors: {
                400: `The request is invalid (\`invalid_request\`, including an interval the offer does not allow), or the offer does not cover the items or is no longer available (\`subscribe_save_not_applicable\`).`,
                401: `Authentication failed - invalid or missing API key`,
                402: `The store's subscription is not active, or the store is deactivated. Every API-keyed request for that store answers \`402\` with \`subscription_expired\` until the subscription is renewed.`,
                403: `The shopper has not granted personalization consent (\`consent_required\`), or the key lacks the \`agent:write\` scope.`,
                409: `Not possible as asked. \`account_required\`: no shopper credential was sent. \`items_unavailable\`,
                \`shipping_not_deliverable\`, \`quote_incomplete\`, \`hold_limit_reached\` and \`idempotency_conflict\` are
                as for any checkout intent.`,
                429: `Too many requests. Besides the two codes every endpoint can answer (\`rate_limited\`, \`quota_exceeded\`), the shopping assistant endpoints answer \`agent_rate_limited\` when one shopper (their sign-in or guest session, with their network address, at this store) or one network address at this store passes the store's fair-use budget. There are two budgets: the tools (search, compare, product context, fit, alternatives, cart insights, quotes and drafts) and the AI helpers (\`interpret\`, \`cart-drafts/from-intent\`), which have a tighter one. Other shoppers at the store are unaffected. \`details\` names the budget, the window and when it resets; wait \`Retry-After\` seconds and retry. Not counted against the monthly quota.
                A guest (a session with no shopper credential) and a signed-in customer have separate budgets. When a guest reaches a guest budget that is lower than the signed-in budget, the code is \`guest_limit_reached\` instead: \`details.scope\` is \`guest\`, \`details.signed_in_limit\` is the signed-in shopper's budget for the same bucket and window, and \`details.sign_in_raises_limit\` is \`true\`. A storefront shows its sign-in prompt for this code and retries after sign-in, or after \`Retry-After\` seconds. A signed-in customer at their budget, and a guest stopped by a per-address or per-store ceiling, or whose budget is not lower than the signed-in one, still get \`agent_rate_limited\`. Both codes carry the same headers.`,
                500: `Internal server error. A 5xx response never carries \`details\`.`,
            },
        });
    }
    /**
     * Pause a Subscribe & Save subscription
     * Pauses one of the shopper's subscriptions. No delivery is prepared or charged while it is paused. With
     * `until`, deliveries resume on that day (from tomorrow, up to a year ahead); without it, the subscription
     * stays paused until the shopper resumes it. Only an active subscription can be paused. Requires the
     * shopper's credential and personalization consent.
     * @returns any The subscription, paused
     * @throws ApiError
     */
    public pauseAgentShopperSubscription({
        id,
        xAuthToken,
        xExternalAuth,
        xIdpToken,
        requestBody,
    }: {
        /**
         * The subscription.
         */
        id: string,
        /**
         * Customer session token from `POST /v1/auth/login` or `POST /v1/auth/verify-otp`. Provide exactly one of `x-auth-token`, `x-external-auth`, or `x-idp-token`.
         */
        xAuthToken?: string,
        /**
         * Bring-your-own-auth assertion identifying the customer. Provide exactly one of `x-auth-token`, `x-external-auth`, or `x-idp-token`.
         */
        xExternalAuth?: string,
        /**
         * A raw token from the store's own identity provider, verified by the store's configured Auth verifier. Provide exactly one of `x-auth-token`, `x-external-auth`, or `x-idp-token`.
         */
        xIdpToken?: string,
        requestBody?: {
            /**
             * The day deliveries resume.
             */
            until?: string;
        },
    }): CancelablePromise<{
        data: {
            subscription?: ShopperSubscription;
        };
        evidence: Array<Record<string, any>>;
        computed_at: string;
        currency?: string | null;
        environment: 'production' | 'sandbox';
    }> {
        return this.httpRequest.request({
            method: 'POST',
            url: '/v1/agent/me/shopper-subscriptions/{id}/pause',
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
                401: `Authentication failed - invalid or missing API key`,
                402: `The store's subscription is not active, or the store is deactivated. Every API-keyed request for that store answers \`402\` with \`subscription_expired\` until the subscription is renewed.`,
                403: `The shopper has not granted personalization consent (\`consent_required\`), or the key lacks the \`agent:write\` scope (\`insufficient_scope\`).`,
                404: `Resource not found`,
                409: `Conflict — the request could not be completed because it conflicts with the current state of a resource.
                Common causes:
                - Email already registered to another customer at this store
                - Item already exists in wishlist
                - Idempotency-Key reused with a different request body
                `,
                429: `Too many requests. Besides the two codes every endpoint can answer (\`rate_limited\`, \`quota_exceeded\`), the shopping assistant endpoints answer \`agent_rate_limited\` when one shopper (their sign-in or guest session, with their network address, at this store) or one network address at this store passes the store's fair-use budget. There are two budgets: the tools (search, compare, product context, fit, alternatives, cart insights, quotes and drafts) and the AI helpers (\`interpret\`, \`cart-drafts/from-intent\`), which have a tighter one. Other shoppers at the store are unaffected. \`details\` names the budget, the window and when it resets; wait \`Retry-After\` seconds and retry. Not counted against the monthly quota.
                A guest (a session with no shopper credential) and a signed-in customer have separate budgets. When a guest reaches a guest budget that is lower than the signed-in budget, the code is \`guest_limit_reached\` instead: \`details.scope\` is \`guest\`, \`details.signed_in_limit\` is the signed-in shopper's budget for the same bucket and window, and \`details.sign_in_raises_limit\` is \`true\`. A storefront shows its sign-in prompt for this code and retries after sign-in, or after \`Retry-After\` seconds. A signed-in customer at their budget, and a guest stopped by a per-address or per-store ceiling, or whose budget is not lower than the signed-in one, still get \`agent_rate_limited\`. Both codes carry the same headers.`,
                500: `Internal server error. A 5xx response never carries \`details\`.`,
            },
        });
    }
    /**
     * Skip the next Subscribe & Save delivery
     * Skips the next delivery of one of the shopper's subscriptions; the delivery after it stays on schedule.
     * The offer may limit how many deliveries can be skipped in a year, and a delivery that is already being
     * prepared cannot be skipped. Requires the shopper's credential and personalization consent.
     * @returns any The subscription, with its new next delivery date
     * @throws ApiError
     */
    public skipAgentShopperSubscription({
        id,
        xAuthToken,
        xExternalAuth,
        xIdpToken,
    }: {
        /**
         * The subscription.
         */
        id: string,
        /**
         * Customer session token from `POST /v1/auth/login` or `POST /v1/auth/verify-otp`. Provide exactly one of `x-auth-token`, `x-external-auth`, or `x-idp-token`.
         */
        xAuthToken?: string,
        /**
         * Bring-your-own-auth assertion identifying the customer. Provide exactly one of `x-auth-token`, `x-external-auth`, or `x-idp-token`.
         */
        xExternalAuth?: string,
        /**
         * A raw token from the store's own identity provider, verified by the store's configured Auth verifier. Provide exactly one of `x-auth-token`, `x-external-auth`, or `x-idp-token`.
         */
        xIdpToken?: string,
    }): CancelablePromise<{
        data: {
            subscription?: ShopperSubscription;
        };
        evidence: Array<Record<string, any>>;
        computed_at: string;
        currency?: string | null;
        environment: 'production' | 'sandbox';
    }> {
        return this.httpRequest.request({
            method: 'POST',
            url: '/v1/agent/me/shopper-subscriptions/{id}/skip',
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
                401: `Authentication failed - invalid or missing API key`,
                402: `The store's subscription is not active, or the store is deactivated. Every API-keyed request for that store answers \`402\` with \`subscription_expired\` until the subscription is renewed.`,
                403: `The shopper has not granted personalization consent (\`consent_required\`), or the key lacks the \`agent:write\` scope (\`insufficient_scope\`).`,
                404: `Resource not found`,
                409: `Conflict — the request could not be completed because it conflicts with the current state of a resource.
                Common causes:
                - Email already registered to another customer at this store
                - Item already exists in wishlist
                - Idempotency-Key reused with a different request body
                `,
                429: `Too many requests. Besides the two codes every endpoint can answer (\`rate_limited\`, \`quota_exceeded\`), the shopping assistant endpoints answer \`agent_rate_limited\` when one shopper (their sign-in or guest session, with their network address, at this store) or one network address at this store passes the store's fair-use budget. There are two budgets: the tools (search, compare, product context, fit, alternatives, cart insights, quotes and drafts) and the AI helpers (\`interpret\`, \`cart-drafts/from-intent\`), which have a tighter one. Other shoppers at the store are unaffected. \`details\` names the budget, the window and when it resets; wait \`Retry-After\` seconds and retry. Not counted against the monthly quota.
                A guest (a session with no shopper credential) and a signed-in customer have separate budgets. When a guest reaches a guest budget that is lower than the signed-in budget, the code is \`guest_limit_reached\` instead: \`details.scope\` is \`guest\`, \`details.signed_in_limit\` is the signed-in shopper's budget for the same bucket and window, and \`details.sign_in_raises_limit\` is \`true\`. A storefront shows its sign-in prompt for this code and retries after sign-in, or after \`Retry-After\` seconds. A signed-in customer at their budget, and a guest stopped by a per-address or per-store ceiling, or whose budget is not lower than the signed-in one, still get \`agent_rate_limited\`. Both codes carry the same headers.`,
                500: `Internal server error. A 5xx response never carries \`details\`.`,
            },
        });
    }
    /**
     * Cancel a Subscribe & Save subscription
     * Cancels one of the shopper's subscriptions. When the offer has a minimum number of deliveries that has
     * not yet been reached, the cancellation is requested now and takes effect after the last of them;
     * `cancel_effective_on` is that date, and the subscription's own `cancel_effective_on` carries it too.
     * Otherwise it takes effect at once.
     *
     * Send `preview: true` to learn the effective date and the deliveries still owed without cancelling, so
     * the shopper can be told before they decide. Requires the shopper's credential and personalization consent.
     * @returns any The cancellation, or with `preview: true` what it would do
     * @throws ApiError
     */
    public cancelAgentShopperSubscription({
        id,
        xAuthToken,
        xExternalAuth,
        xIdpToken,
        requestBody,
    }: {
        /**
         * The subscription.
         */
        id: string,
        /**
         * Customer session token from `POST /v1/auth/login` or `POST /v1/auth/verify-otp`. Provide exactly one of `x-auth-token`, `x-external-auth`, or `x-idp-token`.
         */
        xAuthToken?: string,
        /**
         * Bring-your-own-auth assertion identifying the customer. Provide exactly one of `x-auth-token`, `x-external-auth`, or `x-idp-token`.
         */
        xExternalAuth?: string,
        /**
         * A raw token from the store's own identity provider, verified by the store's configured Auth verifier. Provide exactly one of `x-auth-token`, `x-external-auth`, or `x-idp-token`.
         */
        xIdpToken?: string,
        requestBody?: {
            reason?: string;
            /**
             * Return the effective date without cancelling.
             */
            preview?: boolean;
        },
    }): CancelablePromise<{
        data: {
            subscription?: ShopperSubscription;
            /**
             * When the cancellation takes effect.
             */
            cancel_effective_on?: string | null;
            /**
             * True when nothing was cancelled.
             */
            preview?: boolean;
            /**
             * With `preview`, the deliveries still owed before the cancellation takes effect.
             */
            deliveries_remaining?: number;
        };
        evidence: Array<Record<string, any>>;
        computed_at: string;
        currency?: string | null;
        environment: 'production' | 'sandbox';
    }> {
        return this.httpRequest.request({
            method: 'POST',
            url: '/v1/agent/me/shopper-subscriptions/{id}/cancel',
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
                401: `Authentication failed - invalid or missing API key`,
                402: `The store's subscription is not active, or the store is deactivated. Every API-keyed request for that store answers \`402\` with \`subscription_expired\` until the subscription is renewed.`,
                403: `The shopper has not granted personalization consent (\`consent_required\`), or the key lacks the \`agent:write\` scope (\`insufficient_scope\`).`,
                404: `Resource not found`,
                409: `Conflict — the request could not be completed because it conflicts with the current state of a resource.
                Common causes:
                - Email already registered to another customer at this store
                - Item already exists in wishlist
                - Idempotency-Key reused with a different request body
                `,
                429: `Too many requests. Besides the two codes every endpoint can answer (\`rate_limited\`, \`quota_exceeded\`), the shopping assistant endpoints answer \`agent_rate_limited\` when one shopper (their sign-in or guest session, with their network address, at this store) or one network address at this store passes the store's fair-use budget. There are two budgets: the tools (search, compare, product context, fit, alternatives, cart insights, quotes and drafts) and the AI helpers (\`interpret\`, \`cart-drafts/from-intent\`), which have a tighter one. Other shoppers at the store are unaffected. \`details\` names the budget, the window and when it resets; wait \`Retry-After\` seconds and retry. Not counted against the monthly quota.
                A guest (a session with no shopper credential) and a signed-in customer have separate budgets. When a guest reaches a guest budget that is lower than the signed-in budget, the code is \`guest_limit_reached\` instead: \`details.scope\` is \`guest\`, \`details.signed_in_limit\` is the signed-in shopper's budget for the same bucket and window, and \`details.sign_in_raises_limit\` is \`true\`. A storefront shows its sign-in prompt for this code and retries after sign-in, or after \`Retry-After\` seconds. A signed-in customer at their budget, and a guest stopped by a per-address or per-store ceiling, or whose budget is not lower than the signed-in one, still get \`agent_rate_limited\`. Both codes carry the same headers.`,
                500: `Internal server error. A 5xx response never carries \`details\`.`,
            },
        });
    }
    /**
     * Change a Subscribe & Save subscription
     * Changes how often one of the shopper's subscriptions delivers, or what it delivers. Send either
     * `interval_unit` with `interval_count` (one of the intervals the offer allows), or `items`, the full new
     * list of products and quantities (each covered by the offer). The next delivery date is recalculated from
     * the last delivery. A store can turn off item changes for shoppers, in which case `items` answers
     * `409`. Requires the shopper's credential and personalization consent.
     * @returns any The subscription, changed
     * @throws ApiError
     */
    public updateAgentShopperSubscription({
        id,
        requestBody,
        xAuthToken,
        xExternalAuth,
        xIdpToken,
    }: {
        /**
         * The subscription.
         */
        id: string,
        requestBody: {
            interval_unit?: 'week' | 'month';
            interval_count?: number;
            items?: Array<{
                product_id: string;
                variant_id?: string;
                quantity: number;
            }>;
        },
        /**
         * Customer session token from `POST /v1/auth/login` or `POST /v1/auth/verify-otp`. Provide exactly one of `x-auth-token`, `x-external-auth`, or `x-idp-token`.
         */
        xAuthToken?: string,
        /**
         * Bring-your-own-auth assertion identifying the customer. Provide exactly one of `x-auth-token`, `x-external-auth`, or `x-idp-token`.
         */
        xExternalAuth?: string,
        /**
         * A raw token from the store's own identity provider, verified by the store's configured Auth verifier. Provide exactly one of `x-auth-token`, `x-external-auth`, or `x-idp-token`.
         */
        xIdpToken?: string,
    }): CancelablePromise<{
        data: {
            subscription?: ShopperSubscription;
        };
        evidence: Array<Record<string, any>>;
        computed_at: string;
        currency?: string | null;
        environment: 'production' | 'sandbox';
    }> {
        return this.httpRequest.request({
            method: 'POST',
            url: '/v1/agent/me/shopper-subscriptions/{id}/update',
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
                401: `Authentication failed - invalid or missing API key`,
                402: `The store's subscription is not active, or the store is deactivated. Every API-keyed request for that store answers \`402\` with \`subscription_expired\` until the subscription is renewed.`,
                403: `The shopper has not granted personalization consent (\`consent_required\`), or the key lacks the \`agent:write\` scope (\`insufficient_scope\`).`,
                404: `Resource not found`,
                409: `Conflict — the request could not be completed because it conflicts with the current state of a resource.
                Common causes:
                - Email already registered to another customer at this store
                - Item already exists in wishlist
                - Idempotency-Key reused with a different request body
                `,
                429: `Too many requests. Besides the two codes every endpoint can answer (\`rate_limited\`, \`quota_exceeded\`), the shopping assistant endpoints answer \`agent_rate_limited\` when one shopper (their sign-in or guest session, with their network address, at this store) or one network address at this store passes the store's fair-use budget. There are two budgets: the tools (search, compare, product context, fit, alternatives, cart insights, quotes and drafts) and the AI helpers (\`interpret\`, \`cart-drafts/from-intent\`), which have a tighter one. Other shoppers at the store are unaffected. \`details\` names the budget, the window and when it resets; wait \`Retry-After\` seconds and retry. Not counted against the monthly quota.
                A guest (a session with no shopper credential) and a signed-in customer have separate budgets. When a guest reaches a guest budget that is lower than the signed-in budget, the code is \`guest_limit_reached\` instead: \`details.scope\` is \`guest\`, \`details.signed_in_limit\` is the signed-in shopper's budget for the same bucket and window, and \`details.sign_in_raises_limit\` is \`true\`. A storefront shows its sign-in prompt for this code and retries after sign-in, or after \`Retry-After\` seconds. A signed-in customer at their budget, and a guest stopped by a per-address or per-store ceiling, or whose budget is not lower than the signed-in one, still get \`agent_rate_limited\`. Both codes carry the same headers.`,
                500: `Internal server error. A 5xx response never carries \`details\`.`,
            },
        });
    }
    /**
     * Create a checkout intent
     * An agent's hand-off to the shopper. The basket is priced for the address, the price is frozen, and the
     * stock is held until the intent expires (30 minutes). The response carries a `confirmation_token`, once:
     * it is stored only as a hash, so a replay of the same `Idempotency-Key` returns the intent without it.
     * No order exists and nothing is charged until the shopper confirms.
     *
     * `confirmation_mode` chooses who collects the shopper's approval:
     *
     * - `token` (the default): the agent confirms through `POST /v1/agent/checkout-intents/{id}/confirm`,
     * sending the token with the shopper's credential or contact details. `confirmation_url` is null.
     * - `hosted`: `confirmation_url` is a link to the store's own confirmation page,
     * `https://{store host}/confirm/{intent_id}#t={confirmation_token}`. The token travels in the URL
     * fragment, which a browser does not send to any server. The agent hands the link to the shopper; the
     * page shows the frozen quote, takes the shopper's contact details, confirms the intent and passes
     * payment to the store's own payment provider (a Stripe Checkout redirect, a Paystack popup, PayPal
     * buttons, or a custom provider's redirect). Card details are entered only on the provider's page.
     *
     * A replay of the same `Idempotency-Key` returns `confirmation_token` and `confirmation_url` as null in
     * either mode, with `replayed: true`.
     *
     * The intent is refused when a line cannot be bought (`409 items_unavailable`), the store does not deliver
     * to the address (`409 shipping_not_deliverable`), or shipping or tax cannot be priced for it
     * (`409 quote_incomplete`); each carries the quote in `error.details`.
     *
     * A shopper credential, when sent, ties the intent to that shopper, who must then confirm with it.
     *
     * **With a marketplace operator key** the basket may span several sellers of that marketplace, priced as
     * `POST /v1/agent/quote` prices it for that key; the intent records each seller's lines in `sellers`.
     * Only `token` confirmation is available (`hosted` answers `400`). A line not sold on that marketplace is
     * refused with `409 items_unavailable`, and nothing is created. Stock is held from confirmation, for the
     * payment window, rather than from creation. Shopper credentials are sent at confirmation.
     * **Limits on a publishable key.** An intent holds stock, so a publishable key — which anyone can read from a
     * storefront — is bounded: 60 new intents an hour from one address, 5 waiting for confirmation at once per
     * address (per shopper when a shopper credential is sent), 10 units of one item per intent for a guest and 25
     * for a signed-in shopper, and guests together may hold at most half of an item's stock. Past a limit the
     * answer is `409 hold_limit_reached` with `details.limit`, or `429 rate_limited` with `Retry-After`. A secret key
     * (the store's own server) is bound only by its plan.
     *
     * **Verified assistant platforms.** Many shoppers using one assistant reach the store from the same few network
     * addresses, so a request identified as coming from an assistant platform Galactic Core recognises is counted
     * per store and platform instead of per address: 600 new intents an hour and 100 waiting for confirmation. A
     * request is identified either by a Web Bot Auth signature (HTTP Message Signatures with `tag="web-bot-auth"`,
     * an Ed25519 key from the platform's published key directory, `created` within the last five minutes, covering
     * `@authority` and the platform's `Signature-Agent` member) or by a source address inside the platform's
     * published egress ranges. The per-item limits and the share-of-stock limit apply unchanged. A signature that
     * cannot be verified is not an error: the request is counted by address, as an unsigned one is.
     * @returns any A replay of an Idempotency-Key already used with the same items
     * @throws ApiError
     */
    public createCheckoutIntent({
        idempotencyKey,
        requestBody,
        xAuthToken,
        xExternalAuth,
        xIdpToken,
    }: {
        /**
         * Unique per intent. A retry with the same key returns the same intent.
         */
        idempotencyKey: string,
        requestBody: {
            items: Array<{
                variant_id: string;
                quantity: number;
                /**
                 * Marketplace key only — the seller of this variant. Optional; when given it must match.
                 */
                merchant_store_id?: string;
            }>;
            /**
             * Where the order is going. `country` (ISO 3166-1 alpha-2) is needed for tax; `line1` with `city`, or `latitude` with `longitude`, for shipping.
             */
            shipping_address: {
                name?: string;
                line1?: string;
                line2?: string;
                city?: string;
                state?: string;
                postal_code?: string;
                country?: string;
                latitude?: number;
                longitude?: number;
            };
            /**
             * Marketplace key only — per seller, a carrier option chosen from an earlier quote.
             */
            shipping_selections?: Array<{
                merchant_store_id: string;
                rate_id?: string;
                rate_source?: 'custom' | 'shippo' | 'carrier';
            }>;
            /**
             * `token` returns a token the agent confirms with. `hosted` also returns `confirmation_url`, a link to the store's hosted confirmation page for the shopper to open.
             */
            confirmation_mode?: 'token' | 'hosted';
        },
        /**
         * Customer session token from `POST /v1/auth/login` or `POST /v1/auth/verify-otp`. Provide exactly one of `x-auth-token`, `x-external-auth`, or `x-idp-token`.
         */
        xAuthToken?: string,
        /**
         * Bring-your-own-auth assertion identifying the customer. Provide exactly one of `x-auth-token`, `x-external-auth`, or `x-idp-token`.
         */
        xExternalAuth?: string,
        /**
         * A raw token from the store's own identity provider, verified by the store's configured Auth verifier. Provide exactly one of `x-auth-token`, `x-external-auth`, or `x-idp-token`.
         */
        xIdpToken?: string,
    }): CancelablePromise<{
        data: {
            id?: string;
            status?: 'pending_confirmation' | 'confirmed' | 'expired' | 'cancelled' | 'completed';
            confirmation_mode?: 'token' | 'hosted';
            /**
             * Always null on a replay. The token is returned only by the request that created the intent.
             */
            confirmation_token?: string | null;
            /**
             * Always null on a replay.
             */
            confirmation_url?: string | null;
            /**
             * True when this response replays an earlier request with the same `Idempotency-Key`.
             */
            replayed?: boolean;
            expires_at?: string;
            order_id?: string | null;
            customer_id?: string | null;
            total?: number;
            currency?: string;
            items?: Array<{
                variant_id: string;
                quantity: number;
                /**
                 * Marketplace key only.
                 */
                merchant_store_id?: string;
            }>;
            quote?: {
                lines?: Array<{
                    /**
                     * Marketplace key only.
                     */
                    merchant_store_id?: string | null;
                    /**
                     * Marketplace key only.
                     */
                    merchant_name?: string | null;
                    variant_id?: string;
                    product_id?: string | null;
                    name?: string | null;
                    variant_name?: string | null;
                    sku?: string | null;
                    quantity?: number;
                    unit_price?: number | null;
                    list_price?: number | null;
                    line_total?: number | null;
                    category_name?: string | null;
                    available?: boolean;
                    stock?: number | null;
                    unavailable_reason?: 'not_found' | 'insufficient_stock' | 'no_price' | 'not_available_on_this_marketplace' | 'not_sold_by_that_seller';
                }>;
                marketplace?: boolean;
                sellers?: Array<Record<string, any>>;
                shipping_selections?: Array<Record<string, any>>;
                subtotal?: number;
                discount?: {
                    amount?: number;
                    promotion?: any | null;
                };
                shipping?: {
                    status?: 'quoted' | 'not_configured' | 'not_deliverable' | 'address_required' | 'unavailable';
                    amount?: number | null;
                    description?: string | null;
                    free_threshold?: number | null;
                    is_free?: boolean | null;
                };
                tax?: {
                    status?: 'quoted' | 'address_required' | 'unavailable' | 'not_charged';
                    amount?: number | null;
                    source?: 'automatic' | 'fallback';
                    /**
                     * When true the tax is contained in the line prices and is not added to the total.
                     */
                    prices_include_tax?: boolean;
                };
                grand_total?: number | null;
                /**
                 * True when every line is available and both shipping and tax were priced for the address.
                 */
                total_is_final?: boolean;
                unavailable_count?: number;
                currency?: string | null;
                shipping_address?: any | null;
            };
            /**
             * Marketplace key only — each seller's frozen lines, with `merchant_store_id`, `merchant_name`, `items`, `merchandise_total` and `shipping`.
             */
            sellers?: Array<Record<string, any>>;
            /**
             * Marketplace key only — the marketplace order placed when the shopper confirmed.
             */
            order_group_id?: string | null;
            created_at?: string;
            confirmed_at?: string | null;
            cancelled_at?: string | null;
        };
        /**
         * Where each figure in `data` was read from.
         */
        evidence: Array<{
            source?: string;
            operation?: string;
            id?: string;
            field?: string;
            note?: string;
        }>;
        computed_at: string;
        /**
         * ISO 4217 code every amount in `data` is expressed in.
         */
        currency?: string | null;
        environment: 'production' | 'sandbox';
    }> {
        return this.httpRequest.request({
            method: 'POST',
            url: '/v1/agent/checkout-intents',
            headers: {
                'Idempotency-Key': idempotencyKey,
                'x-auth-token': xAuthToken,
                'x-external-auth': xExternalAuth,
                'x-idp-token': xIdpToken,
            },
            body: requestBody,
            mediaType: 'application/json',
            errors: {
                400: `The request is invalid`,
                401: `Authentication failed - invalid or missing API key`,
                402: `The store's subscription is not active, or the store is deactivated. Every API-keyed request for that store answers \`402\` with \`subscription_expired\` until the subscription is renewed.`,
                403: `Insufficient permissions for this key. A GC Connect key that was not granted the operation's scope (for example \`agent:read\` or \`orders:write\`) receives \`insufficient_scope\`, and the message names the scope. A request that needs a secret key (a publishable key on a write, whatever scopes it holds), or a marketplace operator key calling a single-store operation, receives \`forbidden\`. A store whose plan does not include the feature the route belongs to receives \`feature_not_available\`, whatever the key. A publishable key limited to the products that carry any of its tags receives \`out_of_scope\` for a product, variant, promotion, review or quote line outside its slice, and \`endpoint_not_allowed\` on a route that has no slice behaviour. A request that identifies a customer (\`x-auth-token\`, \`x-external-auth\` or \`x-idp-token\`) whose account has been closed receives \`account_closed\`.`,
                409: `The key was used with different items, or the basket cannot be bought as quoted. \`insufficient_stock\` means a line sold out between the quote and the hold (\`details\` is a sentence naming the variant, the stock available and the quantity asked for)`,
                429: `Too many requests. Besides the two codes every endpoint can answer (\`rate_limited\`, \`quota_exceeded\`), the shopping assistant endpoints answer \`agent_rate_limited\` when one shopper (their sign-in or guest session, with their network address, at this store) or one network address at this store passes the store's fair-use budget. There are two budgets: the tools (search, compare, product context, fit, alternatives, cart insights, quotes and drafts) and the AI helpers (\`interpret\`, \`cart-drafts/from-intent\`), which have a tighter one. Other shoppers at the store are unaffected. \`details\` names the budget, the window and when it resets; wait \`Retry-After\` seconds and retry. Not counted against the monthly quota.
                A guest (a session with no shopper credential) and a signed-in customer have separate budgets. When a guest reaches a guest budget that is lower than the signed-in budget, the code is \`guest_limit_reached\` instead: \`details.scope\` is \`guest\`, \`details.signed_in_limit\` is the signed-in shopper's budget for the same bucket and window, and \`details.sign_in_raises_limit\` is \`true\`. A storefront shows its sign-in prompt for this code and retries after sign-in, or after \`Retry-After\` seconds. A signed-in customer at their budget, and a guest stopped by a per-address or per-store ceiling, or whose budget is not lower than the signed-in one, still get \`agent_rate_limited\`. Both codes carry the same headers.`,
                500: `Internal server error. A 5xx response never carries \`details\`.`,
            },
        });
    }
    /**
     * Get a checkout intent
     * The intent's status and frozen quote. An intent past its expiry reads as `expired` and its stock hold
     * is released.
     *
     * The shopper's personal data — `customer_id` and the quote's `shipping_address` — is returned to a secret
     * key, and to a publishable key that also sends a shopper credential (`x-auth-token`, `x-external-auth` or
     * `x-idp-token`) for the intent's own customer. A publishable key alone, a guest intent read with a
     * publishable key, or another shopper's credential receives the intent without those two fields; its
     * status, lines and totals are unchanged. A credential that is sent and cannot be verified is answered
     * with its own error rather than the reduced view.
     *
     * With a marketplace operator key only that marketplace's intents are found; `sellers` and `order_group_id`
     * carry the per-seller lines and, once confirmed, the marketplace order. A publishable key does not see the
     * shipping address; a secret key does.
     * @returns any The intent
     * @throws ApiError
     */
    public getCheckoutIntent({
        id,
        xAuthToken,
        xExternalAuth,
        xIdpToken,
        fields,
    }: {
        /**
         * The checkout intent.
         */
        id: string,
        /**
         * Customer session token from `POST /v1/auth/login` or `POST /v1/auth/verify-otp`. With a publishable key, a credential for the intent's own customer returns the shipping address and `customer_id`. Provide at most one of `x-auth-token`, `x-external-auth`, or `x-idp-token`.
         */
        xAuthToken?: string,
        /**
         * Bring-your-own-auth assertion identifying the customer. With a publishable key, an assertion for the intent's own customer returns the shipping address and `customer_id`. Provide at most one of `x-auth-token`, `x-external-auth`, or `x-idp-token`.
         */
        xExternalAuth?: string,
        /**
         * A raw token from the store's own identity provider. With a publishable key, a token for the intent's own customer returns the shipping address and `customer_id`. Provide at most one of `x-auth-token`, `x-external-auth`, or `x-idp-token`.
         */
        xIdpToken?: string,
        /**
         * Comma-separated top-level keys of `data` to return, e.g. `fields=grand_total,lines`.
         */
        fields?: string,
    }): CancelablePromise<{
        data: {
            id?: string;
            status?: 'pending_confirmation' | 'confirmed' | 'expired' | 'cancelled' | 'completed';
            confirmation_mode?: 'token' | 'hosted';
            expires_at?: string;
            order_id?: string | null;
            /**
             * The customer the intent belongs to. Present only for a secret key or the intent's own shopper credential.
             */
            customer_id?: string | null;
            total?: number;
            currency?: string;
            items?: Array<{
                variant_id: string;
                quantity: number;
                /**
                 * Marketplace key only.
                 */
                merchant_store_id?: string;
            }>;
            quote?: {
                lines?: Array<{
                    /**
                     * Marketplace key only.
                     */
                    merchant_store_id?: string | null;
                    /**
                     * Marketplace key only.
                     */
                    merchant_name?: string | null;
                    variant_id?: string;
                    product_id?: string | null;
                    name?: string | null;
                    variant_name?: string | null;
                    sku?: string | null;
                    quantity?: number;
                    unit_price?: number | null;
                    list_price?: number | null;
                    line_total?: number | null;
                    category_name?: string | null;
                    available?: boolean;
                    stock?: number | null;
                    unavailable_reason?: 'not_found' | 'insufficient_stock' | 'no_price' | 'not_available_on_this_marketplace' | 'not_sold_by_that_seller';
                }>;
                marketplace?: boolean;
                sellers?: Array<Record<string, any>>;
                shipping_selections?: Array<Record<string, any>>;
                subtotal?: number;
                discount?: {
                    amount?: number;
                    promotion?: any | null;
                };
                shipping?: {
                    status?: 'quoted' | 'not_configured' | 'not_deliverable' | 'address_required' | 'unavailable';
                    amount?: number | null;
                    description?: string | null;
                    free_threshold?: number | null;
                    is_free?: boolean | null;
                };
                tax?: {
                    status?: 'quoted' | 'address_required' | 'unavailable' | 'not_charged';
                    amount?: number | null;
                    source?: 'automatic' | 'fallback';
                    /**
                     * When true the tax is contained in the line prices and is not added to the total.
                     */
                    prices_include_tax?: boolean;
                };
                grand_total?: number | null;
                /**
                 * True when every line is available and both shipping and tax were priced for the address.
                 */
                total_is_final?: boolean;
                unavailable_count?: number;
                currency?: string | null;
                /**
                 * Where the order is going. Present only for a secret key or the intent's own shopper credential.
                 */
                shipping_address?: any | null;
            };
            /**
             * Marketplace key only — each seller's frozen lines, with `merchant_store_id`, `merchant_name`, `items`, `merchandise_total` and `shipping`.
             */
            sellers?: Array<Record<string, any>>;
            /**
             * Marketplace key only — the marketplace order placed when the shopper confirmed.
             */
            order_group_id?: string | null;
            created_at?: string;
            confirmed_at?: string | null;
            cancelled_at?: string | null;
        };
        /**
         * Where each figure in `data` was read from.
         */
        evidence: Array<{
            source?: string;
            operation?: string;
            id?: string;
            field?: string;
            note?: string;
        }>;
        computed_at: string;
        /**
         * ISO 4217 code every amount in `data` is expressed in.
         */
        currency?: string | null;
        environment: 'production' | 'sandbox';
    }> {
        return this.httpRequest.request({
            method: 'GET',
            url: '/v1/agent/checkout-intents/{id}',
            path: {
                'id': id,
            },
            headers: {
                'x-auth-token': xAuthToken,
                'x-external-auth': xExternalAuth,
                'x-idp-token': xIdpToken,
            },
            query: {
                'fields': fields,
            },
            errors: {
                400: `The request is invalid`,
                401: `Authentication failed - invalid or missing API key`,
                402: `The store's subscription is not active, or the store is deactivated. Every API-keyed request for that store answers \`402\` with \`subscription_expired\` until the subscription is renewed.`,
                403: `Insufficient permissions for this key. A GC Connect key that was not granted the operation's scope (for example \`agent:read\` or \`orders:write\`) receives \`insufficient_scope\`, and the message names the scope. A request that needs a secret key (a publishable key on a write, whatever scopes it holds), or a marketplace operator key calling a single-store operation, receives \`forbidden\`. A store whose plan does not include the feature the route belongs to receives \`feature_not_available\`, whatever the key. A publishable key limited to the products that carry any of its tags receives \`out_of_scope\` for a product, variant, promotion, review or quote line outside its slice, and \`endpoint_not_allowed\` on a route that has no slice behaviour. A request that identifies a customer (\`x-auth-token\`, \`x-external-auth\` or \`x-idp-token\`) whose account has been closed receives \`account_closed\`.`,
                404: `Not found`,
                429: `Too many requests. Besides the two codes every endpoint can answer (\`rate_limited\`, \`quota_exceeded\`), the shopping assistant endpoints answer \`agent_rate_limited\` when one shopper (their sign-in or guest session, with their network address, at this store) or one network address at this store passes the store's fair-use budget. There are two budgets: the tools (search, compare, product context, fit, alternatives, cart insights, quotes and drafts) and the AI helpers (\`interpret\`, \`cart-drafts/from-intent\`), which have a tighter one. Other shoppers at the store are unaffected. \`details\` names the budget, the window and when it resets; wait \`Retry-After\` seconds and retry. Not counted against the monthly quota.
                A guest (a session with no shopper credential) and a signed-in customer have separate budgets. When a guest reaches a guest budget that is lower than the signed-in budget, the code is \`guest_limit_reached\` instead: \`details.scope\` is \`guest\`, \`details.signed_in_limit\` is the signed-in shopper's budget for the same bucket and window, and \`details.sign_in_raises_limit\` is \`true\`. A storefront shows its sign-in prompt for this code and retries after sign-in, or after \`Retry-After\` seconds. A signed-in customer at their budget, and a guest stopped by a per-address or per-store ceiling, or whose budget is not lower than the signed-in one, still get \`agent_rate_limited\`. Both codes carry the same headers.`,
                500: `Internal server error. A 5xx response never carries \`details\`.`,
            },
        });
    }
    /**
     * Confirm a checkout intent
     * The shopper's approval. Send the `confirmation_token` with the shopper's credential, or — for a guest —
     * with `contact` (`email` and `name`).
     *
     * The basket is re-priced first. If anything the shopper pays has changed — a line price, the discount,
     * shipping, tax or the total — the response is `409 quote_changed` with the new quote in `error.details`,
     * and nothing is placed; show the shopper the new figures and create a new intent. When the intent holds no
     * stock and an item is no longer available in the quantity quoted, the response is `409 out_of_stock`;
     * nothing is placed or charged and the intent stays pending. Otherwise the order is
     * placed with payment pending, using the held stock, and the response carries what
     * `POST /v1/payments/initialize` needs to take payment, plus the store's payment methods.
     *
     * The token is single use: a second confirmation returns `409 intent_not_pending`. A wrong token returns
     * `403 invalid_confirmation_token` and discloses nothing about the intent.
     *
     * **Guest confirmations ask for a code.** Unless the merchant has turned the setting off, a confirmation with
     * no shopper credential and an intent that was not prepared for a signed-in shopper is completed only with a
     * six-digit code emailed to `contact.email`. The first call sends the code and answers
     * `409 person_proof_required` (the address it went to is masked in `error.details.sent_to`; the code is valid
     * for 15 minutes); send the same request again with the code as `person_proof`. A wrong code returns
     * `403 invalid_person_proof` (five tries per code, then `429 too_many_attempts`); at most five codes are sent
     * per intent (`429 too_many_codes`). A different `contact.email` than the code went to starts a new code.
     * Confirming with the shopper's credential never asks for a code.
     *
     * **With a marketplace operator key** `contact.email` and `contact.name` are always required, and a
     * shopper credential (`x-auth-token` or `x-external-auth`), when sent, is recorded on the purchase. The
     * guest code applies to a marketplace key as well: a confirmation with no shopper credential answers
     * `409 person_proof_required` and is completed with the emailed code, unless the marketplace operator has
     * turned the guest check off (it is on by default and is the operator's setting, not the caller's). The
     * basket is re-priced through the marketplace checkout; a change returns `409 quote_changed`, and a seller
     * that has run out returns `409 items_unavailable`. Otherwise one marketplace order is placed across the
     * sellers, each seller's stock is held for the payment window, and the response carries `order_group` and
     * a single `payment` whose `client_secret` the storefront confirms with the payment provider's own card form.
     * Once paid, every seller receives their own order, marked as placed through a shopping assistant.
     * @returns any The order, placed with payment pending
     * @throws ApiError
     */
    public confirmCheckoutIntent({
        id,
        requestBody,
        xAuthToken,
        xExternalAuth,
        xIdpToken,
    }: {
        /**
         * The checkout intent.
         */
        id: string,
        requestBody: {
            confirmation_token: string;
            /**
             * A guest's details. Not needed with a shopper credential.
             */
            contact?: {
                email?: string;
                name?: string;
                phone?: string;
            };
            /**
             * The six-digit code emailed to a guest after the first confirmation. Not needed with a shopper credential, or when the merchant (with a marketplace key, the marketplace operator) has turned the guest check off.
             */
            person_proof?: string;
            /**
             * The payment method the shopper intends to use, recorded on the order.
             */
            payment_method?: string;
        },
        /**
         * Customer session token from `POST /v1/auth/login` or `POST /v1/auth/verify-otp`. Provide exactly one of `x-auth-token`, `x-external-auth`, or `x-idp-token`.
         */
        xAuthToken?: string,
        /**
         * Bring-your-own-auth assertion identifying the customer. Provide exactly one of `x-auth-token`, `x-external-auth`, or `x-idp-token`.
         */
        xExternalAuth?: string,
        /**
         * A raw token from the store's own identity provider, verified by the store's configured Auth verifier. Provide exactly one of `x-auth-token`, `x-external-auth`, or `x-idp-token`.
         */
        xIdpToken?: string,
    }): CancelablePromise<{
        data: {
            intent?: {
                id?: string;
                status?: 'pending_confirmation' | 'confirmed' | 'expired' | 'cancelled' | 'completed';
                confirmation_mode?: 'token' | 'hosted';
                expires_at?: string;
                order_id?: string | null;
                customer_id?: string | null;
                total?: number;
                currency?: string;
                items?: Array<{
                    variant_id: string;
                    quantity: number;
                    /**
                     * Marketplace key only.
                     */
                    merchant_store_id?: string;
                }>;
                quote?: {
                    lines?: Array<{
                        /**
                         * Marketplace key only.
                         */
                        merchant_store_id?: string | null;
                        /**
                         * Marketplace key only.
                         */
                        merchant_name?: string | null;
                        variant_id?: string;
                        product_id?: string | null;
                        name?: string | null;
                        variant_name?: string | null;
                        sku?: string | null;
                        quantity?: number;
                        unit_price?: number | null;
                        list_price?: number | null;
                        line_total?: number | null;
                        category_name?: string | null;
                        available?: boolean;
                        stock?: number | null;
                        unavailable_reason?: 'not_found' | 'insufficient_stock' | 'no_price' | 'not_available_on_this_marketplace' | 'not_sold_by_that_seller';
                    }>;
                    marketplace?: boolean;
                    sellers?: Array<Record<string, any>>;
                    shipping_selections?: Array<Record<string, any>>;
                    subtotal?: number;
                    discount?: {
                        amount?: number;
                        promotion?: any | null;
                    };
                    shipping?: {
                        status?: 'quoted' | 'not_configured' | 'not_deliverable' | 'address_required' | 'unavailable';
                        amount?: number | null;
                        description?: string | null;
                        free_threshold?: number | null;
                        is_free?: boolean | null;
                    };
                    tax?: {
                        status?: 'quoted' | 'address_required' | 'unavailable' | 'not_charged';
                        amount?: number | null;
                        source?: 'automatic' | 'fallback';
                        /**
                         * When true the tax is contained in the line prices and is not added to the total.
                         */
                        prices_include_tax?: boolean;
                    };
                    grand_total?: number | null;
                    /**
                     * True when every line is available and both shipping and tax were priced for the address.
                     */
                    total_is_final?: boolean;
                    unavailable_count?: number;
                    currency?: string | null;
                    shipping_address?: any | null;
                };
                /**
                 * Marketplace key only — each seller's frozen lines, with `merchant_store_id`, `merchant_name`, `items`, `merchandise_total` and `shipping`.
                 */
                sellers?: Array<Record<string, any>>;
                /**
                 * Marketplace key only — the marketplace order placed when the shopper confirmed.
                 */
                order_group_id?: string | null;
                created_at?: string;
                confirmed_at?: string | null;
                cancelled_at?: string | null;
            };
            order?: {
                id?: string;
                order_number?: string | null;
                total_amount?: number;
                currency?: string;
                payment_status?: string;
                order_status?: string;
            };
            /**
             * Marketplace key only — the one order placed across the sellers.
             */
            order_group?: {
                id?: string;
                group_number?: string | null;
                total_amount?: number;
                currency?: string;
                payment_status?: string;
                sellers?: Array<{
                    merchant_store_id?: string;
                    shipping_amount?: number | null;
                    fulfilled_by?: 'seller' | 'marketplace';
                }>;
            };
            payment?: {
                next_step?: string;
                /**
                 * Marketplace key only.
                 */
                provider?: string;
                /**
                 * Marketplace key only — confirms the single payment with the provider's own card form.
                 */
                client_secret?: string | null;
                /**
                 * Marketplace key only.
                 */
                payment_intent_id?: string | null;
                /**
                 * Marketplace key only.
                 */
                amount?: number;
                /**
                 * Marketplace key only.
                 */
                currency?: string;
                initialize_body?: Record<string, any>;
                methods?: Array<Record<string, any>>;
            };
        };
        /**
         * Where each figure in `data` was read from.
         */
        evidence: Array<{
            source?: string;
            operation?: string;
            id?: string;
            field?: string;
            note?: string;
        }>;
        computed_at: string;
        /**
         * ISO 4217 code every amount in `data` is expressed in.
         */
        currency?: string | null;
        environment: 'production' | 'sandbox';
    }> {
        return this.httpRequest.request({
            method: 'POST',
            url: '/v1/agent/checkout-intents/{id}/confirm',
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
                400: `The request is invalid`,
                401: `Authentication failed - invalid or missing API key`,
                402: `The store's subscription is not active, or the store is deactivated. Every API-keyed request for that store answers \`402\` with \`subscription_expired\` until the subscription is renewed.`,
                403: `The token does not match, or the emailed code does not (\`invalid_confirmation_token\`, \`invalid_person_proof\`) A shopper whose account has been closed receives \`account_closed\`.`,
                404: `Not found`,
                409: `The price changed, the intent is no longer pending or has expired, or a guest confirmation needs its emailed code (\`person_proof_required\`; the masked address is in \`error.details.sent_to\`), or a Subscribe & Save intent must be confirmed on the hosted page (\`hosted_confirmation_required\`), or a line sold out before the hold (\`out_of_stock\`, \`insufficient_stock\`; \`details\` names the variant and the stock)`,
                429: `\`too_many_attempts\` (five wrong codes; \`details.retry_after_seconds\`), \`too_many_codes\` (five codes sent for this intent), or the abuse throttle \`rate_limited\`.`,
                500: `Internal server error. A 5xx response never carries \`details\`.`,
                502: `The confirmation code could not be delivered to the shopper.`,
            },
        });
    }
    /**
     * Cancel a checkout intent
     * Cancels a pending intent and releases its stock hold at once. The answer is the cancelled intent, with the
     * shopper's personal data returned on the same terms as `GET /v1/agent/checkout-intents/{id}`.
     *
     * Who may cancel: a secret key may cancel any intent. An intent prepared for a signed-in shopper, and an
     * intent created with `confirmation_mode` `hosted`, is cancelled with a publishable key only by sending its
     * `confirmation_token` in the body or the credential of the shopper it was prepared for; anything else returns
     * `403 forbidden` (a wrong token returns `403 invalid_confirmation_token`). A guest intent in `token` mode is cancelled with a
     * publishable key and its id.
     *
     * A marketplace intent holds no stock before confirmation, so cancelling it only closes it. A marketplace
     * key finds only its own marketplace's intents. A marketplace secret key cancels any of them. A publishable
     * marketplace key cancels an intent only by sending its `confirmation_token` in the body: a marketplace intent
     * is never prepared for a signed-in shopper, so no shopper credential takes the token's place, and the id
     * alone returns `403 forbidden` (a wrong token returns `403 invalid_confirmation_token`).
     * @returns any The cancelled intent
     * @throws ApiError
     */
    public cancelCheckoutIntent({
        id,
        xAuthToken,
        xExternalAuth,
        xIdpToken,
        requestBody,
    }: {
        /**
         * The checkout intent.
         */
        id: string,
        /**
         * Customer session token from `POST /v1/auth/login` or `POST /v1/auth/verify-otp`. With a publishable key, a credential for the intent's own customer returns the shipping address and `customer_id`. Provide at most one of `x-auth-token`, `x-external-auth`, or `x-idp-token`.
         */
        xAuthToken?: string,
        /**
         * Bring-your-own-auth assertion identifying the customer. With a publishable key, an assertion for the intent's own customer returns the shipping address and `customer_id`. Provide at most one of `x-auth-token`, `x-external-auth`, or `x-idp-token`.
         */
        xExternalAuth?: string,
        /**
         * A raw token from the store's own identity provider. With a publishable key, a token for the intent's own customer returns the shipping address and `customer_id`. Provide at most one of `x-auth-token`, `x-external-auth`, or `x-idp-token`.
         */
        xIdpToken?: string,
        requestBody?: {
            /**
             * The intent's confirmation token. Required with a publishable key and no shopper credential when the intent was prepared for a signed-in shopper or is hosted.
             */
            confirmation_token?: string;
        },
    }): CancelablePromise<{
        data: {
            id?: string;
            status?: 'pending_confirmation' | 'confirmed' | 'expired' | 'cancelled' | 'completed';
            confirmation_mode?: 'token' | 'hosted';
            expires_at?: string;
            order_id?: string | null;
            /**
             * The customer the intent belongs to. Present only for a secret key or the intent's own shopper credential.
             */
            customer_id?: string | null;
            total?: number;
            currency?: string;
            items?: Array<{
                variant_id: string;
                quantity: number;
                /**
                 * Marketplace key only.
                 */
                merchant_store_id?: string;
            }>;
            quote?: {
                lines?: Array<{
                    /**
                     * Marketplace key only.
                     */
                    merchant_store_id?: string | null;
                    /**
                     * Marketplace key only.
                     */
                    merchant_name?: string | null;
                    variant_id?: string;
                    product_id?: string | null;
                    name?: string | null;
                    variant_name?: string | null;
                    sku?: string | null;
                    quantity?: number;
                    unit_price?: number | null;
                    list_price?: number | null;
                    line_total?: number | null;
                    category_name?: string | null;
                    available?: boolean;
                    stock?: number | null;
                    unavailable_reason?: 'not_found' | 'insufficient_stock' | 'no_price' | 'not_available_on_this_marketplace' | 'not_sold_by_that_seller';
                }>;
                marketplace?: boolean;
                sellers?: Array<Record<string, any>>;
                shipping_selections?: Array<Record<string, any>>;
                subtotal?: number;
                discount?: {
                    amount?: number;
                    promotion?: any | null;
                };
                shipping?: {
                    status?: 'quoted' | 'not_configured' | 'not_deliverable' | 'address_required' | 'unavailable';
                    amount?: number | null;
                    description?: string | null;
                    free_threshold?: number | null;
                    is_free?: boolean | null;
                };
                tax?: {
                    status?: 'quoted' | 'address_required' | 'unavailable' | 'not_charged';
                    amount?: number | null;
                    source?: 'automatic' | 'fallback';
                    /**
                     * When true the tax is contained in the line prices and is not added to the total.
                     */
                    prices_include_tax?: boolean;
                };
                grand_total?: number | null;
                /**
                 * True when every line is available and both shipping and tax were priced for the address.
                 */
                total_is_final?: boolean;
                unavailable_count?: number;
                currency?: string | null;
                /**
                 * Where the order is going. Present only for a secret key or the intent's own shopper credential.
                 */
                shipping_address?: any | null;
            };
            /**
             * Marketplace key only — each seller's frozen lines, with `merchant_store_id`, `merchant_name`, `items`, `merchandise_total` and `shipping`.
             */
            sellers?: Array<Record<string, any>>;
            /**
             * Marketplace key only — the marketplace order placed when the shopper confirmed.
             */
            order_group_id?: string | null;
            created_at?: string;
            confirmed_at?: string | null;
            cancelled_at?: string | null;
        };
        /**
         * Where each figure in `data` was read from.
         */
        evidence: Array<{
            source?: string;
            operation?: string;
            id?: string;
            field?: string;
            note?: string;
        }>;
        computed_at: string;
        /**
         * ISO 4217 code every amount in `data` is expressed in.
         */
        currency?: string | null;
        environment: 'production' | 'sandbox';
    }> {
        return this.httpRequest.request({
            method: 'POST',
            url: '/v1/agent/checkout-intents/{id}/cancel',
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
                400: `The request is invalid`,
                401: `Authentication failed - invalid or missing API key`,
                402: `The store's subscription is not active, or the store is deactivated. Every API-keyed request for that store answers \`402\` with \`subscription_expired\` until the subscription is renewed.`,
                403: `The intent needs its confirmation token or the shopper it was prepared for A shopper whose account has been closed receives \`account_closed\`.`,
                404: `Not found`,
                409: `The intent is no longer pending`,
                429: `Too many requests. Besides the two codes every endpoint can answer (\`rate_limited\`, \`quota_exceeded\`), the shopping assistant endpoints answer \`agent_rate_limited\` when one shopper (their sign-in or guest session, with their network address, at this store) or one network address at this store passes the store's fair-use budget. There are two budgets: the tools (search, compare, product context, fit, alternatives, cart insights, quotes and drafts) and the AI helpers (\`interpret\`, \`cart-drafts/from-intent\`), which have a tighter one. Other shoppers at the store are unaffected. \`details\` names the budget, the window and when it resets; wait \`Retry-After\` seconds and retry. Not counted against the monthly quota.
                A guest (a session with no shopper credential) and a signed-in customer have separate budgets. When a guest reaches a guest budget that is lower than the signed-in budget, the code is \`guest_limit_reached\` instead: \`details.scope\` is \`guest\`, \`details.signed_in_limit\` is the signed-in shopper's budget for the same bucket and window, and \`details.sign_in_raises_limit\` is \`true\`. A storefront shows its sign-in prompt for this code and retries after sign-in, or after \`Retry-After\` seconds. A signed-in customer at their budget, and a guest stopped by a per-address or per-store ceiling, or whose budget is not lower than the signed-in one, still get \`agent_rate_limited\`. Both codes carry the same headers.`,
                500: `Internal server error. A 5xx response never carries \`details\`.`,
            },
        });
    }
    /**
     * Get the store's policies
     * The facts a shopper asks before buying: whether the store accepts returns, its return window and
     * reasons, where it ships and the base fees, the payment methods it accepts, and its currencies. With a
     * live key, only payment methods configured for live payments are listed.
     * @returns any The store's policies
     * @throws ApiError
     */
    public getStorePolicies({
        fields,
    }: {
        /**
         * Comma-separated top-level keys of `data` to return, e.g. `fields=grand_total,lines`.
         */
        fields?: string,
    }): CancelablePromise<{
        data: {
            store?: any | null;
            currencies?: any | null;
            payment_methods?: any[] | null;
            shipping?: any | null;
            returns?: Record<string, any>;
        };
        /**
         * Where each figure in `data` was read from.
         */
        evidence: Array<{
            source?: string;
            operation?: string;
            id?: string;
            field?: string;
            note?: string;
        }>;
        computed_at: string;
        /**
         * ISO 4217 code every amount in `data` is expressed in.
         */
        currency?: string | null;
        environment: 'production' | 'sandbox';
    }> {
        return this.httpRequest.request({
            method: 'GET',
            url: '/v1/agent/store-policies',
            query: {
                'fields': fields,
            },
            errors: {
                401: `Authentication failed - invalid or missing API key`,
                402: `The store's subscription is not active, or the store is deactivated. Every API-keyed request for that store answers \`402\` with \`subscription_expired\` until the subscription is renewed.`,
                403: `Insufficient permissions for this key. A GC Connect key that was not granted the operation's scope (for example \`agent:read\` or \`orders:write\`) receives \`insufficient_scope\`, and the message names the scope. A request that needs a secret key (a publishable key on a write, whatever scopes it holds), or a marketplace operator key calling a single-store operation, receives \`forbidden\`. A store whose plan does not include the feature the route belongs to receives \`feature_not_available\`, whatever the key. A publishable key limited to the products that carry any of its tags receives \`out_of_scope\` for a product, variant, promotion, review or quote line outside its slice, and \`endpoint_not_allowed\` on a route that has no slice behaviour.`,
                429: `Too many requests. Besides the two codes every endpoint can answer (\`rate_limited\`, \`quota_exceeded\`), the shopping assistant endpoints answer \`agent_rate_limited\` when one shopper (their sign-in or guest session, with their network address, at this store) or one network address at this store passes the store's fair-use budget. There are two budgets: the tools (search, compare, product context, fit, alternatives, cart insights, quotes and drafts) and the AI helpers (\`interpret\`, \`cart-drafts/from-intent\`), which have a tighter one. Other shoppers at the store are unaffected. \`details\` names the budget, the window and when it resets; wait \`Retry-After\` seconds and retry. Not counted against the monthly quota.
                A guest (a session with no shopper credential) and a signed-in customer have separate budgets. When a guest reaches a guest budget that is lower than the signed-in budget, the code is \`guest_limit_reached\` instead: \`details.scope\` is \`guest\`, \`details.signed_in_limit\` is the signed-in shopper's budget for the same bucket and window, and \`details.sign_in_raises_limit\` is \`true\`. A storefront shows its sign-in prompt for this code and retries after sign-in, or after \`Retry-After\` seconds. A signed-in customer at their budget, and a guest stopped by a per-address or per-store ceiling, or whose budget is not lower than the signed-in one, still get \`agent_rate_limited\`. Both codes carry the same headers.`,
                500: `Internal server error. A 5xx response never carries \`details\`.`,
            },
        });
    }
    /**
     * Get AI credit usage
     * The store's AI credit balance, the state of its automatic recharge and of its hosted helpers,
     * and this month's hosted-helper spend by tool and environment. Requires a secret key.
     * @returns any The usage
     * @throws ApiError
     */
    public getUsage({
        fields,
    }: {
        /**
         * Comma-separated top-level keys of `data` to return, e.g. `fields=grand_total,lines`.
         */
        fields?: string,
    }): CancelablePromise<{
        data: {
            balance_usd?: number;
            expires_at?: string | null;
            hosted_helpers?: Record<string, any>;
            auto_recharge?: Record<string, any>;
            month?: Record<string, any>;
        };
        /**
         * Where each figure in `data` was read from.
         */
        evidence: Array<{
            source?: string;
            operation?: string;
            id?: string;
            field?: string;
            note?: string;
        }>;
        computed_at: string;
        /**
         * ISO 4217 code every amount in `data` is expressed in.
         */
        currency?: string | null;
        environment: 'production' | 'sandbox';
    }> {
        return this.httpRequest.request({
            method: 'GET',
            url: '/v1/agent/usage',
            query: {
                'fields': fields,
            },
            errors: {
                401: `Authentication failed - invalid or missing API key`,
                402: `The store's subscription is not active, or the store is deactivated. Every API-keyed request for that store answers \`402\` with \`subscription_expired\` until the subscription is renewed.`,
                403: `Insufficient permissions for this key. A GC Connect key that was not granted the operation's scope (for example \`agent:read\` or \`orders:write\`) receives \`insufficient_scope\`, and the message names the scope. A request that needs a secret key (a publishable key on a write, whatever scopes it holds), or a marketplace operator key calling a single-store operation, receives \`forbidden\`. A store whose plan does not include the feature the route belongs to receives \`feature_not_available\`, whatever the key. A publishable key limited to the products that carry any of its tags receives \`out_of_scope\` for a product, variant, promotion, review or quote line outside its slice, and \`endpoint_not_allowed\` on a route that has no slice behaviour.`,
                429: `Too many requests. Besides the two codes every endpoint can answer (\`rate_limited\`, \`quota_exceeded\`), the shopping assistant endpoints answer \`agent_rate_limited\` when one shopper (their sign-in or guest session, with their network address, at this store) or one network address at this store passes the store's fair-use budget. There are two budgets: the tools (search, compare, product context, fit, alternatives, cart insights, quotes and drafts) and the AI helpers (\`interpret\`, \`cart-drafts/from-intent\`), which have a tighter one. Other shoppers at the store are unaffected. \`details\` names the budget, the window and when it resets; wait \`Retry-After\` seconds and retry. Not counted against the monthly quota.
                A guest (a session with no shopper credential) and a signed-in customer have separate budgets. When a guest reaches a guest budget that is lower than the signed-in budget, the code is \`guest_limit_reached\` instead: \`details.scope\` is \`guest\`, \`details.signed_in_limit\` is the signed-in shopper's budget for the same bucket and window, and \`details.sign_in_raises_limit\` is \`true\`. A storefront shows its sign-in prompt for this code and retries after sign-in, or after \`Retry-After\` seconds. A signed-in customer at their budget, and a guest stopped by a per-address or per-store ceiling, or whose budget is not lower than the signed-in one, still get \`agent_rate_limited\`. Both codes carry the same headers.`,
                500: `Internal server error. A 5xx response never carries \`details\`.`,
            },
        });
    }
}
