/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { BaseHttpRequest } from './core/BaseHttpRequest';
import type { OpenAPIConfig } from './core/OpenAPI';
import { FetchHttpRequest } from './core/FetchHttpRequest';
import { AgencySignupService } from './services/AgencySignupService';
import { AgentService } from './services/AgentService';
import { AnalyticsService } from './services/AnalyticsService';
import { AuthenticationService } from './services/AuthenticationService';
import { B2BService } from './services/B2BService';
import { BookingsService } from './services/BookingsService';
import { CampaignsService } from './services/CampaignsService';
import { CartWishlistService } from './services/CartWishlistService';
import { CmsService } from './services/CmsService';
import { CustomersService } from './services/CustomersService';
import { DiscoveryService } from './services/DiscoveryService';
import { DisputesService } from './services/DisputesService';
import { EventsService } from './services/EventsService';
import { FeedsService } from './services/FeedsService';
import { GcConnectService } from './services/GcConnectService';
import { GiftCardsService } from './services/GiftCardsService';
import { IngestionService } from './services/IngestionService';
import { MarketplaceService } from './services/MarketplaceService';
import { MessagingService } from './services/MessagingService';
import { OrdersService } from './services/OrdersService';
import { PaymentsService } from './services/PaymentsService';
import { PricingService } from './services/PricingService';
import { ProductsService } from './services/ProductsService';
import { PromotionsService } from './services/PromotionsService';
import { RecommendationsService } from './services/RecommendationsService';
import { ReturnsService } from './services/ReturnsService';
import { ReviewsService } from './services/ReviewsService';
import { SandboxService } from './services/SandboxService';
import { SearchService } from './services/SearchService';
import { ShippingService } from './services/ShippingService';
import { StoreService } from './services/StoreService';
import { StorefrontStudioService } from './services/StorefrontStudioService';
import { SystemService } from './services/SystemService';
import { TaxService } from './services/TaxService';
import { TaxonomyService } from './services/TaxonomyService';
import { WebhooksService } from './services/WebhooksService';
type HttpRequestConstructor = new (config: OpenAPIConfig) => BaseHttpRequest;
export class Tybrite {
    public readonly agencySignup: AgencySignupService;
    public readonly agent: AgentService;
    public readonly analytics: AnalyticsService;
    public readonly authentication: AuthenticationService;
    public readonly b2B: B2BService;
    public readonly bookings: BookingsService;
    public readonly campaigns: CampaignsService;
    public readonly cartWishlist: CartWishlistService;
    public readonly cms: CmsService;
    public readonly customers: CustomersService;
    public readonly discovery: DiscoveryService;
    public readonly disputes: DisputesService;
    public readonly events: EventsService;
    public readonly feeds: FeedsService;
    public readonly gcConnect: GcConnectService;
    public readonly giftCards: GiftCardsService;
    public readonly ingestion: IngestionService;
    public readonly marketplace: MarketplaceService;
    public readonly messaging: MessagingService;
    public readonly orders: OrdersService;
    public readonly payments: PaymentsService;
    public readonly pricing: PricingService;
    public readonly products: ProductsService;
    public readonly promotions: PromotionsService;
    public readonly recommendations: RecommendationsService;
    public readonly returns: ReturnsService;
    public readonly reviews: ReviewsService;
    public readonly sandbox: SandboxService;
    public readonly search: SearchService;
    public readonly shipping: ShippingService;
    public readonly store: StoreService;
    public readonly storefrontStudio: StorefrontStudioService;
    public readonly system: SystemService;
    public readonly tax: TaxService;
    public readonly taxonomy: TaxonomyService;
    public readonly webhooks: WebhooksService;
    public readonly request: BaseHttpRequest;
    constructor(config?: Partial<OpenAPIConfig>, HttpRequest: HttpRequestConstructor = FetchHttpRequest) {
        this.request = new HttpRequest({
            BASE: config?.BASE ?? 'https://api.tybritelabs.com',
            VERSION: config?.VERSION ?? '1.0.0',
            WITH_CREDENTIALS: config?.WITH_CREDENTIALS ?? false,
            CREDENTIALS: config?.CREDENTIALS ?? 'include',
            apiKey: config?.apiKey,
            USERNAME: config?.USERNAME,
            PASSWORD: config?.PASSWORD,
            HEADERS: config?.HEADERS,
            ENCODE_PATH: config?.ENCODE_PATH,
        });
        this.agencySignup = new AgencySignupService(this.request);
        this.agent = new AgentService(this.request);
        this.analytics = new AnalyticsService(this.request);
        this.authentication = new AuthenticationService(this.request);
        this.b2B = new B2BService(this.request);
        this.bookings = new BookingsService(this.request);
        this.campaigns = new CampaignsService(this.request);
        this.cartWishlist = new CartWishlistService(this.request);
        this.cms = new CmsService(this.request);
        this.customers = new CustomersService(this.request);
        this.discovery = new DiscoveryService(this.request);
        this.disputes = new DisputesService(this.request);
        this.events = new EventsService(this.request);
        this.feeds = new FeedsService(this.request);
        this.gcConnect = new GcConnectService(this.request);
        this.giftCards = new GiftCardsService(this.request);
        this.ingestion = new IngestionService(this.request);
        this.marketplace = new MarketplaceService(this.request);
        this.messaging = new MessagingService(this.request);
        this.orders = new OrdersService(this.request);
        this.payments = new PaymentsService(this.request);
        this.pricing = new PricingService(this.request);
        this.products = new ProductsService(this.request);
        this.promotions = new PromotionsService(this.request);
        this.recommendations = new RecommendationsService(this.request);
        this.returns = new ReturnsService(this.request);
        this.reviews = new ReviewsService(this.request);
        this.sandbox = new SandboxService(this.request);
        this.search = new SearchService(this.request);
        this.shipping = new ShippingService(this.request);
        this.store = new StoreService(this.request);
        this.storefrontStudio = new StorefrontStudioService(this.request);
        this.system = new SystemService(this.request);
        this.tax = new TaxService(this.request);
        this.taxonomy = new TaxonomyService(this.request);
        this.webhooks = new WebhooksService(this.request);
    }
}

