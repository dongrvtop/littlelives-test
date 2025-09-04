export interface Receipt {
    id: string;
    paymentId: string;
    receiptNumber: string;
    receiptDate: Date;
    totalPaid: number;
    remainingBalance: number;
    items: ReceiptItem[];
}

export interface ReceiptItem {
    id: string;
    description: string;
    quantity: number;
    unitPrice: number;
    lineTotal: number;
}