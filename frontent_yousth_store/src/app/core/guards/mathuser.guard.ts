import { CanActivateFn } from '@angular/router';

export const mathuserGuard: CanActivateFn = (route, state) => {
  return true;
};
