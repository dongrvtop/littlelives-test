import { InvoiceService } from "../services/invoice.service";
import { PaymentService } from "../services/payment.service";
import { ReceiptService } from "../services/receipt.service";
import { PaymentMethod, PaymentStatus } from "../types/payment.type";
import { InvoiceStatus } from "../types/invoice.types";
import { v4 as uuidv4 } from 'uuid';
import { before } from "node:test";

describe('Payment System', () => {
    describe('Scenario 1: Basic invoice calculation', () => {
        it('should process a payment', () => {
            const invoiceService = new InvoiceService();
            const items = [
                {
                    description: 'Monthly Fee',
                    quantity: 1,
                    unitPrice: 500.00,
                },
                {
                    description: 'Activity Fee',
                    quantity: 2,
                    unitPrice: 25.50,
                }
            ];
            const taxRate = 0.07;
            const result = invoiceService.calculateInvoiceTotal(items, taxRate);
            expect(result).toBeDefined();
            expect(result.subTotal).toBe(551.00);
            expect(result.totalTax).toBe(38.57);
            expect(result.total).toBe(589.57);
        });
    });

    describe('Scenario 2: Process multiple payments with same invoice', () => {
        it('should process a payment', () => {
            const paymentService = new PaymentService();
            let invoice = {
                id: uuidv4(),
                totalAmount: 1000,
                totalTax: 0,
                subTotal: 1000,
                outstandingAmount: 1000,
                status: InvoiceStatus.DRAFT,
                invoiceNumber: 'INVOICE-1234567890',
                invoiceDate: new Date(),
            }
            const paymentResult1 = paymentService.processPayment(invoice, 300.00, PaymentMethod.CASH);
            expect(paymentResult1).toBeDefined();
            expect(paymentResult1.success).toBe(true);
            expect(paymentResult1.message).toBe('Payment processed successfully');
            expect(paymentResult1.payment).toBeDefined();
            expect(paymentResult1.payment.id).toBeDefined();
            expect(paymentResult1.invoice.outstandingAmount).toBe(700);
            expect(paymentResult1.invoice.status).toBe(InvoiceStatus.PARTIALLY_PAID);
            expect(paymentResult1.payment.paymentMethod).toBe(PaymentMethod.CASH);
            expect(paymentResult1.payment.amount).toBe(300);
            expect(paymentResult1.payment.paymentDate).toBeDefined();
            expect(paymentResult1.payment.status).toBe(PaymentStatus.COMPLETED);

            const paymentResult2 = paymentService.processPayment(invoice, 750.00, PaymentMethod.BANK_TRANSFER);
            expect(paymentResult2).toBeDefined();
            expect(paymentResult2.success).toBe(true);
            expect(paymentResult2.message).toBe('Payment processed successfully');
            expect(paymentResult2.payment).toBeDefined();
            expect(paymentResult2.payment.id).toBeDefined();
            expect(paymentResult2.invoice.outstandingAmount).toBe(-50.00);
            expect(paymentResult2.invoice.status).toBe(InvoiceStatus.PAID);
            expect(paymentResult2.payment.paymentMethod).toBe(PaymentMethod.BANK_TRANSFER);
            expect(paymentResult2.payment.amount).toBe(750);
            expect(paymentResult2.payment.paymentDate).toBeDefined();
            expect(paymentResult2.payment.status).toBe(PaymentStatus.COMPLETED);
            expect(paymentResult2.payment.referenceNumber).toBeDefined();
            expect(paymentResult2.overpayment).toBe(50.00);
        });
    });

    describe('Scenario 3: Edge cases', () => {
        let invoiceService: InvoiceService;
        let paymentService: PaymentService;
        beforeEach(() => {
            invoiceService = new InvoiceService();
            paymentService = new PaymentService();
        });
        it('should not process a payment with zero invoices amount', () => {
            const items = [
                {
                    description: 'Monthly Fee',
                    quantity: 1,
                    unitPrice: 0.00,
                },
                {
                    description: 'Activity Fee',
                    quantity: 2,
                    unitPrice: 0.00,
                }
            ];
            const result = invoiceService.createInvoice(items, 'INVOICE-1234567890');
            expect(() => paymentService.processPayment(result, 100, PaymentMethod.CREDIT_CARD)).toThrow('Invoice amount is zero');
        });

        it('should not process a payment with negative amount', () => {
            const items = [
                {
                    description: 'Monthly Fee',
                    quantity: 1,
                    unitPrice: -100.00,
                },
                {
                    description: 'Activity Fee',
                    quantity: 2,
                    unitPrice: -25.50,
                }
            ];
            const result = invoiceService.createInvoice(items, 'INVOICE-1234567890');
            expect(() => paymentService.processPayment(result, 100, PaymentMethod.CREDIT_CARD)).toThrow('Invoice amount is negative');
        });

        it('should not process a payment with zero payment amount', () => {
            const invoiceService = new InvoiceService();
            const paymentService = new PaymentService();
            const items = [
                {
                    description: 'Monthly Fee',
                    quantity: 1,
                    unitPrice: 500.00,
                }
            ];
            const result = invoiceService.createInvoice(items, 'INVOICE-1234567890');
            expect(() => paymentService.processPayment(result, 0, PaymentMethod.CREDIT_CARD)).toThrow('Payment amount must be greater than 0');
            expect(() => paymentService.processPayment(result, -100, PaymentMethod.CREDIT_CARD)).toThrow('Payment amount must be greater than 0');
        });

        it('should process a payment with very large invoice amount', () => {
            const items = [
                {
                    description: 'Monthly Fee',
                    quantity: 1,
                    unitPrice: 999999999.00
                }
            ];
            const result = invoiceService.createInvoice(items, 'INVOICE-1234567890');
            const paymentResult = paymentService.processPayment(result, 1069999998.93, PaymentMethod.CREDIT_CARD);
            expect(paymentResult).toBeDefined();
            expect(paymentResult.success).toBe(true);
            expect(paymentResult.message).toBe('Payment processed successfully');
            expect(paymentResult.payment).toBeDefined();
            expect(paymentResult.payment.id).toBeDefined();
            expect(paymentResult.payment.invoiceId).toBe(result.id);
            expect(paymentResult.payment.paymentMethod).toBe(PaymentMethod.CREDIT_CARD);
            expect(paymentResult.payment.amount).toBe(1069999998.93);
            expect(paymentResult.payment.paymentDate).toBeDefined();
            expect(paymentResult.payment.status).toBe(PaymentStatus.COMPLETED);
            expect(paymentResult.payment.referenceNumber).toBeDefined();
            expect(paymentResult.invoice).toBeDefined();
            expect(paymentResult.invoice.outstandingAmount).toBe(0);
            expect(paymentResult.invoice.status).toBe(InvoiceStatus.PAID);
            expect(paymentResult.overpayment).toBe(0);
        });

        it('should process a payment with multiple payments with same invoice', () => {
            const items = [
                {
                    description: 'Monthly Fee',
                    quantity: 1,
                    unitPrice: 500.00,
                }
            ];
            const result = invoiceService.createInvoice(items, 'INVOICE-1234567890');
            const paymentResult = paymentService.processPayment(result, 100, PaymentMethod.CREDIT_CARD);
            expect(paymentResult).toBeDefined();
            expect(paymentResult.success).toBe(true);
            expect(paymentResult.message).toBe('Payment processed successfully');
            expect(paymentResult.payment).toBeDefined();
            expect(paymentResult.payment.id).toBeDefined();
            expect(paymentResult.payment.invoiceId).toBe(result.id);
            expect(paymentResult.payment.paymentMethod).toBe(PaymentMethod.CREDIT_CARD);
            expect(paymentResult.payment.amount).toBe(100);
            expect(paymentResult.payment.paymentDate).toBeDefined();
            expect(paymentResult.payment.status).toBe(PaymentStatus.COMPLETED);
            expect(paymentResult.payment.referenceNumber).toBeDefined();
            expect(paymentResult.invoice).toBeDefined();
            expect(paymentResult.invoice.outstandingAmount).toBe(435);
            expect(paymentResult.invoice.status).toBe(InvoiceStatus.PARTIALLY_PAID);
            expect(paymentResult.overpayment).toBe(0);

            const paymentResult2 = paymentService.processPayment(result, 100, PaymentMethod.CREDIT_CARD);
            expect(paymentResult2).toBeDefined();
            expect(paymentResult2.success).toBe(true);
            expect(paymentResult2.message).toBe('Payment processed successfully');
            expect(paymentResult2.payment).toBeDefined();
            expect(paymentResult2.payment.id).toBeDefined();
            expect(paymentResult2.payment.invoiceId).toBe(result.id);
            expect(paymentResult2.payment.paymentMethod).toBe(PaymentMethod.CREDIT_CARD);
            expect(paymentResult2.payment.amount).toBe(100);
            expect(paymentResult2.payment.paymentDate).toBeDefined();
            expect(paymentResult2.payment.status).toBe(PaymentStatus.COMPLETED);
            expect(paymentResult2.payment.referenceNumber).toBeDefined();
            expect(paymentResult2.invoice).toBeDefined();
            expect(paymentResult2.invoice.outstandingAmount).toBe(335);
            expect(paymentResult2.invoice.status).toBe(InvoiceStatus.PARTIALLY_PAID);
            expect(paymentResult2.overpayment).toBe(0);
        });
    });
});