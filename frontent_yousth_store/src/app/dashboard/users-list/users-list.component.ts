import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { UserService } from '../../core/services/user.service';
import { User } from '../../core/models/user.model';
import { ToastService } from '../../core/services/toast.service';
import { ConfirmDialogService } from '../../core/services/confirm-dialog.service';
import { AddUserComponent } from './add-user/add-user.component';

@Component({
  selector: 'app-users-list',
  standalone: true,
  imports: [CommonModule, AddUserComponent],
  templateUrl: './users-list.component.html',
  styleUrl: './users-list.component.css'
})
export class UsersListComponent implements OnInit {
  private userService = inject(UserService);
  private toastService = inject(ToastService);
  private confirmDialogService = inject(ConfirmDialogService);
  
  users = signal<User[]>([]);
  loading = signal<boolean>(false);

  ngOnInit(): void {
    this.loadUsers();
  }

  loadUsers(): void {
    this.loading.set(true);
    this.userService.getUsers().subscribe({
      next: (data) => { this.users.set(data); this.loading.set(false); },
      error: (err) => { 
        console.error('Error fetching users:', err);
        this.toastService.error('Failed to load users');
        this.loading.set(false);
      }
    });
  }

  async removeUser(id: string): Promise<void> {
    const isConfirmed = await this.confirmDialogService.confirm({
      title: 'Confirm Delete',
      message: 'Are you sure you want to delete this user?'
    });
    if (isConfirmed) {
      this.userService.deleteUser(id).subscribe({
        next: () => {
          this.users.update(list => list.filter(u => u._id !== id));
          this.toastService.success('User deleted successfully');
        },
        error: (err) => {
          console.error('Error deleting user:', err);
          this.toastService.error('Failed to delete user');
        }
      });
    }
  }
}
