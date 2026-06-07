import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { DatabaseService } from '../../../core/services/database.service';
import { Order, Seller } from '../../../core/models/product.model';

@Component({
  selector: 'app-admin-reports',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './reports.component.html',
  styleUrl: './reports.component.css'
})
export class ReportsComponent {
  reportType = 'sales'; // sales, revenue, seller, customer, refund
  dateRange = '30';

  constructor(private readonly db: DatabaseService) {}

  get orders(): Order[] {
    return this.db.getOrders();
  }

  get sellers(): Seller[] {
    return this.db.getSellers();
  }

  // DATA FILTERS
  get salesData(): any[] {
    return this.orders.map(o => ({
      orderId: o.id,
      customer: o.customerName,
      sellerId: o.sellerId,
      grossTotal: o.totalAmount,
      discount: o.discount,
      netTotal: o.finalAmount,
      status: o.status,
      date: new Date(o.createdAt).toLocaleDateString()
    }));
  }

  get revenueData(): any[] {
    // Computes commissions (8%) and taxes (5%)
    return this.orders.map(o => {
      const comm = Math.round(o.finalAmount * 0.08);
      const tax = Math.round(o.finalAmount * 0.05);
      return {
        orderId: o.id,
        date: new Date(o.createdAt).toLocaleDateString(),
        finalSales: o.finalAmount,
        commissionReferral: comm,
        withholdingTax: tax,
        supplierDisbursement: o.finalAmount - comm - tax,
        status: o.status
      };
    });
  }

  get sellerReportData(): any[] {
    return this.sellers.map(s => {
      const selOrders = this.orders.filter(o => o.sellerId === s.id && o.status !== 'Cancelled');
      const rev = selOrders.reduce((sum, o) => sum + o.finalAmount, 0);
      return {
        sellerId: s.id,
        storeName: s.shopName,
        owner: s.ownerName,
        email: s.email,
        productsCount: this.db.getProducts().filter(p => p.supplier.toLowerCase() === s.shopName.toLowerCase()).length,
        salesCount: selOrders.length,
        revenueINR: rev,
        commissionPaid: Math.round(rev * 0.08),
        status: s.status
      };
    });
  }

  get refundReportData(): any[] {
    return this.orders
      .filter(o => o.status === 'Refunded' || o.refundStatus === 'Processed')
      .map(o => ({
        orderId: o.id,
        customer: o.customerName,
        sellerId: o.sellerId,
        refundAmount: o.finalAmount,
        reason: o.returnReason || 'Disputed Transaction',
        date: new Date(o.createdAt).toLocaleDateString(),
        refundStatus: o.refundStatus || 'Processed'
      }));
  }

  // EXPORT ENGINE
  exportCSV(): void {
    let data: any[] = [];
    let filename = '';

    if (this.reportType === 'sales') {
      data = this.salesData;
      filename = `sales_report_${Date.now()}.csv`;
    } else if (this.reportType === 'revenue') {
      data = this.revenueData;
      filename = `revenue_ledger_${Date.now()}.csv`;
    } else if (this.reportType === 'seller') {
      data = this.sellerReportData;
      filename = `sellers_growth_report_${Date.now()}.csv`;
    } else {
      data = this.refundReportData;
      filename = `refunds_log_${Date.now()}.csv`;
    }

    if (data.length === 0) {
      alert('No data records available to compile CSV.');
      return;
    }

    const headers = Object.keys(data[0]).join(',');
    const rows = data.map(row => 
      Object.values(row)
        .map(val => typeof val === 'string' ? `"${val.replace(/"/g, '""')}"` : val)
        .join(',')
    );
    const csvString = [headers, ...rows].join('\n');

    const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    link.click();
    URL.revokeObjectURL(url);
  }

  exportExcel(): void {
    // Excel export mock: downloads CSV format but names it as .xls for Excel recognition
    let data: any[] = [];
    if (this.reportType === 'sales') data = this.salesData;
    else if (this.reportType === 'revenue') data = this.revenueData;
    else if (this.reportType === 'seller') data = this.sellerReportData;
    else data = this.refundReportData;

    if (data.length === 0) return;

    const headers = Object.keys(data[0]).join('\t');
    const rows = data.map(row => Object.values(row).join('\t'));
    const excelString = [headers, ...rows].join('\n');

    const blob = new Blob([excelString], { type: 'application/vnd.ms-excel;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `report_sheet_${Date.now()}.xls`);
    link.click();
    URL.revokeObjectURL(url);
  }

  exportPDF(): void {
    // PDF mock: open standard browser print layout
    window.print();
  }
}
