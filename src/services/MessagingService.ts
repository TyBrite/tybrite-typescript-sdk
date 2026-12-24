/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { Message } from '../models/Message';
import type { MessageQuote } from '../models/MessageQuote';
import type { Thread } from '../models/Thread';
import type { CancelablePromise } from '../core/CancelablePromise';
import type { BaseHttpRequest } from '../core/BaseHttpRequest';
export class MessagingService {
    constructor(public readonly httpRequest: BaseHttpRequest) {}
    /**
     * List message threads
     * Returns messaging threads filtered by customer. Supports cursor-based pagination, field
     * filtering, and server-side status/priority/archived/unread filtering. Pinned threads are
     * returned first in the result set.
     *
     * **Marketplace key:** with a marketplace operator or marketplace key the list is the signed-in marketplace
     * shopper's conversations across every seller of that marketplace, newest activity first. The shopper is identified
     * by `x-auth-token` (a marketplace shopper session) or `x-external-auth` (an assertion signed with the marketplace's
     * secret); `customer_id`, `priority`, `thread_type`, `archived` and `fields` are not used, `store_id` narrows the
     * list to one seller, and `limit` is at most 100. Each thread carries `marketplace`, and an `order_inquiry` thread
     * carries `order_help`. No thread carries the shopper's or the seller's email or phone.
     *
     * @returns any Success
     * @throws ApiError
     */
    public listThreads({
        xAuthToken,
        xExternalAuth,
        xIdpToken,
        customerId,
        storeId,
        status,
        priority,
        threadType,
        archived,
        unread,
        limit = 50,
        cursor,
        fields,
    }: {
        /**
         * Session token of a customer signed in through Galactic Core, proving they own the threads being read. Provide exactly one of `x-auth-token`, `x-external-auth`, or `x-idp-token`.
         */
        xAuthToken?: string,
        /**
         * Signed identity assertion for a customer authenticated with your own identity provider. Provide exactly one of `x-auth-token`, `x-external-auth`, or `x-idp-token`.
         */
        xExternalAuth?: string,
        /**
         * A raw token from your own identity provider, which Galactic Core forwards to the store's configured Auth verifier. Verification is fail-closed: if the verifier rejects the token or is unreachable, the request is unauthenticated (`401`). Provide exactly one of `x-auth-token`, `x-external-auth`, or `x-idp-token`.
         */
        xIdpToken?: string,
        /**
         * Customer UUID to filter threads by. Required with a store key; not used with a marketplace key.
         */
        customerId?: string,
        /**
         * Marketplace key only. Limits the list to the conversations with this seller.
         */
        storeId?: string,
        /**
         * Filter threads by status
         */
        status?: 'active' | 'resolved' | 'closed' | 'escalated' | 'pending',
        /**
         * Filter by priority level
         */
        priority?: 'urgent' | 'high' | 'normal' | 'low',
        /**
         * Filter by thread type
         */
        threadType?: 'general' | 'order_inquiry' | 'product_inquiry' | 'support' | 'complaint' | 'delivery' | 'return' | 'refund' | 'technical' | 'dispute',
        /**
         * true = archived threads only, false = non-archived only, omit = no filter
         */
        archived?: boolean,
        /**
         * Set to true to return only threads with unread messages for the shopper (`unread_count_customer` > 0).
         */
        unread?: boolean,
        limit?: number,
        /**
         * Opaque cursor from `pagination.next_cursor`. An invalid cursor answers 400 `invalid_cursor`.
         */
        cursor?: string,
        /**
         * Comma-separated list of fields to include in the response.
         *
         * **Allowed Fields:**
         * - `id`, `customer_id`, `customer_name`, `customer_email`, `customer_phone`
         * - `store_name`, `store_avatar`, `order_id`, `product_id`, `source_thread_id`
         * - `subject`, `thread_type`, `status`, `priority`
         * - `last_message_at`, `last_message_by`, `unread_count_customer`, `unread_count_store`
         * - `customer_last_read_at`, `store_last_read_at`
         * - `is_archived`, `is_muted`, `is_pinned`
         * - `created_at`, `updated_at`
         *
         */
        fields?: string,
    }): CancelablePromise<{
        threads?: Array<(Thread & {
            /**
             * Present on a conversation opened through a marketplace. Discloses that the marketplace can read the conversation and join it, and whether it has.
             */
            marketplace?: {
                /**
                 * The marketplace's name.
                 */
                name?: string;
                operator_can_read?: boolean;
                /**
                 * A sentence to show the shopper beside the conversation.
                 */
                notice?: string;
                operator_joined?: boolean;
                /**
                 * When true the marketplace has paused the shopper's replies.
                 */
                restricted?: boolean;
            };
            /**
             * Present on a marketplace `order_inquiry` conversation: the endpoints that act on the order. A conversation never opens a return or a dispute.
             */
            order_help?: {
                returns?: string;
                return_eligibility?: string;
                disputes?: string;
            };
        })>;
        pagination?: {
            limit?: number;
            next_cursor?: string | null;
            has_more?: boolean;
        };
    }> {
        return this.httpRequest.request({
            method: 'GET',
            url: '/v1/messaging/threads',
            headers: {
                'x-auth-token': xAuthToken,
                'x-external-auth': xExternalAuth,
                'x-idp-token': xIdpToken,
            },
            query: {
                'customer_id': customerId,
                'store_id': storeId,
                'status': status,
                'priority': priority,
                'thread_type': threadType,
                'archived': archived,
                'unread': unread,
                'limit': limit,
                'cursor': cursor,
                'fields': fields,
            },
            errors: {
                400: `\`invalid_request\` when \`customer_id\` is missing (store key) or not a UUID, or when \`status\`, \`priority\`, \`thread_type\`, \`archived\` or \`unread\` is not one of its listed values; \`invalid_cursor\` when \`cursor\` is not one this endpoint issued.`,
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
     * Get thread details
     * Returns one thread of the shopper who owns it. With a marketplace operator or marketplace key the thread is the
     * signed-in marketplace shopper's own conversation in that marketplace and environment (any other answers `404`),
     * and it carries `marketplace` (and `order_help` on an `order_inquiry` thread) in place of contact details.
     *
     * @returns any Success
     * @throws ApiError
     */
    public getThread({
        id,
        xAuthToken,
        xExternalAuth,
        xIdpToken,
        fields,
    }: {
        id: string,
        /**
         * Customer session access_token. Required to prove ownership of the thread/message being accessed.
         */
        xAuthToken?: string,
        /**
         * Bring-your-own-auth assertion for stores that manage authentication in an external identity provider (Auth0, Clerk, Cognito, Firebase, NextAuth, SSO). The resolved customer is used as the message author / thread participant.
         *
         * Format: `<base64url(JSON)>.<base64url(HMAC-SHA256(JSON))>` where the JSON is `{ "external_id": "...", "iat": <unix>, "exp": <unix> }` and the HMAC is keyed on the store's `hmac_secret`. Claim lifetime capped at 300 seconds. Provide exactly one of `x-auth-token`, `x-external-auth`, or `x-idp-token`.
         *
         */
        xExternalAuth?: string,
        /**
         * A raw token from the store's own identity provider (e.g. a Firebase ID token). Galactic Core forwards it to the store's configured Auth verifier, which validates it against the provider and returns the identity; the resolved customer is used as the message author / thread participant.
         *
         * Use this when the store wants Galactic Core to verify tokens on its behalf rather than signing an assertion itself. Verification is fail-closed: if the verifier rejects the token or is unreachable, the request is unauthenticated (`401`). Requires an Auth verifier to be configured for the store. Provide exactly one of `x-auth-token`, `x-external-auth`, or `x-idp-token`.
         *
         */
        xIdpToken?: string,
        /**
         * Comma-separated list of fields to include in the response.
         *
         * **Allowed Fields:**
         * - `id`, `customer_id`, `customer_name`, `customer_email`, `customer_phone`
         * - `store_name`, `store_avatar`, `order_id`, `product_id`, `source_thread_id`
         * - `subject`, `thread_type`, `status`, `priority`
         * - `last_message_at`, `last_message_by`, `unread_count_customer`, `unread_count_store`
         * - `customer_last_read_at`, `store_last_read_at`
         * - `is_archived`, `is_muted`, `is_pinned`
         * - `created_at`, `updated_at`
         *
         */
        fields?: string,
    }): CancelablePromise<(Thread & {
        /**
         * Present on a conversation opened through a marketplace. Discloses that the marketplace can read the conversation and join it, and whether it has.
         */
        marketplace?: {
            /**
             * The marketplace's name.
             */
            name?: string;
            operator_can_read?: boolean;
            /**
             * A sentence to show the shopper beside the conversation.
             */
            notice?: string;
            operator_joined?: boolean;
            /**
             * When true the marketplace has paused the shopper's replies.
             */
            restricted?: boolean;
        };
        /**
         * Present on a marketplace `order_inquiry` conversation: the endpoints that act on the order. A conversation never opens a return or a dispute.
         */
        order_help?: {
            returns?: string;
            return_eligibility?: string;
            disputes?: string;
        };
    })> {
        return this.httpRequest.request({
            method: 'GET',
            url: '/v1/messaging/threads/{id}',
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
     * Update thread
     * Archive, mute or pin the customer's own thread, or close it (`status: closed`).
     * A customer cannot change a thread's priority or set any other status; those
     * requests are refused with `403`, and a value outside the allowed list is `400`.
     *
     * @returns any Thread updated successfully
     * @throws ApiError
     */
    public updateThread({
        id,
        requestBody,
        xAuthToken,
        xExternalAuth,
        xIdpToken,
    }: {
        id: string,
        requestBody: {
            /**
             * The only status a customer can set. Closing a thread removes it from the store's open inbox.
             */
            status?: 'closed';
            /**
             * A customer cannot change a thread's priority. A valid priority (`low`, `normal`, `high`, `urgent`) is refused with `403`; any other value is `400`.
             */
            priority?: string;
            /**
             * Set to true to archive, false to unarchive
             */
            archived?: boolean;
            /**
             * Set to true to mute, false to unmute
             */
            muted?: boolean;
            /**
             * Set to true to pin, false to unpin
             */
            pinned?: boolean;
        },
        /**
         * Customer session access_token. Required to prove ownership of the thread/message being accessed.
         */
        xAuthToken?: string,
        /**
         * Bring-your-own-auth assertion for stores that manage authentication in an external identity provider (Auth0, Clerk, Cognito, Firebase, NextAuth, SSO). The resolved customer is used as the message author / thread participant.
         *
         * Format: `<base64url(JSON)>.<base64url(HMAC-SHA256(JSON))>` where the JSON is `{ "external_id": "...", "iat": <unix>, "exp": <unix> }` and the HMAC is keyed on the store's `hmac_secret`. Claim lifetime capped at 300 seconds. Provide exactly one of `x-auth-token`, `x-external-auth`, or `x-idp-token`.
         *
         */
        xExternalAuth?: string,
        /**
         * A raw token from the store's own identity provider (e.g. a Firebase ID token). Galactic Core forwards it to the store's configured Auth verifier, which validates it against the provider and returns the identity; the resolved customer is used as the message author / thread participant.
         *
         * Use this when the store wants Galactic Core to verify tokens on its behalf rather than signing an assertion itself. Verification is fail-closed: if the verifier rejects the token or is unreachable, the request is unauthenticated (`401`). Requires an Auth verifier to be configured for the store. Provide exactly one of `x-auth-token`, `x-external-auth`, or `x-idp-token`.
         *
         */
        xIdpToken?: string,
    }): CancelablePromise<{
        thread?: {
            id?: string;
            status?: string;
            priority?: string;
            is_archived?: boolean;
            is_muted?: boolean;
            is_pinned?: boolean;
            updated_at?: string;
        };
    }> {
        return this.httpRequest.request({
            method: 'PATCH',
            url: '/v1/messaging/threads/{id}',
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
                404: `Resource not found`,
                429: `Too many requests. Three distinct \`429\` codes: \`rate_limited\` (an abuse throttle — too many requests too fast; carries an \`X-RateLimit-Scope: abuse\` header and is NOT counted against your monthly quota), \`guest_limit_reached\` (the same per-address throttle, answered to a guest, a request with no shopper credential, whose per-address hourly budget at this store is lower than a signed-in shopper's) and \`quota_exceeded\` (your plan's monthly request allowance is reached).
                \`guest_limit_reached\` carries \`details\`: \`scope\` is \`guest\`, \`bucket\` is \`browse\`, \`limit\` is the guest budget, \`window_seconds\` is \`3600\`, \`remaining\` is \`0\`, \`reset\` and \`retry_after\` say when the hour ends, \`signed_in_limit\` is the signed-in shopper's budget and \`sign_in_raises_limit\` is \`true\`. A storefront shows its sign-in prompt for this code. A signed-in shopper, and a guest whose budget is not lower than the signed-in one, get \`rate_limited\`.
                On a throttle refusal (\`rate_limited\`, \`guest_limit_reached\`) \`X-RateLimit-Limit\`, \`X-RateLimit-Remaining\` and \`X-RateLimit-Reset\` describe the window that refused the request (the hour, the day or the per-address hour) and \`Retry-After\` is the time until it ends. On \`quota_exceeded\` they describe the monthly allowance.`,
                500: `Internal server error. A 5xx response never carries \`details\`.`,
            },
        });
    }
    /**
     * Get messages in a thread
     * Returns messages in a thread. Soft-deleted messages and the store's internal notes are always excluded.
     * Supports cursor-based pagination and sort order (default: oldest first).
     *
     * **Marketplace key:** the thread must be the signed-in marketplace shopper's own. A page is the newest `limit`
     * messages (at most 200) before the cursor, returned oldest first, and `next_cursor` walks back to older messages;
     * `order` and `fields` are not used. A message from the marketplace itself has `sender_type: system` and the
     * marketplace's name as `sender_name`. No message carries a staff member's id.
     *
     * @returns any Success
     * @throws ApiError
     */
    public getThreadMessages({
        id,
        xAuthToken,
        xExternalAuth,
        xIdpToken,
        limit = 50,
        cursor,
        order = 'asc',
        fields,
    }: {
        id: string,
        /**
         * Customer session access_token. Required to prove ownership of the thread/message being accessed.
         */
        xAuthToken?: string,
        /**
         * Bring-your-own-auth assertion for stores that manage authentication in an external identity provider (Auth0, Clerk, Cognito, Firebase, NextAuth, SSO). The resolved customer is used as the message author / thread participant.
         *
         * Format: `<base64url(JSON)>.<base64url(HMAC-SHA256(JSON))>` where the JSON is `{ "external_id": "...", "iat": <unix>, "exp": <unix> }` and the HMAC is keyed on the store's `hmac_secret`. Claim lifetime capped at 300 seconds. Provide exactly one of `x-auth-token`, `x-external-auth`, or `x-idp-token`.
         *
         */
        xExternalAuth?: string,
        /**
         * A raw token from the store's own identity provider (e.g. a Firebase ID token). Galactic Core forwards it to the store's configured Auth verifier, which validates it against the provider and returns the identity; the resolved customer is used as the message author / thread participant.
         *
         * Use this when the store wants Galactic Core to verify tokens on its behalf rather than signing an assertion itself. Verification is fail-closed: if the verifier rejects the token or is unreachable, the request is unauthenticated (`401`). Requires an Auth verifier to be configured for the store. Provide exactly one of `x-auth-token`, `x-external-auth`, or `x-idp-token`.
         *
         */
        xIdpToken?: string,
        limit?: number,
        /**
         * Cursor for pagination (base64-encoded created_at value)
         */
        cursor?: string,
        /**
         * Sort order — asc (oldest first, default) or desc (newest first)
         */
        order?: 'asc' | 'desc',
        /**
         * Comma-separated list of fields to include in the response.
         *
         * **Allowed Fields:**
         * - `id`, `message_content`, `message_type`, `sender_type`, `sender_id`
         * - `sender_name`, `attachments`, `metadata`, `message_status`, `read_at`
         * - `is_edited`, `is_deleted`, `reply_to`
         * - `created_at`, `updated_at`
         *
         */
        fields?: string,
    }): CancelablePromise<{
        messages?: Array<Message>;
        pagination?: {
            limit?: number;
            next_cursor?: string | null;
            has_more?: boolean;
        };
    }> {
        return this.httpRequest.request({
            method: 'GET',
            url: '/v1/messaging/threads/{id}/messages',
            path: {
                'id': id,
            },
            headers: {
                'x-auth-token': xAuthToken,
                'x-external-auth': xExternalAuth,
                'x-idp-token': xIdpToken,
            },
            query: {
                'limit': limit,
                'cursor': cursor,
                'order': order,
                'fields': fields,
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
     * Send a message to a thread
     * Append a new message to an existing conversation thread on behalf of the
     * signed-in shopper. The store sees it in their admin inbox and can reply;
     * the reply streams back to the shopper live over the realtime WebSocket
     * (see `subscribeThread`).
     *
     * **Auth:** API key in `Authorization: Bearer` (a **publishable** key is fine —
     * this is a browser-origin storefront write) **plus** the shopper's customer
     * session token in `x-auth-token`. The token must own the thread, otherwise
     * the request returns `403`.
     *
     * **Body field:** the message text goes in `message`. (Note the sibling
     * `editMessage` endpoint uses `message_content` instead.)
     *
     * **Answering one message:** `reply_to_message_id` names the message this one answers. Reading the conversation
     * returns it on the answer as `reply_to`, with the sender and the first 200 characters.
     *
     * @returns any Message sent
     * @throws ApiError
     */
    public sendMessage({
        id,
        requestBody,
        xAuthToken,
        xExternalAuth,
        xIdpToken,
    }: {
        id: string,
        requestBody: {
            message: string;
            /**
             * The message being answered. It must be in the same conversation and not deleted; anything else answers
             * `400` with the code `reply_to_not_found`.
             *
             */
            reply_to_message_id?: string | null;
        },
        /**
         * Customer session access_token. Required to prove ownership of the thread/message being accessed.
         */
        xAuthToken?: string,
        /**
         * Bring-your-own-auth assertion for stores that manage authentication in an external identity provider (Auth0, Clerk, Cognito, Firebase, NextAuth, SSO). The resolved customer is used as the message author / thread participant.
         *
         * Format: `<base64url(JSON)>.<base64url(HMAC-SHA256(JSON))>` where the JSON is `{ "external_id": "...", "iat": <unix>, "exp": <unix> }` and the HMAC is keyed on the store's `hmac_secret`. Claim lifetime capped at 300 seconds. Provide exactly one of `x-auth-token`, `x-external-auth`, or `x-idp-token`.
         *
         */
        xExternalAuth?: string,
        /**
         * A raw token from the store's own identity provider (e.g. a Firebase ID token). Galactic Core forwards it to the store's configured Auth verifier, which validates it against the provider and returns the identity; the resolved customer is used as the message author / thread participant.
         *
         * Use this when the store wants Galactic Core to verify tokens on its behalf rather than signing an assertion itself. Verification is fail-closed: if the verifier rejects the token or is unreachable, the request is unauthenticated (`401`). Requires an Auth verifier to be configured for the store. Provide exactly one of `x-auth-token`, `x-external-auth`, or `x-idp-token`.
         *
         */
        xIdpToken?: string,
    }): CancelablePromise<{
        message?: {
            id?: string;
            created_at?: string;
        };
    }> {
        return this.httpRequest.request({
            method: 'POST',
            url: '/v1/messaging/threads/{id}/messages',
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
                404: `Resource not found`,
                429: `Too many requests. Three distinct \`429\` codes: \`rate_limited\` (an abuse throttle — too many requests too fast; carries an \`X-RateLimit-Scope: abuse\` header and is NOT counted against your monthly quota), \`guest_limit_reached\` (the same per-address throttle, answered to a guest, a request with no shopper credential, whose per-address hourly budget at this store is lower than a signed-in shopper's) and \`quota_exceeded\` (your plan's monthly request allowance is reached).
                \`guest_limit_reached\` carries \`details\`: \`scope\` is \`guest\`, \`bucket\` is \`browse\`, \`limit\` is the guest budget, \`window_seconds\` is \`3600\`, \`remaining\` is \`0\`, \`reset\` and \`retry_after\` say when the hour ends, \`signed_in_limit\` is the signed-in shopper's budget and \`sign_in_raises_limit\` is \`true\`. A storefront shows its sign-in prompt for this code. A signed-in shopper, and a guest whose budget is not lower than the signed-in one, get \`rate_limited\`.
                On a throttle refusal (\`rate_limited\`, \`guest_limit_reached\`) \`X-RateLimit-Limit\`, \`X-RateLimit-Remaining\` and \`X-RateLimit-Reset\` describe the window that refused the request (the hour, the day or the per-address hour) and \`Retry-After\` is the time until it ends. On \`quota_exceeded\` they describe the monthly allowance.`,
                500: `Internal server error. A 5xx response never carries \`details\`.`,
            },
        });
    }
    /**
     * Start a new conversation
     * Open a new message thread with the store and post the shopper's first
     * message in one call. Returns the created thread (with its `id`), which you
     * then use to send follow-ups (`sendMessage`) and read replies.
     *
     * **Auth:** API key in `Authorization: Bearer` (a **publishable** key is fine —
     * this is a browser-origin storefront write) **plus** the shopper's customer
     * session token in `x-auth-token` when you pass `customer_id` (the token must
     * own that customer, otherwise `403`).
     *
     * With a customer session token (and no `customer_id`) the thread belongs to
     * that customer. With neither it is a guest thread the store can answer by
     * email. The thread and the first message are created together or not at all.
     * A guest thread needs `customer_email`: the store's replies are emailed there with a
     * link the guest uses to read the conversation and answer (`viewGuestThread`,
     * `replyToGuestThread`).
     *
     * **Priority:** a shopper cannot set it. A publishable key, or any request carrying a
     * customer credential, that sends `priority` is refused `403` and the thread starts as
     * `normal`. A secret key with no customer credential may send `low`, `normal`, `high`
     * or `urgent`.
     * `order_id` and `product_id` must belong to the store.
     *
     * **`thread_type`** classifies the inquiry: `general`, `order_inquiry`,
     * `product_inquiry`, `support`, `complaint`, `delivery`, `return`, `refund`,
     * `technical`, or `dispute` (a conversation about a dispute over an order or product). A shopper may open a
     * `dispute` thread.
     *
     * **`source_thread_id`** opens the conversation from an earlier one of the same shopper, so the store sees the
     * history in one place. It must be a thread of this shopper in the same store and environment (otherwise `400`);
     * when `order_id` or `product_id` is omitted, the earlier thread's value is used.
     *
     * With a store key, `customer_name` and `customer_email` are required (`400` otherwise).
     *
     * **Marketplace key:** with a marketplace operator or marketplace key the conversation is with ONE seller, named
     * by `store_id`, which must be active in that marketplace (`404` otherwise). The shopper is either signed in
     * (`x-auth-token` with a marketplace shopper session, or `x-external-auth` signed with the marketplace's secret)
     * or a guest, who must send `customer_email`; the store's replies reach the guest by email with a link for
     * `viewGuestThread` and `replyToGuestThread`. `thread_type` is `general` (contact the shop), `product_inquiry`
     * (needs `product_id`, a product of that seller) or `order_inquiry` (needs `order_id`). Help with an order is for
     * the signed-in shopper who placed it: a guest is answered `401`, and an order outside the shopper's purchases in
     * this marketplace `404`; the thread carries `order_help`, which points at returns and disputes. `customer_name`
     * is the name the seller sees and may not contain an email address or a phone number; `customer_phone`,
     * `customer_id`, `source_thread_id` and `priority` are refused. Neither side ever receives the other's email or
     * phone: a signed-in shopper's reply notices go to the address their credential carries. The marketplace can read
     * the conversation and join it, which the answer's `marketplace` discloses. At most 30 new conversations an hour
     * per address (10 at one seller), 10 per signed-in shopper or guest email, and 3 at one seller per shopper.
     *
     * @returns any Conversation created
     * @throws ApiError
     */
    public createConversation({
        requestBody,
        storeId,
        xForwardedShopperIp,
        xAuthToken,
        xExternalAuth,
        xIdpToken,
    }: {
        requestBody: {
            /**
             * Optional — links thread to an existing customer record
             */
            customer_id?: string;
            customer_name?: string;
            customer_email?: string;
            customer_phone?: string;
            subject: string;
            message: string;
            order_id?: string;
            /**
             * The earlier thread of this shopper that this conversation continues from.
             */
            source_thread_id?: string;
            product_id?: string;
            /**
             * Server-side callers only (a secret key with no customer credential). Any value from a publishable key or a request with a customer credential is refused with `403`; the thread then starts as `normal`.
             */
            priority?: 'low' | 'normal' | 'high' | 'urgent';
            thread_type?: 'general' | 'order_inquiry' | 'product_inquiry' | 'support' | 'complaint' | 'delivery' | 'return' | 'refund' | 'technical' | 'dispute';
        },
        /**
         * Marketplace key only, and required with one. The seller the shopper is writing to.
         */
        storeId?: string,
        /**
         * The shopper's IP address, sent by a server calling with a secret key so each shopper has their own rate-limit budget. Honoured on a secret key only; without it every request on that key counts as one address.
         */
        xForwardedShopperIp?: string,
        /**
         * Customer session access_token. Required when body.customer_id is supplied so the gateway can prove the caller owns that customer record.
         */
        xAuthToken?: string,
        /**
         * Bring-your-own-auth assertion for stores that manage authentication in an external identity provider (Auth0, Clerk, Cognito, Firebase, NextAuth, SSO). The resolved customer is used as the message author / thread participant.
         *
         * Format: `<base64url(JSON)>.<base64url(HMAC-SHA256(JSON))>` where the JSON is `{ "external_id": "...", "iat": <unix>, "exp": <unix> }` and the HMAC is keyed on the store's `hmac_secret`. Claim lifetime capped at 300 seconds. Provide exactly one of `x-auth-token`, `x-external-auth`, or `x-idp-token`.
         *
         */
        xExternalAuth?: string,
        /**
         * A raw token from the store's own identity provider (e.g. a Firebase ID token). Galactic Core forwards it to the store's configured Auth verifier, which validates it against the provider and returns the identity; the resolved customer is used as the message author / thread participant.
         *
         * Use this when the store wants Galactic Core to verify tokens on its behalf rather than signing an assertion itself. Verification is fail-closed: if the verifier rejects the token or is unreachable, the request is unauthenticated (`401`). Requires an Auth verifier to be configured for the store. Provide exactly one of `x-auth-token`, `x-external-auth`, or `x-idp-token`.
         *
         */
        xIdpToken?: string,
    }): CancelablePromise<{
        thread?: {
            id?: string;
            subject?: string;
            status?: string;
            priority?: string;
            /**
             * What the conversation is about. Inferred from the request when not supplied: `order_inquiry` when `order_id` is given, `product_inquiry` when `product_id` is given, otherwise `general`.
             */
            thread_type?: 'general' | 'order_inquiry' | 'product_inquiry' | 'support' | 'complaint' | 'delivery' | 'return' | 'refund' | 'technical' | 'dispute';
            /**
             * The order this conversation is about, echoed from the request.
             */
            order_id?: string | null;
            /**
             * The product this conversation is about, echoed from the request.
             */
            product_id?: string | null;
            /**
             * Marketplace key only. The seller the conversation is with.
             */
            store_id?: string;
            /**
             * Marketplace key only. The seller's name.
             */
            store_name?: string;
            /**
             * Present on a conversation opened through a marketplace. Discloses that the marketplace can read the conversation and join it, and whether it has.
             */
            marketplace?: {
                /**
                 * The marketplace's name.
                 */
                name?: string;
                operator_can_read?: boolean;
                /**
                 * A sentence to show the shopper beside the conversation.
                 */
                notice?: string;
                operator_joined?: boolean;
                /**
                 * When true the marketplace has paused the shopper's replies.
                 */
                restricted?: boolean;
            };
            /**
             * Present on a marketplace `order_inquiry` conversation: the endpoints that act on the order. A conversation never opens a return or a dispute.
             */
            order_help?: {
                returns?: string;
                return_eligibility?: string;
                disputes?: string;
            };
        };
        message?: {
            id?: string;
            created_at?: string;
        };
    }> {
        return this.httpRequest.request({
            method: 'POST',
            url: '/v1/messaging/conversations',
            headers: {
                'X-Forwarded-Shopper-Ip': xForwardedShopperIp,
                'x-auth-token': xAuthToken,
                'x-external-auth': xExternalAuth,
                'x-idp-token': xIdpToken,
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
                404: `Marketplace key only. The seller is not active in this marketplace, or the order is not the shopper's.`,
                429: `Too many requests. Three distinct \`429\` codes: \`rate_limited\` (an abuse throttle — too many requests too fast; carries an \`X-RateLimit-Scope: abuse\` header and is NOT counted against your monthly quota), \`guest_limit_reached\` (the same per-address throttle, answered to a guest, a request with no shopper credential, whose per-address hourly budget at this store is lower than a signed-in shopper's) and \`quota_exceeded\` (your plan's monthly request allowance is reached).
                \`guest_limit_reached\` carries \`details\`: \`scope\` is \`guest\`, \`bucket\` is \`browse\`, \`limit\` is the guest budget, \`window_seconds\` is \`3600\`, \`remaining\` is \`0\`, \`reset\` and \`retry_after\` say when the hour ends, \`signed_in_limit\` is the signed-in shopper's budget and \`sign_in_raises_limit\` is \`true\`. A storefront shows its sign-in prompt for this code. A signed-in shopper, and a guest whose budget is not lower than the signed-in one, get \`rate_limited\`.
                On a throttle refusal (\`rate_limited\`, \`guest_limit_reached\`) \`X-RateLimit-Limit\`, \`X-RateLimit-Remaining\` and \`X-RateLimit-Reset\` describe the window that refused the request (the hour, the day or the per-address hour) and \`Retry-After\` is the time until it ends. On \`quota_exceeded\` they describe the monthly allowance.`,
                500: `Internal server error. A 5xx response never carries \`details\`.`,
            },
        });
    }
    /**
     * Mark thread as read
     * Marks the thread as read by the shopper: resets `unread_count_customer` to 0 and marks the store's messages
     * in the thread as `read`. Requires the shopper's session credential (`x-auth-token` or `x-external-auth`);
     * a publishable key is accepted.
     *
     * @returns any Thread marked as read
     * @throws ApiError
     */
    public markThreadRead({
        id,
        xAuthToken,
        xExternalAuth,
        xIdpToken,
    }: {
        id: string,
        /**
         * Customer session access_token. Required to prove ownership of the thread/message being accessed.
         */
        xAuthToken?: string,
        /**
         * Bring-your-own-auth assertion for stores that manage authentication in an external identity provider (Auth0, Clerk, Cognito, Firebase, NextAuth, SSO). The resolved customer is used as the message author / thread participant.
         *
         * Format: `<base64url(JSON)>.<base64url(HMAC-SHA256(JSON))>` where the JSON is `{ "external_id": "...", "iat": <unix>, "exp": <unix> }` and the HMAC is keyed on the store's `hmac_secret`. Claim lifetime capped at 300 seconds. Provide exactly one of `x-auth-token`, `x-external-auth`, or `x-idp-token`.
         *
         */
        xExternalAuth?: string,
        /**
         * A raw token from the store's own identity provider (e.g. a Firebase ID token). Galactic Core forwards it to the store's configured Auth verifier, which validates it against the provider and returns the identity; the resolved customer is used as the message author / thread participant.
         *
         * Use this when the store wants Galactic Core to verify tokens on its behalf rather than signing an assertion itself. Verification is fail-closed: if the verifier rejects the token or is unreachable, the request is unauthenticated (`401`). Requires an Auth verifier to be configured for the store. Provide exactly one of `x-auth-token`, `x-external-auth`, or `x-idp-token`.
         *
         */
        xIdpToken?: string,
    }): CancelablePromise<{
        success?: boolean;
        thread_id?: string;
    }> {
        return this.httpRequest.request({
            method: 'POST',
            url: '/v1/messaging/threads/{id}/read',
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
     * Edit message
     * Edits the content of one of the customer's **own** messages. Sets `is_edited = true` and
     * records `edited_at`. Cannot edit a soft-deleted message.
     *
     * This is a customer-self write: it works with a **publishable** key plus the customer's session
     * token in `x-auth-token` (the same browser-origin pattern as cart/wishlist writes). The session
     * token proves ownership of the message; a customer can only edit messages they sent. A message
     * sent by someone else answers `404 not_found`, exactly as a message that does not exist does.
     *
     * @returns any Message updated
     * @throws ApiError
     */
    public editMessage({
        id,
        requestBody,
        xAuthToken,
        xExternalAuth,
        xIdpToken,
    }: {
        id: string,
        requestBody: {
            /**
             * The new text. It is trimmed; a value that is empty after trimming answers 400.
             */
            message_content: string;
        },
        /**
         * Customer session access_token. Required to prove ownership of the thread/message being accessed.
         */
        xAuthToken?: string,
        /**
         * Bring-your-own-auth assertion for stores that manage authentication in an external identity provider (Auth0, Clerk, Cognito, Firebase, NextAuth, SSO). The resolved customer is used as the message author / thread participant.
         *
         * Format: `<base64url(JSON)>.<base64url(HMAC-SHA256(JSON))>` where the JSON is `{ "external_id": "...", "iat": <unix>, "exp": <unix> }` and the HMAC is keyed on the store's `hmac_secret`. Claim lifetime capped at 300 seconds. Provide exactly one of `x-auth-token`, `x-external-auth`, or `x-idp-token`.
         *
         */
        xExternalAuth?: string,
        /**
         * A raw token from the store's own identity provider (e.g. a Firebase ID token). Galactic Core forwards it to the store's configured Auth verifier, which validates it against the provider and returns the identity; the resolved customer is used as the message author / thread participant.
         *
         * Use this when the store wants Galactic Core to verify tokens on its behalf rather than signing an assertion itself. Verification is fail-closed: if the verifier rejects the token or is unreachable, the request is unauthenticated (`401`). Requires an Auth verifier to be configured for the store. Provide exactly one of `x-auth-token`, `x-external-auth`, or `x-idp-token`.
         *
         */
        xIdpToken?: string,
    }): CancelablePromise<{
        message?: {
            id?: string;
            message_content?: string;
            is_edited?: boolean;
            edited_at?: string;
            updated_at?: string;
        };
    }> {
        return this.httpRequest.request({
            method: 'PATCH',
            url: '/v1/messaging/messages/{id}',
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
                404: `Resource not found`,
                429: `Too many requests. Three distinct \`429\` codes: \`rate_limited\` (an abuse throttle — too many requests too fast; carries an \`X-RateLimit-Scope: abuse\` header and is NOT counted against your monthly quota), \`guest_limit_reached\` (the same per-address throttle, answered to a guest, a request with no shopper credential, whose per-address hourly budget at this store is lower than a signed-in shopper's) and \`quota_exceeded\` (your plan's monthly request allowance is reached).
                \`guest_limit_reached\` carries \`details\`: \`scope\` is \`guest\`, \`bucket\` is \`browse\`, \`limit\` is the guest budget, \`window_seconds\` is \`3600\`, \`remaining\` is \`0\`, \`reset\` and \`retry_after\` say when the hour ends, \`signed_in_limit\` is the signed-in shopper's budget and \`sign_in_raises_limit\` is \`true\`. A storefront shows its sign-in prompt for this code. A signed-in shopper, and a guest whose budget is not lower than the signed-in one, get \`rate_limited\`.
                On a throttle refusal (\`rate_limited\`, \`guest_limit_reached\`) \`X-RateLimit-Limit\`, \`X-RateLimit-Remaining\` and \`X-RateLimit-Reset\` describe the window that refused the request (the hour, the day or the per-address hour) and \`Retry-After\` is the time until it ends. On \`quota_exceeded\` they describe the monthly allowance.`,
                500: `Internal server error. A 5xx response never carries \`details\`.`,
            },
        });
    }
    /**
     * Delete message
     * Soft-deletes one of the customer's **own** messages (returns `success`, `message_id`, and the
     * `deleted_at` timestamp).
     *
     * This is a customer-self write: it works with a **publishable** key plus the customer's session
     * token in `x-auth-token` (the same browser-origin pattern as cart/wishlist writes). The session
     * token proves ownership; a customer can only delete messages they sent.
     *
     * @returns any Message soft-deleted
     * @throws ApiError
     */
    public deleteMessage({
        id,
        xAuthToken,
        xExternalAuth,
        xIdpToken,
    }: {
        id: string,
        /**
         * Customer session access_token. Required to prove ownership of the thread/message being accessed.
         */
        xAuthToken?: string,
        /**
         * Bring-your-own-auth assertion for stores that manage authentication in an external identity provider (Auth0, Clerk, Cognito, Firebase, NextAuth, SSO). The resolved customer is used as the message author / thread participant.
         *
         * Format: `<base64url(JSON)>.<base64url(HMAC-SHA256(JSON))>` where the JSON is `{ "external_id": "...", "iat": <unix>, "exp": <unix> }` and the HMAC is keyed on the store's `hmac_secret`. Claim lifetime capped at 300 seconds. Provide exactly one of `x-auth-token`, `x-external-auth`, or `x-idp-token`.
         *
         */
        xExternalAuth?: string,
        /**
         * A raw token from the store's own identity provider (e.g. a Firebase ID token). Galactic Core forwards it to the store's configured Auth verifier, which validates it against the provider and returns the identity; the resolved customer is used as the message author / thread participant.
         *
         * Use this when the store wants Galactic Core to verify tokens on its behalf rather than signing an assertion itself. Verification is fail-closed: if the verifier rejects the token or is unreachable, the request is unauthenticated (`401`). Requires an Auth verifier to be configured for the store. Provide exactly one of `x-auth-token`, `x-external-auth`, or `x-idp-token`.
         *
         */
        xIdpToken?: string,
    }): CancelablePromise<{
        success?: boolean;
        message_id?: string;
        deleted_at?: string;
    }> {
        return this.httpRequest.request({
            method: 'DELETE',
            url: '/v1/messaging/messages/{id}',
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
     * Subscribe to a thread's new messages in realtime (WebSocket)
     * Opens a **WebSocket** connection that streams a conversation's new messages to you live, with
     * no polling. As soon as either side posts a message, every connected subscriber of that thread
     * receives it. A thread that belongs to another customer answers `404 not_found`, exactly as a
     * thread that does not exist does.
     *
     * This is a WebSocket upgrade, not a normal request — send the standard upgrade headers
     * (`Upgrade: websocket`). The connection is served on the API's own domain; the server responds
     * `101 Switching Protocols` and then pushes JSON frames shaped `{ "type", "payload" }`:
     *
     * ```json
     * { "type": "message.created", "payload": { "thread_id": "…", "message": { … }, "environment": "production" } }
     * ```
     *
     * - `message.created` carries `{ thread_id, message, environment }`.
     * - `presence.join` and `presence.leave` carry `{ participant: { pid, role }, participants: [ … ] }`.
     * - `presence.typing` carries `{ participant, is_typing }` and `presence.read` carries `{ participant, at }`.
     * - The text frame `ping` is answered with `pong`. A client may send `{ "type": "typing", "payload": { "is_typing": true } }`
     * and `{ "type": "read", "payload": { "at": "…" } }`, which are relayed to the other participants; other frame
     * types are ignored. Clients should ignore a frame `type` they do not recognise.
     *
     * **Authentication.** Because a browser `WebSocket` cannot set request headers, supply the
     * credentials as **query parameters** on the connection URL (they may also be sent as headers
     * from non-browser clients):
     *
     * - `api_key` — your publishable key (a publishable key is fine; this is a browser-origin read). This handshake is
     * the only request that reads a key from the query string: every other messaging route requires the
     * `Authorization` header and answers `401` without it, and a secret key in the query string is refused with `400`.
     * - **one** customer credential, proving the caller owns the thread:
     * - `auth_token` — the session token of a customer signed in through Galactic Core
     * (equivalently the `x-auth-token` header),
     * - `external_auth` — a signed identity assertion for a customer authenticated with your own
     * identity provider (equivalently the `x-external-auth` header), **or**
     * - `idp_token` — a raw token from your own identity provider that Galactic Core forwards to
     * the store's Auth verifier to validate (equivalently the `x-idp-token` header).
     *
     * The server validates the credential and confirms the customer is the thread's participant
     * before accepting the socket; a connection that fails the check is refused with 401, 403 or 404 before the upgrade. Use the
     * `subscribeToThread` helper in the SDK to manage the connection (it returns an unsubscribe
     * function), or open the WebSocket yourself.
     *
     * Send the text frame `ping` at intervals to keep an idle connection alive; the server replies
     * `pong`.
     *
     * @returns void
     * @throws ApiError
     */
    public subscribeThread({
        id,
        apiKey,
        authToken,
        externalAuth,
        xAuthToken,
        xExternalAuth,
        xIdpToken,
        idpToken,
    }: {
        /**
         * The conversation to receive realtime messages for.
         */
        id: string,
        /**
         * Your publishable key, supplied as a query parameter for the WebSocket handshake (browsers
         * cannot set the `Authorization` header on a WebSocket). Read only on a request carrying
         * `Upgrade: websocket`; a secret key here is refused with `400 invalid_request`. May also be sent as the
         * `Authorization: Bearer` header from non-browser clients.
         *
         */
        apiKey?: string,
        /**
         * Session token of a customer signed in through Galactic Core. Supply this (or
         * `external_auth`) to authorize the subscription. May also be sent as the `x-auth-token` header.
         *
         */
        authToken?: string,
        /**
         * Signed identity assertion for a customer authenticated with your own identity provider.
         * Supply exactly one customer credential (`auth_token`, `external_auth`, or `idp_token`) to
         * authorize the subscription. May also be sent as the `x-external-auth` header.
         *
         */
        externalAuth?: string,
        /**
         * Header form of `auth_token`, for non-browser clients that can set request headers on the handshake.
         */
        xAuthToken?: string,
        /**
         * Header form of `external_auth`.
         */
        xExternalAuth?: string,
        /**
         * Header form of `idp_token`.
         */
        xIdpToken?: string,
        /**
         * A raw token from your own identity provider (e.g. a Firebase ID token). Galactic Core
         * forwards it to the store's configured Auth verifier, which validates it and returns the
         * identity. Fail-closed: if the verifier rejects the token or is unreachable, the connection
         * is not authorized. Supply exactly one customer credential (`auth_token`, `external_auth`, or
         * `idp_token`). May also be sent as the `x-idp-token` header.
         *
         */
        idpToken?: string,
    }): CancelablePromise<void> {
        return this.httpRequest.request({
            method: 'GET',
            url: '/v1/messaging/threads/{id}/subscribe',
            path: {
                'id': id,
            },
            headers: {
                'x-auth-token': xAuthToken,
                'x-external-auth': xExternalAuth,
                'x-idp-token': xIdpToken,
            },
            query: {
                'api_key': apiKey,
                'auth_token': authToken,
                'external_auth': externalAuth,
                'idp_token': idpToken,
            },
            errors: {
                400: `Invalid request - malformed data or missing required fields`,
                401: `Authentication failed. \`unauthorized\` means the API key is missing or invalid, or the \`x-auth-token\` header is absent. \`invalid_token\` means the \`x-auth-token\` is not a valid sign-in token for this store and environment: expired, revoked, issued by another store, or malformed. A storefront refreshes the session once with \`POST /v1/auth/refresh\` and treats the shopper as signed out if that fails.`,
                402: `The store's subscription is not active, or the store is deactivated. Every API-keyed request for that store answers \`402\` with \`subscription_expired\` until the subscription is renewed.`,
                403: `Insufficient permissions for this key. A GC Connect key that was not granted the operation's scope (for example \`agent:read\` or \`orders:write\`) receives \`insufficient_scope\`, and the message names the scope. A request that needs a secret key (a publishable key on a write, whatever scopes it holds), or a marketplace operator key calling a single-store operation, receives \`forbidden\`. A store whose plan does not include the feature the route belongs to receives \`feature_not_available\`, whatever the key. A publishable key limited to the products that carry any of its tags receives \`out_of_scope\` for a product, variant, promotion, review or quote line outside its slice, and \`endpoint_not_allowed\` on a route that has no slice behaviour. A request that identifies a customer (\`x-auth-token\`, \`x-external-auth\` or \`x-idp-token\`) whose account has been closed receives \`account_closed\`.`,
                404: `Resource not found`,
                426: `Upgrade Required — the request reached the endpoint without a WebSocket upgrade. Reconnect
                with the \`Upgrade: websocket\` header.
                `,
                429: `Too many requests. Three distinct \`429\` codes: \`rate_limited\` (an abuse throttle — too many requests too fast; carries an \`X-RateLimit-Scope: abuse\` header and is NOT counted against your monthly quota), \`guest_limit_reached\` (the same per-address throttle, answered to a guest, a request with no shopper credential, whose per-address hourly budget at this store is lower than a signed-in shopper's) and \`quota_exceeded\` (your plan's monthly request allowance is reached).
                \`guest_limit_reached\` carries \`details\`: \`scope\` is \`guest\`, \`bucket\` is \`browse\`, \`limit\` is the guest budget, \`window_seconds\` is \`3600\`, \`remaining\` is \`0\`, \`reset\` and \`retry_after\` say when the hour ends, \`signed_in_limit\` is the signed-in shopper's budget and \`sign_in_raises_limit\` is \`true\`. A storefront shows its sign-in prompt for this code. A signed-in shopper, and a guest whose budget is not lower than the signed-in one, get \`rate_limited\`.
                On a throttle refusal (\`rate_limited\`, \`guest_limit_reached\`) \`X-RateLimit-Limit\`, \`X-RateLimit-Remaining\` and \`X-RateLimit-Reset\` describe the window that refused the request (the hour, the day or the per-address hour) and \`Retry-After\` is the time until it ends. On \`quota_exceeded\` they describe the monthly allowance.`,
                500: `Internal server error. A 5xx response never carries \`details\`.`,
            },
        });
    }
    /**
     * Read a guest conversation from its email link
     * Returns a guest conversation (one started without a customer account) to the person who holds
     * the link in the store's reply email. The 64-character `token` from that link is the only
     * credential for the conversation; the API key identifies the store.
     *
     * The token opens one conversation of the key's own store and environment. It expires 30 days
     * after the email that carried it, and stops working when the store rotates it or the
     * conversation is closed. Every failure (malformed, unknown, expired, rotated, closed,
     * another store's) is the same `404` with no other detail; so is a body without a `token`. A body that is not a JSON object answers `400`. Internal notes and the guest's
     * contact details are never returned. At most 120 reads an hour per address and 60 per token.
     *
     * With a marketplace operator or marketplace key the token opens a guest conversation of that marketplace only,
     * the thread carries `marketplace`, and `seller_name` names the seller. A seller's own key never opens a marketplace
     * conversation.
     *
     * @returns any The conversation, oldest message first (the latest 100).
     * @throws ApiError
     */
    public viewGuestThread({
        requestBody,
        xForwardedShopperIp,
    }: {
        requestBody: {
            /**
             * The token from the link in the reply email.
             */
            token: string;
        },
        /**
         * The shopper's IP address, sent by a server calling with a secret key so each shopper has their own rate-limit budget. Honoured on a secret key only; without it every request on that key counts as one address.
         */
        xForwardedShopperIp?: string,
    }): CancelablePromise<{
        thread?: {
            subject?: string;
            status?: string;
            /**
             * The name replies are sent under.
             */
            store_name?: string;
            store_logo?: string | null;
        };
        messages?: Array<{
            id?: string;
            from?: 'you' | 'store';
            sender_name?: string | null;
            message?: string;
            created_at?: string;
            /**
             * The message this one answers, or `null` when it answers none.
             */
            reply_to?: (MessageQuote | null);
        }>;
    }> {
        return this.httpRequest.request({
            method: 'POST',
            url: '/v1/messaging/guest-thread/view',
            headers: {
                'X-Forwarded-Shopper-Ip': xForwardedShopperIp,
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
     * Reply on a guest conversation from its email link
     * Posts the guest's message on the conversation the link opens. The token rules are those of
     * `viewGuestThread`. A resolved conversation reopens. At most 20 replies an hour per address, 12
     * per token and 10 per conversation; past that the answer is `429`. A conversation the marketplace has
     * restricted answers `403`.
     *
     * @returns any Reply posted
     * @throws ApiError
     */
    public replyToGuestThread({
        requestBody,
        xForwardedShopperIp,
    }: {
        requestBody: {
            token: string;
            message: string;
            /**
             * The message being answered. It must be in the same conversation and not deleted; anything else answers
             * `400` with the code `reply_to_not_found`.
             *
             */
            reply_to_message_id?: string | null;
        },
        /**
         * The shopper's IP address, sent by a server calling with a secret key so each shopper has their own rate-limit budget. Honoured on a secret key only; without it every request on that key counts as one address.
         */
        xForwardedShopperIp?: string,
    }): CancelablePromise<{
        message?: {
            id?: string;
            created_at?: string;
        };
    }> {
        return this.httpRequest.request({
            method: 'POST',
            url: '/v1/messaging/guest-thread/reply',
            headers: {
                'X-Forwarded-Shopper-Ip': xForwardedShopperIp,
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
     * Report a marketplace guest conversation from its email link
     * A guest reports their marketplace conversation to the marketplace, authorised by the token from the reply email
     * under the token rules of `viewGuestThread`. Available with a marketplace operator or marketplace key only. Every
     * token failure is the same `404`. At most 20 reports an hour per address and 12 per token.
     *
     * @returns any Report recorded
     * @throws ApiError
     */
    public reportGuestThread({
        requestBody,
        xForwardedShopperIp,
    }: {
        requestBody: {
            token: string;
            reason: 'spam' | 'abuse' | 'scam' | 'off_platform' | 'other';
            note?: string;
        },
        /**
         * The shopper's IP address, sent by a server calling with a secret key so each shopper has their own rate-limit budget. Honoured on a secret key only; without it every request on that key counts as one address.
         */
        xForwardedShopperIp?: string,
    }): CancelablePromise<{
        report_id?: string;
        already_reported?: boolean;
    }> {
        return this.httpRequest.request({
            method: 'POST',
            url: '/v1/messaging/guest-thread/report',
            headers: {
                'X-Forwarded-Shopper-Ip': xForwardedShopperIp,
            },
            body: requestBody,
            mediaType: 'application/json',
            errors: {
                400: `Invalid request - malformed data or missing required fields`,
                401: `Authentication failed - invalid or missing API key`,
                402: `The store's subscription is not active, or the store is deactivated. Every API-keyed request for that store answers \`402\` with \`subscription_expired\` until the subscription is renewed.`,
                404: `Resource not found`,
                429: `Too many requests. Three distinct \`429\` codes: \`rate_limited\` (an abuse throttle — too many requests too fast; carries an \`X-RateLimit-Scope: abuse\` header and is NOT counted against your monthly quota), \`guest_limit_reached\` (the same per-address throttle, answered to a guest, a request with no shopper credential, whose per-address hourly budget at this store is lower than a signed-in shopper's) and \`quota_exceeded\` (your plan's monthly request allowance is reached).
                \`guest_limit_reached\` carries \`details\`: \`scope\` is \`guest\`, \`bucket\` is \`browse\`, \`limit\` is the guest budget, \`window_seconds\` is \`3600\`, \`remaining\` is \`0\`, \`reset\` and \`retry_after\` say when the hour ends, \`signed_in_limit\` is the signed-in shopper's budget and \`sign_in_raises_limit\` is \`true\`. A storefront shows its sign-in prompt for this code. A signed-in shopper, and a guest whose budget is not lower than the signed-in one, get \`rate_limited\`.
                On a throttle refusal (\`rate_limited\`, \`guest_limit_reached\`) \`X-RateLimit-Limit\`, \`X-RateLimit-Remaining\` and \`X-RateLimit-Reset\` describe the window that refused the request (the hour, the day or the per-address hour) and \`Retry-After\` is the time until it ends. On \`quota_exceeded\` they describe the monthly allowance.`,
                500: `Internal server error. A 5xx response never carries \`details\`.`,
            },
        });
    }
    /**
     * Report a marketplace conversation
     * Reports a marketplace conversation to the marketplace that runs it, for spam, abuse, a scam or a request to deal
     * off the marketplace. Available with a marketplace operator or marketplace key only; the thread must be the
     * signed-in marketplace shopper's own (`404` otherwise). A report may name one message of the conversation. Repeating
     * an open report on the same conversation and message answers the existing report with `already_reported: true`.
     * At most 20 reports an hour per address and per shopper.
     *
     * @returns any Report recorded
     * @throws ApiError
     */
    public reportThread({
        id,
        requestBody,
        xAuthToken,
        xExternalAuth,
    }: {
        id: string,
        requestBody: {
            reason: 'spam' | 'abuse' | 'scam' | 'off_platform' | 'other';
            note?: string;
            /**
             * The message being reported, when it is one message.
             */
            message_id?: string;
        },
        /**
         * A marketplace shopper session. Provide exactly one of `x-auth-token` or `x-external-auth`.
         */
        xAuthToken?: string,
        /**
         * An assertion signed with the marketplace's secret. Provide exactly one of `x-auth-token` or `x-external-auth`.
         */
        xExternalAuth?: string,
    }): CancelablePromise<{
        report_id?: string;
        already_reported?: boolean;
    }> {
        return this.httpRequest.request({
            method: 'POST',
            url: '/v1/messaging/threads/{id}/report',
            path: {
                'id': id,
            },
            headers: {
                'x-auth-token': xAuthToken,
                'x-external-auth': xExternalAuth,
            },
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
