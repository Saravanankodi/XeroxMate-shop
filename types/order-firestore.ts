export interface TimestampLike {
  seconds?: number;
  nanoseconds?: number;
  _seconds?: number;
  _nanoseconds?: number;
  toMillis?: () => number;
}

export interface FirestoreOrderCustomer {
  uid: string;
  name: string;
  phone: string;
  email: string;
}

export interface FirestoreOrderShop {
  shopId: string;
  name: string;
  address: string;
  contactPhone: string;
}

export interface FirestoreOrderPricing {
  printingCost: number;
  deliveryFee: number;
  wrapperFee: number;
  discount: number;
  platformFee: number;
  totalAmount: number;
  currency: string;
}

export interface FirestoreOrder {
  orderCode: string;
  customerId: string;
  customer: FirestoreOrderCustomer;
  shopId: string;
  shop: FirestoreOrderShop;
  fulfillmentMode: string;
  deliveryAddress: string | null;
  orderStatus: string;
  paymentStatus: string;
  paymentMethod: string;
  onlinePaymentPercent?: number;
  onlinePayableAmount?: number;
  pricing: FirestoreOrderPricing;
  totalAmount: number;
  amountPaid: number;
  balanceDue: number;
  currency: string;
  pickupPin: string;
  pickupToken: string;
  customerNote: string;
  documentCount: number;
  review: unknown | null;
  idempotencyKey?: string;
  latestPaymentId?: string | null;
  fulfillmentStep?: number;
  fulfillmentTimestamps?: Record<string, TimestampLike>;
  createdAt: TimestampLike;
  updatedAt: TimestampLike;
}

export interface FirestorePrintSettings {
  paper: string;
  color: string;
  sides: string;
  binding: string;
  layout: string;
  finishing: string;
  orientation: string;
  quantity: number;
  pageRange: string;
  instructions: string;
}

export interface FirestorePrinting {
  totalPages: number;
  pagesPerSide: number;
  sides: string;
  paperSize: string;
  orientation: string;
  copies: number;
  totalSheets: number;
  billableSheets: number;
  pricePerSheet: number;
  paperCost: number;
  totalCost: number;
  currency: string;
}

export interface FirestoreOrderDocument {
  orderId: string;
  customerId: string;
  fileName: string;
  fileKey: string;
  fileType: string;
  fileSize: number;
  pageCount: number;
  settings: FirestorePrintSettings;
  printCost: number;
  printing: FirestorePrinting;
  createdAt: TimestampLike;
  updatedAt: TimestampLike;
}
