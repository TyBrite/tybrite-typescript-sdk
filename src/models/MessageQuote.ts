/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
/**
 * The message another one answers, as the conversation shows it. Once the original is deleted, `is_deleted` is `true` and
 * `excerpt` is empty.
 *
 */
export type MessageQuote = {
    /**
     * The answered message, in the same conversation.
     */
    id?: string;
    sender_type?: MessageQuote.sender_type;
    sender_name?: string | null;
    /**
     * The first 200 characters of the answered message.
     */
    excerpt?: string;
    is_deleted?: boolean;
};
export namespace MessageQuote {
    export enum sender_type {
        CUSTOMER = 'customer',
        STORE = 'store',
        SYSTEM = 'system',
    }
}

