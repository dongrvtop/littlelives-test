import { InvoiceService } from "../services/invoice.service";
import { describe, expect, it } from "@jest/globals";
import { InvoiceStatus } from "../types/invoice.types";

describe('Invoice Service', () => {

    describe('Calculate Invoice Total', () => {
        it('should calculate the total of an invoice', () => {
            const items = [
                { 
                  id: '1', 
                  description: "Monthly Fee", 
                  quantity: 1, 
                  unitPrice: 500.00,
                  lineTotal: 0,
                  taxRate: 0.07,
                  taxAmount: 0
                },
                { 
                  id: '2', 
                  description: "Activity Fee", 
                  quantity: 2, 
                  unitPrice: 25.50,
                  lineTotal: 0,
                  taxRate: 0.07,
                  taxAmount: 0
                }
              ];
            const invoiceService = new InvoiceService();
            const result = invoiceService.calculateInvoiceTotal(items, 0.07);
            expect(result).toBeDefined();
            expect(result.subTotal).toBe(551.00);
            expect(result.totalTax).toBe(38.57);
            expect(result.total).toBe(589.57);
        });

        it('should throw an error if the items are empty', () => {
            const invoiceService = new InvoiceService();
            expect(() => invoiceService.calculateInvoiceTotal([], 0.07)).toThrow('Invoice items cannot be empty');
        });
    });

    describe('Create Invoice', () => {
        let invoiceService: InvoiceService;
        beforeEach(() => {
            invoiceService = new InvoiceService();
            invoiceService.deleteAllInvoices();
        });
        it('should create an invoice', () => {
            const items = [
                { 
                  id: '1', 
                  description: "Test Item", 
                  quantity: 2, 
                  unitPrice: 100.00,
                  lineTotal: 0,
                  taxRate: 0.07,
                  taxAmount: 0
                }
              ];
            const invoice = invoiceService.createInvoice(items, 'INVOICE-1234567890');
            expect(invoice).toBeDefined();
            expect(invoice.totalAmount).toBe(214.00);
            expect(invoice.totalTax).toBe(14.00);
            expect(invoice.status).toBe(InvoiceStatus.DRAFT);
            expect(invoice.outstandingAmount).toBe(214.00);
        });

        it('should throw an error if the items are empty', () => {
            const invoiceService = new InvoiceService();
            expect(() => invoiceService.createInvoice([], 'INVOICE-1234567890')).toThrow('Invoice items cannot be empty');
        });
    });

    describe('Create Invoice Item', () => {
        let invoiceService: InvoiceService;
        beforeEach(() => {
            invoiceService = new InvoiceService();
        });
        it('should create an invoice item', () => {
            const invoiceItem = invoiceService.createInvoiceItem('Test Item', 1, 100, 0.07);
            expect(invoiceItem).toBeDefined();
            expect(invoiceItem.description).toBe('Test Item');
            expect(invoiceItem.quantity).toBe(1);
            expect(invoiceItem.unitPrice).toBe(100);
            expect(invoiceItem.lineTotal).toBe(100);
            expect(invoiceItem.taxRate).toBe(0.07);
            expect(invoiceItem.taxAmount.toFixed(2)).toBe('7.00');
        });
    });
});