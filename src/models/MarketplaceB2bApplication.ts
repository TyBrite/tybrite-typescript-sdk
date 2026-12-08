/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
export type MarketplaceB2bApplication = {
    buyer_id?: string;
    status?: MarketplaceB2bApplication.status;
    /**
     * Who approves a business on this marketplace.
     */
    approval?: MarketplaceB2bApplication.approval;
    /**
     * False when the business had already applied.
     */
    created?: boolean;
};
export namespace MarketplaceB2bApplication {
    export enum status {
        PENDING = 'pending',
        APPROVED = 'approved',
        REJECTED = 'rejected',
        SUSPENDED = 'suspended',
    }
    /**
     * Who approves a business on this marketplace.
     */
    export enum approval {
        OPERATOR = 'operator',
        AUTO = 'auto',
        SUPPLIER = 'supplier',
    }
}

