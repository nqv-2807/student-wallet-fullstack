import { Pipe, PipeTransform } from '@angular/core';

@Pipe({ name: 'vnd', standalone: true })
export class VndPipe implements PipeTransform {
  transform(value: number | null | undefined, showSign = false): string {
    if (value == null) return '0 đ';
    const abs = Math.abs(value);
    const formatted = new Intl.NumberFormat('vi-VN').format(abs).replace(/\./g, '.') + ' đ';
    if (showSign) return (value >= 0 ? '+' : '-') + formatted;
    return formatted;
  }
}
