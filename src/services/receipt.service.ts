import { Invoice } from "@/types/invoice.types";
import { Payment } from "@/types/payment.type";
import { Receipt, ReceiptItem } from "@/types/receipt.types";
import { v4 as uuidv4 } from 'uuid';
import { InvoiceService } from "./invoice.service";
import { PaymentService } from "./payment.service";

export class ReceiptService {
    private receipts: Map<string, Receipt> = new Map();
    private readonly invoiceService: InvoiceService;
        private readonly paymentService: PaymentService;
    constructor() {
        this.receipts = new Map();
        this.invoiceService = new InvoiceService();
        this.paymentService = new PaymentService();
    }

    /**
     * Generate receipt
     * @param {Payment} payment - Payment
     * @param {Invoice} invoice - Invoice
     * @returns {Receipt} Receipt
     */
    generateReceipt(payment: Payment, invoice: Invoice): Receipt {
        if(!payment) {
            throw new Error('Payment cannot be empty');
        }
        if(!invoice) {
            throw new Error('Invoice cannot be empty');
        }
        // Create receipt items
        const receiptItems: ReceiptItem[] = invoice.items.map((item) => ({
            id: uuidv4(),
            description: item.description,
            quantity: item.quantity,
            unitPrice: item.unitPrice,
            lineTotal: item.lineTotal,
        }));

        // Create receipt
        const receipt = {
            id: uuidv4(),
            paymentId: payment.id,
            receiptNumber: uuidv4(),
            receiptDate: new Date(),
            totalPaid: payment.amount,
            remainingBalance: invoice.outstandingAmount,
            items: receiptItems,
        };
        this.receipts.set(receipt.id, receipt);
        return receipt;
    }
}