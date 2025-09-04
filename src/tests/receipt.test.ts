import { InvoiceService } from "../services/invoice.service";
import { PaymentService } from "../services/payment.service";
import { ReceiptService } from "../services/receipt.service";
import { InvoiceStatus } from "../types/invoice.types";
import { PaymentMethod, PaymentStatus } from "../types/payment.type";

describe('Receipt Service', () => {
    describe('Generate Receipt', () => {
        let receiptService: ReceiptService;
        let invoiceService: InvoiceService;
        beforeEach(() => {
            jest.clearAllMocks();
            receiptService = new ReceiptService();
            invoiceService = new InvoiceService();
        });
        it('should generate a receipt', async () => {
            
            const invoiceFn = jest.fn().mockReturnValue({
                id: '1',
                totalAmount: 100,
                totalTax: 10,
                subTotal: 90,
                outstandingAmount: 100,
                status: InvoiceStatus.DRAFT,
                invoiceNumber: '1',
                invoiceDate: new Date(),
                items: [
                    invoiceService.createInvoiceItem('Test Item', 1, 100, 0.07),
                    invoiceService.createInvoiceItem('Test Item 2', 1, 100, 0.07)
                ]
            });
            const invoice = invoiceFn();
            const payment = {
                id: '1',
                invoiceId: '1',
                paymentMethod: PaymentMethod.CASH,
                amount: 100,
                paymentDate: new Date(),
                status: PaymentStatus.COMPLETED,
                referenceNumber: '1'
            }
            const receipt = receiptService.generateReceipt(payment, invoice);
            expect(receipt).toBeDefined();
            expect(receipt.id).toBeDefined();
            expect(receipt.paymentId).toBe(payment.id);
            expect(receipt.receiptNumber).toBeDefined();
            expect(receipt.receiptDate).toBeDefined();
            expect(receipt.totalPaid).toBe(payment.amount);
            expect(receipt.remainingBalance).toBe(invoice.outstandingAmount);
            expect(receipt.items).toBeDefined();
            expect(receipt.items.length).toBe(2);
            expect(receipt.items[0]).toBeDefined();
            expect(receipt.items[1]).toBeDefined();
        });
    });
});