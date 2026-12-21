/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
/**
 * Bring-your-own-auth assertion for stores that manage authentication in an external identity provider. Format:
 * `<base64url(JSON)>.<base64url(HMAC-SHA256(JSON))>` where the JSON is `{ "external_id": "...", "iat": <unix>, "exp": <unix> }`
 * and the HMAC is keyed on the store's signing secret. Claim lifetime capped at 300 seconds.
 *
 */
export type CustomerExternalAuth = string;
