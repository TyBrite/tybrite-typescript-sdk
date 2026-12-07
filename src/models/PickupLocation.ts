/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
/**
 * A store location where shoppers can collect an order instead of having it delivered.
 */
export type PickupLocation = {
    /**
     * The location's id. Pass it as `pickup_location_id` on `POST /v1/orders`.
     */
    id?: string;
    name?: string;
    /**
     * The location's street address.
     */
    address?: any | null;
    latitude?: number | null;
    longitude?: number | null;
    /**
     * The store's note about this location's hours. Identical to `note`; the opening hours that decide orders are `hours_mode`, `open_now` and `next_open_time`.
     */
    hours?: string | null;
    /**
     * The store's free-text note for shoppers about this location's hours. It is for display and decides nothing.
     */
    note?: string | null;
    /**
     * `inherit` follows the storefront's opening hours and closures, `custom` has hours of its own, `always` is open 24 hours.
     */
    hours_mode?: PickupLocation.hours_mode;
    /**
     * Whether the location is open at the time of the request, or null when that could not be worked out. The response is cached for a short time, so treat it as a guide; an order is checked when it is placed.
     */
    open_now?: boolean | null;
    /**
     * When the location next opens, as a timestamp with the store's UTC offset. It looks up to 14 days ahead, skipping closed weekdays and closures; null when the location is open now or has no opening in that time.
     */
    next_open_time?: string | null;
    /**
     * The charge for collecting here, in the store's currency.
     */
    pickup_fee?: number;
    /**
     * The smallest order total accepted for pickup here, or null when there is none.
     */
    minimum_order?: number | null;
    /**
     * When an order is usually ready to collect, as the store wrote it.
     */
    ready_text?: string | null;
    /**
     * What the shopper does on arrival.
     */
    instructions?: string | null;
};
export namespace PickupLocation {
    /**
     * `inherit` follows the storefront's opening hours and closures, `custom` has hours of its own, `always` is open 24 hours.
     */
    export enum hours_mode {
        INHERIT = 'inherit',
        CUSTOM = 'custom',
        ALWAYS = 'always',
    }
}

