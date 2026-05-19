import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

export function maxDateValidator(maxDate: Date): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    if (!control.value) {
      return null;
    }

    const selectedDate = new Date(control.value);

    selectedDate.setHours(0, 0, 0, 0);

    const compareDate = new Date(maxDate);
    compareDate.setHours(0, 0, 0, 0);

    if (selectedDate > compareDate) {
      return {
        maxDate: {
          max: compareDate,
          actual: selectedDate
        }
      };
    }

    return null;
  };
}