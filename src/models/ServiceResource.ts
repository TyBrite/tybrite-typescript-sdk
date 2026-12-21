/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
export type ServiceResource = {
    id: string;
    kind: ServiceResource.kind;
    /**
     * The name the store shows to customers.
     */
    name: string | null;
    photo_url: string | null;
    /**
     * Options this provider delivers; null means every option.
     */
    variant_ids: any[] | null;
};
export namespace ServiceResource {
    export enum kind {
        STAFF = 'staff',
        ROOM = 'room',
        EQUIPMENT = 'equipment',
    }
}

