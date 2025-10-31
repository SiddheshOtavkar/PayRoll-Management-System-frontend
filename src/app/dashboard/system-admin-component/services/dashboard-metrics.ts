import { Injectable } from '@angular/core';
import { Organization } from './organization';
import { forkJoin, map, Observable } from 'rxjs';
import { UserService } from './user-service';

@Injectable({
  providedIn: 'root',
})
export class DashboardMetrics {
  constructor(private orgService: Organization, private userService: UserService) {}

  getDashboardStats(): Observable<any> {
    return forkJoin({
      orgs: this.orgService.getAllOrganizations(),
      users: this.userService.getAllUsers(),
    }).pipe(
      map(({ orgs, users }) => ({
        totalOrgs: orgs.length,
        pendingOrgs: orgs.filter((o) => o.status === 'PENDING').length,
        totalUsers: users.length,
        activeUsers: users.filter((u) => u.status === 'ACTIVE').length,
      }))
    );
  }
}
