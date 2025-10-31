import { Component, Input, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-organization-info',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './organization-info-component.html',
  styleUrls: ['./organization-info-component.scss']
})
export class OrganizationInfoComponent implements OnChanges {
  @Input() org: any;
  isVerified = false;

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['org'] && this.org) {
      this.isVerified = this.org.status === 'VERIFIED';
    }
  }
}
