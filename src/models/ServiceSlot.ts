/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
export type ServiceSlot = {
    starts_at: string;
    ends_at: string;
    /**
     * The provider for this time; null when the service has no provider.
     */
    resource_id: string | null;
    /**
     * Places left at this time for a class; null for an appointment.
     */
    seats_left: number | null;
    /**
     * Price for this time and provider, in major units.
     */
    price: number | null;
};

