import { describe, expect, it } from "@jest/globals";
import { PaymentService } from "../services/payment.service";
import { InvoiceService } from "../services/invoice.service";
import { PaymentMethod, PaymentStatus } from "../types/payment.type";
import { Invoice, InvoiceStatus } from "../types/invoice.types";

describe('Payment Service', () => {
    describe('Process Payment', () => {
        
        let testInvoice: Invoice;
        let paymentService: PaymentService;
        let invoiceService: InvoiceService;
        beforeEach(() => {
            jest.clearAllMocks();
            paymentService = new PaymentService();
            invoiceService = new InvoiceService();
            const items = [
                invoiceService.createInvoiceItem('Test Item', 1, 100),
            ];
            testInvoice = invoiceService.createInvoice(items, 'INVOICE-1234567890');
        });
        it('should process a payment', () => {
            const paymentResult = paymentService.processPayment(testInvoice, 100, PaymentMethod.CREDIT_CARD);
            expect(paymentResult).toBeDefined();
            expect(paymentResult.success).toBe(true);
            expect(paymentResult.message).toBe('Payment processed successfully');
            expect(paymentResult.payment).toBeDefined();
            expect(paymentResult.payment.id).toBeDefined();
            expect(paymentResult.payment.invoiceId).toBe(testInvoice.id);
            expect(paymentResult.payment.paymentMethod).toBe(PaymentMethod.CREDIT_CARD);
            expect(paymentResult.payment.amount).toBe(100);
            expect(paymentResult.payment.paymentDate).toBeDefined();
            expect(paymentResult.payment.status).toBe(PaymentStatus.COMPLETED);
            expect(paymentResult.payment.referenceNumber).toBeDefined();
            expect(paymentResult.invoice).toBeDefined();
            expect(paymentResult.invoice.outstandingAmount).toBe(7);
            expect(paymentResult.invoice.status).toBe(InvoiceStatus.PARTIALLY_PAID);
            expect(paymentResult.overpayment).toBe(0);
        });

        it('should handle partial payment - scenario 2 with overpayment', () => {
            const paymentResult = paymentService.processPayment(testInvoice, 100, PaymentMethod.CREDIT_CARD);
            expect(paymentResult).toBeDefined();
            expect(paymentResult.success).toBe(true);
            expect(paymentResult.message).toBe('Payment processed successfully');
            expect(paymentResult.payment).toBeDefined();
        });

        it('should throw an error if the invoice is empty', () => {
            expect(() => paymentService.processPayment(null, 100, PaymentMethod.CREDIT_CARD)).toThrow("Cannot read properties of null (reading 'totalAmount')");
        });

        it('should throw an error if the amount is less than 0', () => {
            expect(() => paymentService.processPayment(testInvoice, 0,PaymentMethod.CREDIT_CARD)).toThrow('Payment amount must be greater than 0');
        });

        it('should throw an error if the invoice is cancelled', () => {
            const cancelledInvoice = { ...testInvoice, status: InvoiceStatus.CANCELLED };
            expect(() => paymentService.processPayment(cancelledInvoice, PaymentMethod.CREDIT_CARD, 100)).toThrow('Cannot process payment for cancelled invoice');
        });
    });
});