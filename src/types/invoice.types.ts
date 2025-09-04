export enum InvoiceStatus {
    DRAFT = 'DRAFT',
    PENDING = 'PENDING',
    PAID = 'PAID',
    PARTIALLY_PAID = 'PARTIALLY_PAID',
    FAILED = 'FAILED',
    CANCELLED = 'CANCELLED',
}


export interface Invoice {
    id: string;
    invoiceNumber: string;
    invoiceDate: Date;
    items: InvoiceItem[];
    totalAmount: number;
    totalTax: number;
    status: InvoiceStatus;
    outstandingAmount: number;
}

export interface InvoiceItem {
    id: string;
    description: string;
    quantity: number;
    unitPrice: number;
    lineTotal: number;
    taxRate: number;
    taxAmount: number;
}

export interface InvoiceTotals {
    subTotal: number;
    totalTax: number;
    total: number;
}
