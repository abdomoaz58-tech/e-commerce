import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { catchError, throwError } from 'rxjs';
import { inject } from '@angular/core';
import { ToastService } from '../services/toast.service';

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const toastService = inject(ToastService);
  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      // Try to get the error message from the backend response first
      let errorMessage = error.error?.message || 'An unknown error occurred!';
      
      if (error.status === 401) {
        errorMessage = error.error?.message || 'Unauthorized. Please login again.';
      } else if (error.status === 403) {
        errorMessage = error.error?.message || 'Access denied. You do not have permission to perform this action.';
      } else if (error.status === 500) {
        errorMessage = error.error?.message || 'Server error. Please try again later.';
      }

      console.error('Global Error Caught:', errorMessage);
      toastService.error(errorMessage);
      
      return throwError(() => new Error(errorMessage));
    })
  );
};
