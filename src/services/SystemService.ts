/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { HealthResponse } from '../models/HealthResponse';
import type { StoreInfoResponse } from '../models/StoreInfoResponse';
import type { CancelablePromise } from '../core/CancelablePromise';
import type { BaseHttpRequest } from '../core/BaseHttpRequest';
export class SystemService {
    constructor(public readonly httpRequest: BaseHttpRequest) {}
    /**
     * API information
     * Returns basic API information including version, documentation URL, and available endpoint prefixes.
     * This endpoint does not require authentication.
     *
     * @returns any API information
     * @throws ApiError
     */
    public getApiInfo(): CancelablePromise<{
        name?: string;
        version?: string;
        documentation?: string;
        endpoints?: Array<{
            prefix?: string;
            description?: string;
        }>;
    }> {
        return this.httpRequest.request({
            method: 'GET',
            url: '/',
        });
    }
    /**
     * Health check
     * Returns the health status of the API gateway and all individual services.
     * This endpoint does not require authentication.
     *
     * The gateway probes each service in parallel (3-second timeout per service) and
     * rolls up an overall status:
     * - `ok` — all services healthy (HTTP 200)
     * - `degraded` — one or more services errored or timed out (HTTP 207)
     * - `down` — gateway itself unreachable (detected externally)
     *
     * @returns HealthResponse All services healthy
     * @throws ApiError
     */
    public healthCheck(): CancelablePromise<HealthResponse> {
        return this.httpRequest.request({
            method: 'GET',
            url: '/v1/health',
        });
    }
    /**
     * Get comprehensive store information
     * Returns comprehensive store metadata and configuration in a single API call. Designed for
     * LLMs and AI agents to quickly understand store context without making multiple API calls.
     *
     * **Purpose:**
     * This endpoint consolidates store metadata that would normally require 10+ separate API calls:
     * - Store basic info (name, currencies, timezone, the shopping assistant's name and logo, and the
     * design system as `store.brand`, which is `null` when the store has none; the
     * `store.design_system_updated` webhook event signals that it changed)
     * - Catalog overview (products, categories, collections, brands, specifications)
     * - Pricing configuration (dynamic pricing, customer tiers, rules)
     * - Active promotions (types, counts)
     * - Payment methods (providers, configurations)
     * - Shipping zones (delivery fees, free thresholds)
     * - CMS content (posts, lookbooks)
     * - Feature flags (enabled capabilities)
     * - Store profile summary (support contact, social profiles, published legal documents)
     *
     * **Use Cases:**
     * - AI agents understanding store capabilities before making recommendations
     * - Admin dashboards showing store overview
     * - Integration setup wizards checking store configuration
     * - Mobile apps caching store metadata on startup
     * - Third-party tools discovering available features
     *
     * **Performance:**
     * - Publishable key responses can be cached for up to five minutes. Secret key responses use `Cache-Control: no-store`.
     * - Parallel data fetching for all sections
     * - Optional section filtering to reduce payload size
     * - Typical response time: 50-150ms (cached: 10-20ms)
     *
     * **Selective Loading:**
     * Use the `sections` parameter to request only specific data sections, reducing payload size
     * by 50-80% when you don't need all information.
     *
     * **Single-store only.** This endpoint describes one store. A marketplace operator key has no
     * single store here and receives `403` — use `GET /v1/marketplace/info` for the marketplace's own
     * information, or `GET /v1/marketplace/info?store_id=<merchant>` for one merchant within it.
     *
     * @returns StoreInfoResponse Store information retrieved successfully
     * @throws ApiError
     */
    public getStoreInfo({
        sections,
        cache = true,
    }: {
        /**
         * Comma-separated list of sections to include in the response. Omit to return all sections.
         *
         * **Available Sections:**
         * - `catalog` - Products, categories, collections, brands, specifications
         * - `pricing` - Dynamic pricing configuration and rules
         * - `promotions` - Active promotions and types
         * - `payments` - Payment providers and methods
         * - `shipping` - Delivery zones and fees
         * - `cms` - CMS posts and lookbooks
         * - `features` - Feature flags and capabilities
         * - `custom_fields` - The custom fields the merchant has defined, by record type
         * - `profile` - Contact details, social profiles, published legal documents and legal identity, in summary
         *
         * **Note:** The `store` section is always included regardless of this parameter.
         *
         * **Examples:**
         * - `sections=catalog,features` - Only catalog and features
         * - `sections=payments,shipping` - Only payment and shipping info
         * - Omit parameter - All sections included
         *
         * **Payload Size Reduction:**
         * - Full response: ~15-25KB
         * - `catalog` only: ~8-12KB (50% reduction)
         * - `features,payments`: ~2-3KB (85% reduction)
         *
         * **SDK Usage:**
         *
         */
        sections?: string,
        /**
         * Control cache behavior. Set to `false` to bypass cache and fetch fresh data.
         *
         * **Default:** `true` (use cache if available)
         *
         * **Cache duration:** Up to five minutes for publishable keys. Secret key requests always bypass the response cache.
         *
         * With `cache=false` the response is built from the store's current data, including the
         * `features` flags and their `feature_status`, `X-Cache` is `MISS`, and the response carries
         * `Cache-Control: no-store`, so no cache between the API and the caller keeps it.
         *
         * **When to Bypass Cache:**
         * - After updating store configuration
         * - When a feature's availability matters at this moment (for example
         * `features.agent_hosted_helpers` before calling a hosted helper)
         * - After adding/removing products or categories
         * - After changing payment or shipping settings
         * - When you need real-time data
         *
         * **Cache Headers:**
         * - `X-Cache: HIT` - Response served from the edge cache (`HIT-304` for a 304 on an ETag match)
         * - `X-Cache: MISS` - Response read fresh (`cache=false`)
         * - The header can be absent on other 200 responses
         * - `Cache-Control: public, max-age=300` - Browser/CDN caching
         *
         * **SDK Usage:**
         *
         */
        cache?: boolean,
    }): CancelablePromise<StoreInfoResponse> {
        return this.httpRequest.request({
            method: 'GET',
            url: '/v1/store/info',
            query: {
                'sections': sections,
                'cache': cache,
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
}
