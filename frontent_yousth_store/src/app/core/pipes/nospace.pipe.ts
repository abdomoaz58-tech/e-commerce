import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'nospace',
  standalone: true
})
export class NospacePipe implements PipeTransform {

  transform(value: unknown, ...args: unknown[]): unknown {
    if (typeof value === 'string') {
      return value.replace(/\s+/g, '');
    }
    return value;
  }

}
