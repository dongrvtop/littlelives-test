import { Invoice, InvoiceStatus } from "@/types/invoice.types";
import { Payment, PaymentMethod, PaymentResult, PaymentStatus } from "@/types/payment.type";
import { v4 as uuidv4 } from 'uuid';
import { InvoiceService } from "./invoice.service";

export class PaymentService {
    private payments: Map<string, Payment> = new Map();
    private invoiceLock: Map<string, boolean>;
    private readonly invoiceService: InvoiceService
    constructor() {
        this.payments = new Map();
        this.invoiceService = new InvoiceService();
        this.invoiceLock = new Map();
    }

    /**
     * Lock invoice
     * @param {string} invoiceId - Invoice id
     * @returns {void} Void
     */
    private lockInvoice(invoiceId: string): boolean {
        if(this.invoiceLock.has(invoiceId)) {
            return false;
        }
        this.invoiceLock.set(invoiceId, true);
        return true;
    }

    /**
     * Unlock invoice
     * @param {string} invoiceId - Invoice id
     * @returns {void} Void
     */
    private unlockInvoice(invoiceId: string): void {
        this.invoiceLock.delete(invoiceId);
    }


    /**
     * Process payment
     * @param {Invoice} invoice - Invoice
     * @param {PaymentMethod} paymentMethod - Payment method
     * @param {number} amount - Amount
     * @param {Date} paymentDate - Payment date
     * @param {string} referenceNumber - Reference number
     * @returns {PaymentResult} Payment result
     */
    processPayment(invoice: Invoice, paymentAmount: number, paymentMethod: PaymentMethod): PaymentResult {
        if(invoice.totalAmount < 0) {
            throw new Error('Invoice amount is negative');
        }
        if(invoice.totalAmount === 0) {
            throw new Error('Invoice amount is zero');
        }
        if(!paymentAmount || paymentAmount <= 0) {
            throw new Error('Payment amount must be greater than 0');
        }
        if(invoice.status === InvoiceStatus.CANCELLED) {
            throw new Error('Cannot process payment for cancelled invoice');
        }
        if(!this.lockInvoice(invoice.id)) {
            throw new Error('Invoice is already locked');
        }
        // Get invoice again to ensure we have the latest data
        const invoiceData = this.invoiceService.getInvoiceById(invoice.id);
        if(invoiceData){
            invoice = invoiceData;
        }
        const newOutstandingAmount = invoice.outstandingAmount - paymentAmount;
        let overpayment = 0;
        if(newOutstandingAmount < 0) {
            overpayment = Math.abs(newOutstandingAmount);
        }

        // Create payment
        const payment = {
            id: uuidv4(),
            invoiceId: invoice.id,
            paymentMethod,
            amount: paymentAmount,
            paymentDate: new Date(),
            status: PaymentStatus.COMPLETED,
            referenceNumber: uuidv4(),
        };
        this.payments.set(payment.id, payment);

        // Update invoice
        const updatedInvoice = {
            ...invoice,
            outstandingAmount: newOutstandingAmount,
            status: newOutstandingAmount <= 0 ? InvoiceStatus.PAID : InvoiceStatus.PARTIALLY_PAID,
        };
        this.invoiceService.updateInvoice(updatedInvoice);
        this.unlockInvoice(invoice.id);
        return {
            success: true,
            message: 'Payment processed successfully',
            payment,
            invoice: updatedInvoice,
            timestamp: new Date().toISOString(),
            overpayment,
        };
    }

    /**
     * Get payment by id
     * @param {string} id - Payment id
     * @returns {Payment} Payment
     */
    getPaymentById(id: string): Payment {
        const payment = this.payments.get(id);
        if(!payment) {
            throw new Error('Payment not found');
        }
        return payment;
    }

    /**
     * Get payment by invoice id
     * @param {string} invoiceId - Invoice id
     * @returns {Payment} Payment
     */
    getPaymentByInvoiceId(invoiceId: string): Payment {
        const payment = Array.from(this.payments.values()).find((payment) => payment.invoiceId === invoiceId);
        if(!payment) {
            throw new Error('Payment not found');
        }
        return payment;
    }
}