import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

@Component({
  standalone: true,
  template: ''
})
export class RedirectComponent {

  constructor(private auth: AuthService, private router: Router) {

    if (auth.hasRole('ADMIN')) {
      router.navigate(['/dashboard/admin']);
    }
    else if (auth.hasRole('VENDOR')) {
      router.navigate(['/dashboard/vendor']);
    }
    else if (auth.hasRole('FINANCE')) {
      router.navigate(['/dashboard/finance']);
    }
    else {
      router.navigate(['/dashboard/user']);
    }

  }

}