import { Component, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-admin-settings',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './settings.component.html',
  styleUrl: './settings.component.css'
})
export class SettingsComponent implements OnInit {
  commissionRate = 8;
  taxRate = 5;
  logisticsPartner = 'Delhivery';
  platformStatus = 'Active';

  constructor() {}

  ngOnInit(): void {
    this.loadSettings();
  }

  private loadSettings(): void {
    this.commissionRate = Number(localStorage.getItem('platform_commission') || '8');
    this.taxRate = Number(localStorage.getItem('platform_tax') || '5');
    this.logisticsPartner = localStorage.getItem('platform_logistics') || 'Delhivery';
    this.platformStatus = localStorage.getItem('platform_status') || 'Active';
  }

  saveSettings(): void {
    localStorage.setItem('platform_commission', String(this.commissionRate));
    localStorage.setItem('platform_tax', String(this.taxRate));
    localStorage.setItem('platform_logistics', this.logisticsPartner);
    localStorage.setItem('platform_status', this.platformStatus);
    alert('Platform global policies updated successfully.');
  }
}
