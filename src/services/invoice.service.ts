import { Invoice, InvoiceItem, InvoiceStatus, InvoiceTotals } from "@/types/invoice.types";
import { v4 as uuidv4 } from 'uuid';

export class InvoiceService {
    private readonly taxRate: number;
    private invoices: Map<string, Invoice>;
    constructor() {
        this.taxRate = 0.07;
        this.invoices = new Map();
    }

    /**
     * Calculate invoice total
     * @param {InvoiceItem[]} items - List of invoice items
     * @param {number} taxRate - Tax rate
     * @returns {InvoiceTotals} Total amount of the invoice
     */
    calculateInvoiceTotal(items: InvoiceItem[], taxRate: number = this.taxRate): InvoiceTotals {
        if(!items || items.length === 0) {
            throw new Error('Invoice items cannot be empty');
        }
        const subTotal = items.reduce((acc, item) => acc + item.quantity * item.unitPrice, 0);
        const totalTax = subTotal * taxRate;
        const totalAmount = subTotal + totalTax;
        return {
            subTotal: Number(subTotal.toFixed(2)),
            totalTax: Number(totalTax.toFixed(2)),
            total: Number(totalAmount.toFixed(2)),
        };
    }

    /**
     * Validate invoice item
     * @param {Partial<InvoiceItem>} item - Invoice item
     * @returns {void} Void
     */
    private validateInvoiceItem(item: Partial<InvoiceItem>): void {
        if (!item.description || item.description.trim() === '') {
            throw new Error('Item description is required');
          }
        if (!item.quantity || item.quantity <= 0 || typeof item.quantity !== 'number') {
            throw new Error('Invoice items quantity must be greater than 0');
        }
        if (!item.unitPrice || item.unitPrice <= 0 || typeof item.unitPrice !== 'number') {
            throw new Error('Invoice items unit price must be greater than 0');
        }
        if (!item.taxRate || item.taxRate < 0 || item.taxRate > 1 || typeof item.taxRate !== 'number') {
            throw new Error('Invoice items tax rate must be greater than 0 and less than 1');
        }
    }

    /**
     * Create invoice item
     * @param {string} description - Item description
     * @param {number} quantity - Item quantity
     * @param {number} unitPrice - Item unit price
     * @param {number} taxRate - Item tax rate
     * @returns {InvoiceItem} Invoice item
     */
    createInvoiceItem(description: string, quantity: number, unitPrice: number, taxRate: number = this.taxRate): InvoiceItem {
        const item = {
            id: uuidv4(),
            description,
            quantity,
            unitPrice,
            taxRate,
        };
        // this.validateInvoiceItem(item);
        const lineTotal = item.quantity * item.unitPrice;
        const taxAmount = lineTotal * item.taxRate;
        return {
            ...item,
            lineTotal,
            taxAmount,
        };
    }

    /**
     * Create invoice
     * @param {InvoiceItem[]} items - Invoice items
     * @param {string} invoiceNumber - Invoice number
     * @param {Date} invoiceDate - Invoice date
     * @returns {Invoice} Invoice
     */
    createInvoice(items: InvoiceItem[], invoiceNumber: string, invoiceDate: Date = new Date()): Invoice {
        if(!items || items.length === 0) {
            throw new Error('Invoice items cannot be empty');
        }
        const result = this.calculateInvoiceTotal(items);
        const invoice = {
            id: uuidv4(),
            invoiceNumber,
            invoiceDate,
            items,
            totalAmount: result.total,
            totalTax: result.totalTax,
            status: InvoiceStatus.DRAFT,
            outstandingAmount: result.total,
        };
        this.invoices.set(invoice.id, invoice);
        return invoice;
    }

    /**
     * Update invoice
     * @param {Invoice} invoice - Invoice
     * @returns {void} Void
     */
    updateInvoice(invoice: Invoice): void {
        this.invoices.set(invoice.id, invoice);
    }

    /**
     * Get invoice by id
     * @param {string} id - Invoice id
     * @returns {Invoice} Invoice
     */
    getInvoiceById(id: string): Invoice | null {
        const invoice = this.invoices.get(id);
        return !!invoice ? invoice : null;
    }

    /**
     * Get all invoices
     * @returns {Invoice[]} Invoices
     */
    deleteAllInvoices(): void {
        this.invoices.clear();
    }
}