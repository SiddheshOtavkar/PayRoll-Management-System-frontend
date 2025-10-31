import { Component, Input, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { TokenService } from '../../../../services/token-service';

@Component({
  selector: 'app-profile-card',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './profile-card.html',
  styleUrl: './profile-card.scss',
})
export class ProfileCard implements OnInit {
  @Input() sidebarMode: boolean = false; // if needed later
  profile: any = null;

  constructor(private http: HttpClient, private tokenService: TokenService) {}

  ngOnInit() {
    const username = this.tokenService.getUsername();
    if (username) {
      this.http
        .get(`http://localhost:8081/api/users/username/${username}`)
        .subscribe({
          next: (res) => (this.profile = res),
          error: (err) => console.error('Error fetching profile:', err),
        });
    }
  }
}
