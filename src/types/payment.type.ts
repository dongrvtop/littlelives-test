import { Invoice } from "./invoice.types";
import { Receipt } from "./receipt.types";

export enum PaymentStatus {
    PENDING = 'PENDING',
    COMPLETED = 'COMPLETED',
    FAILED = 'FAILED',
    REFUNDED = 'REFUNDED',
    CANCELLED = 'CANCELLED',
}

export enum PaymentMethod {
    CASH = 'CASH',
    CREDIT_CARD = 'CREDIT_CARD',
    DEBIT_CARD = 'DEBIT_CARD',
    BANK_TRANSFER = 'BANK_TRANSFER',
    PAYPAL = 'PAYPAL',
    STRIPE = 'STRIPE',
}

export interface Payment {
    id: string;
    invoiceId: string;
    paymentMethod: PaymentMethod;
    amount: number;
    paymentDate: Date;
    referenceNumber: string;
    status: PaymentStatus;
}

export interface PaymentResult {
    success: boolean;
    message: string;
    payment?: Payment;
    invoice?: Invoice;
    timestamp: string;
    overpayment: number;
}
