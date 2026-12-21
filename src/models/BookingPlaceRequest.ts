/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
export type BookingPlaceRequest = {
    variant_id: string;
    /**
     * One of the open times from the availability endpoint.
     */
    starts_at: string;
    /**
     * A provider; omit to let the store choose (when the service allows it).
     */
    resource_id?: string;
    location_id?: string;
    /**
     * Places, for a class.
     */
    seats?: number;
    /**
     * The signed-in customer; requires their credential header.
     */
    customer_id?: string;
    /**
     * A guest's details; `email` is required when there is no `customer_id`.
     */
    contact?: {
        name?: string;
        email?: string;
        phone?: string;
    };
    customer_note?: string;
    /**
     * Answers to the service's intake questions, keyed by custom field id.
     */
    intake?: Record<string, any>;
};

