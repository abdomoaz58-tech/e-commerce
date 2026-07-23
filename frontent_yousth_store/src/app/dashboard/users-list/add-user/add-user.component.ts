import { Component, inject, output } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { UserService } from '../../../core/services/user.service';

@Component({
  selector: 'app-add-user',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './add-user.component.html'
})
export class AddUserComponent {
  private fb = inject(FormBuilder);
  private userService = inject(UserService);
  userAdded = output<void>();

  userForm = this.fb.group({
    name: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    role: ['user', Validators.required]
  });

  save() {
    if (this.userForm.valid) {
      // In a real app, call userService.createUser() here
      console.log('Adding:', this.userForm.value);
      this.userAdded.emit();
      this.userForm.reset();
    }
  }
}
