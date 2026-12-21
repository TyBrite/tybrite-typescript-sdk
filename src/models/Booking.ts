/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
export type Booking = {
    id: string;
    status: Booking.status;
    product_id: string;
    variant_id: string;
    resource_id?: string | null;
    location_id?: string | null;
    customer_id?: string | null;
    starts_at: string;
    ends_at: string;
    seats: number;
    currency?: string | null;
    /**
     * Price in major units.
     */
    price?: number | null;
    /**
     * Deposit charged at checkout, in major units.
     */
    deposit_amount?: number | null;
    /**
     * Amount paid so far, in major units.
     */
    amount_paid?: number | null;
    /**
     * When a hold lapses, or a request's answer-by time.
     */
    hold_expires_at?: string | null;
    reschedule_count?: number;
    order_id?: string | null;
    meeting_url?: string | null;
    customer_note?: string | null;
    within_free_window?: boolean | null;
    fee_amount?: number | null;
    refund_amount?: number | null;
    fee_outstanding?: number | null;
    service_name?: string | null;
    option_name?: string | null;
    provider_name?: string | null;
    created_at?: string;
};
export namespace Booking {
    export enum status {
        REQUESTED = 'requested',
        HELD = 'held',
        CONFIRMED = 'confirmed',
        CHECKED_IN = 'checked_in',
        COMPLETED = 'completed',
        CANCELLED = 'cancelled',
        DECLINED = 'declined',
        NO_SHOW = 'no_show',
        EXPIRED = 'expired',
    }
}

