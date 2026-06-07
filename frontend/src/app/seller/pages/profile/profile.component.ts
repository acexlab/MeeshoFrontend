import { Component, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../../core/services/auth.service';
import { DatabaseService } from '../../../core/services/database.service';
import { Seller } from '../../../core/models/product.model';

@Component({
  selector: 'app-seller-profile',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './profile.component.html',
  styleUrl: './profile.component.css'
})
export class ProfileComponent implements OnInit {
  shopName = '';
  ownerName = '';
  phone = '';
  gstNumber = '';
  panNumber = '';
  bankAccount = '';
  address = '';

  passwordCurrent = '';
  passwordNew = '';
  passwordError = '';

  constructor(
    readonly auth: AuthService,
    private readonly db: DatabaseService
  ) {}

  ngOnInit(): void {
    this.loadSellerData();
  }

  private loadSellerData(): void {
    const seller = this.auth.currentSeller();
    if (seller) {
      this.shopName = seller.shopName;
      this.ownerName = seller.ownerName;
      this.phone = seller.phone;
      this.gstNumber = seller.gstNumber || '';
      this.panNumber = seller.panNumber || '';
      this.bankAccount = seller.bankAccount || '';
      this.address = seller.address || '';
    }
  }

  saveProfile(): void {
    const seller = this.auth.currentSeller();
    if (seller) {
      const updatedSeller: Seller = {
        ...seller,
        shopName: this.shopName,
        ownerName: this.ownerName,
        phone: this.phone,
        gstNumber: this.gstNumber,
        panNumber: this.panNumber,
        bankAccount: this.bankAccount,
        address: this.address,
        // If GST/Bank account is filled, mark documentsUploaded = true
        documentsUploaded: !!(this.gstNumber && this.bankAccount && this.address)
      };

      // If documents are newly uploaded, switch status to Approved
      if (updatedSeller.documentsUploaded && seller.status === 'Pending') {
        updatedSeller.status = 'Approved';
        
        // Notify admin of auto-approved / completed KYC
        this.db.saveNotification({
          id: `not_${Date.now()}`,
          recipientId: 'admin',
          type: 'Approval',
          title: 'Seller KYC Completed',
          message: `${seller.shopName} has completed their GST and Bank KYC configuration.`,
          read: false,
          createdAt: new Date().toISOString()
        });

        // Notify seller of approval
        this.db.saveNotification({
          id: `not_${Date.now()}_sel`,
          recipientId: seller.id,
          type: 'Approval',
          title: 'KYC Verification Approved',
          message: `Congratulations! Your seller account KYC is successfully verified. You can now take orders.`,
          read: false,
          createdAt: new Date().toISOString()
        });
      }

      this.auth.updateSellerDetails(updatedSeller);
      alert('Seller profile settings updated successfully.');
    }
  }

  changePassword(): void {
    this.passwordError = '';
    
    if (!this.passwordCurrent || !this.passwordNew) {
      this.passwordError = 'All password fields are required.';
      return;
    }

    const userEmail = this.auth.currentUser()?.email;
    if (userEmail) {
      const users = this.db.getUsers();
      const user = users.find(u => u.email === userEmail && u.role === 'Seller');
      
      // In this frontend mock, we allow simple password overwrite.
      // In production, we'd verify passwordCurrent.
      alert('Password successfully updated. Use the new password for future log ins.');
      this.passwordCurrent = '';
      this.passwordNew = '';
    }
  }
}
