/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
/**
 * For a marketplace that signs in its shoppers itself: an assertion signed with the marketplace's signing secret,
 * `<base64url claim>.<base64url HMAC-SHA256 of the claim>`, the claim being `{ external_id, iat, exp, email?, email_verified? }`
 * with a lifetime of at most 300 seconds. A business applying this way must carry `email`; `email_verified: true` states
 * that the marketplace has verified it, which a supplier needs before an existing customer record of that address is
 * linked to the business. Send exactly one of `x-auth-token` or `x-external-auth`.
 *
 */
export type MarketplaceExternalAuth = string;
