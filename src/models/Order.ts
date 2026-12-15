/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { Address } from './Address';
import type { CustomFieldValue } from './CustomFieldValue';
import type { OrderItem } from './OrderItem';
import type { OrderShippingAddress } from './OrderShippingAddress';
import type { OrderStatusNote } from './OrderStatusNote';
export type Order = {
    id?: string;
    order_number?: string;
    customer_id?: string;
    customer_email?: string;
    customer_phone?: string;
    customer_name?: string;
    order_status?: Order.order_status;
    payment_status?: Order.payment_status;
    /**
     * Method used for payment: a built-in method (`card`, `stripe`, `paypal`, `paystack`, `mpesa`, `mpesa_c2b`, `cash`, `bank_transfer`, `free`) or the identifier of one of the store's own payment providers.
     */
    payment_method?: string;
    payment_reference?: string;
    subtotal?: number;
    tax_amount?: number;
    /**
     * Per-jurisdiction tax detail when tax was calculated automatically for the shipping destination (one entry per taxing jurisdiction). Null when a flat store rate was used.
     */
    tax_breakdown?: any[] | null;
    /**
     * How the tax figure was produced — `automatic` (jurisdiction-accurate calculation for the destination), `fallback` (automatic calculation was unavailable, so the store's configured rate was used), or `manual` (the store's configured rate).
     */
    tax_source?: Order.tax_source;
    shipping_amount?: number;
    discount_amount?: number;
    /**
     * Order amount after credit, excluding any tip.
     */
    total_amount?: number;
    /**
     * Staff gratuity in major units, zero when no tip was added.
     */
    tip_amount?: number;
    /**
     * Amount to collect in major units, equal to total_amount plus tip_amount.
     */
    grand_total?: number;
    billing_address?: Address;
    /**
     * Where the order goes. `null` on an order with `fulfillment_method` `none`, where nothing is shipped.
     */
    shipping_address?: (OrderShippingAddress | null);
    /**
     * Whether the order is delivered to the shopper, collected at one of the store's locations, or has nothing to ship (`none`: downloads, codes, event tickets and services only).
     */
    fulfillment_method?: Order.fulfillment_method;
    /**
     * `b2b` for a wholesale order placed by a buyer account, `retail` for every other order. The `order.created`, `order.paid`, `order.fulfilled`, `order.cancelled`, `order.updated` and `order.refunded` events carry the same field.
     */
    order_type?: Order.order_type;
    /**
     * The location the shopper collects from, on a pickup order. Null on a delivery order.
     */
    pickup_location_id?: string | null;
    /**
     * The store location the order is fulfilled from: the pickup location on a pickup order, or the location deliveries leave from when the store delivers from its nearest location. Null when the store does not route orders between locations.
     */
    fulfillment_location_id?: string | null;
    /**
     * The shipping option the order was placed with, as returned by `POST /v1/shipping/calculate` (`place`, `opt:<id>` or `pickup:<location id>`). Null when none was named.
     */
    shipping_option_id?: string | null;
    items?: Array<OrderItem>;
    /**
     * Customer-visible updates the merchant added as the order moved — the work between payment and
     * dispatch (preparation, checks, packing) that a shopper otherwise hears nothing about. Oldest
     * first, so it reads as a timeline. Internal notes are never included.
     *
     */
    status_notes?: Array<OrderStatusNote>;
    /**
     * The merchant's own fields on this order, with their values — a buyer's purchase-order number, a
     * cost centre, whatever the merchant defined. Only fields the merchant published appear here; one
     * holding an internal note or a cost stays in the admin. Empty when the merchant has defined none.
     *
     * The merchant controls the names and how many exist, so render the array rather than reading fixed
     * keys: `field_label` is the heading to show, and `field_type` gives the shape of `value`.
     *
     */
    custom_fields?: Array<CustomFieldValue>;
    notes?: string;
    tracking_number?: string;
    estimated_delivery?: string;
    shipped_at?: string;
    delivered_at?: string;
    created_at?: string;
    updated_at?: string;
    /**
     * Whether this order was created in the live or test environment. Sandbox orders are isolated from production data.
     */
    environment?: Order.environment;
    /**
     * How the shipping charge was arrived at. `shipping_source` and `shipping_rule` are recorded by the server when the order is created; the other fields are the details the storefront sent with the order.
     */
    shipping_metadata?: any | null;
};
export namespace Order {
    export enum order_status {
        PENDING = 'pending',
        CONFIRMED = 'confirmed',
        PROCESSING = 'processing',
        SHIPPED = 'shipped',
        DELIVERED = 'delivered',
        CANCELLED = 'cancelled',
    }
    export enum payment_status {
        PENDING = 'pending',
        PAID = 'paid',
        FAILED = 'failed',
        REFUNDED = 'refunded',
    }
    /**
     * How the tax figure was produced — `automatic` (jurisdiction-accurate calculation for the destination), `fallback` (automatic calculation was unavailable, so the store's configured rate was used), or `manual` (the store's configured rate).
     */
    export enum tax_source {
        AUTOMATIC = 'automatic',
        FALLBACK = 'fallback',
        MANUAL = 'manual',
    }
    /**
     * Whether the order is delivered to the shopper, collected at one of the store's locations, or has nothing to ship (`none`: downloads, codes, event tickets and services only).
     */
    export enum fulfillment_method {
        DELIVERY = 'delivery',
        PICKUP = 'pickup',
        NONE = 'none',
    }
    /**
     * `b2b` for a wholesale order placed by a buyer account, `retail` for every other order. The `order.created`, `order.paid`, `order.fulfilled`, `order.cancelled`, `order.updated` and `order.refunded` events carry the same field.
     */
    export enum order_type {
        RETAIL = 'retail',
        B2B = 'b2b',
    }
    /**
     * Whether this order was created in the live or test environment. Sandbox orders are isolated from production data.
     */
    export enum environment {
        PRODUCTION = 'production',
        SANDBOX = 'sandbox',
    }
}

