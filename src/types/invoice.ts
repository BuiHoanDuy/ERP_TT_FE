export interface InvoiceItem {
  id: string;
  name: string;
  quantity: number;
  price: number;
}
export interface CreateInvoiceFormData {
  id: string;
  invoiceNumber: string;
  date: Date;
  dueDate: Date;
  customerName: string;
  customerEmail: string;
  items: InvoiceItem[];
  notes?: string;
  status: "draft" | "pending" | "paid" | "overdue";
}
