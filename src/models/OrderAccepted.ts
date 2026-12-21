/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
/**
 * An order accepted for creation under load. The order does not exist yet; replay `POST /v1/orders` with the same
 * `Idempotency-Key` to read it once it does.
 *
 */
export type OrderAccepted = {
    /**
     * Always `accepted`; the order is queued, not yet created.
     */
    status: OrderAccepted.status;
    /**
     * Human-readable explanation.
     */
    message?: string;
    /**
     * The key the order is created under. Replay the create with this key to read the order.
     */
    idempotency_key: string;
};
export namespace OrderAccepted {
    /**
     * Always `accepted`; the order is queued, not yet created.
     */
    export enum status {
        ACCEPTED = 'accepted',
    }
}

