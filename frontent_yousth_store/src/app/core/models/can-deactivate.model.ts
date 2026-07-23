import { Observable } from 'rxjs';

export interface CanDeactivate {
  canDeactivate: () => boolean | Observable<boolean>;
}
