
import {
  devices,
  specialties,
  DESCRIPTION_MAX,
  isOption,
} from '@/lib/constants';

const diagnosisOptions = [
  ...devices,
  ...specialties,
];

export function diagnosisFields(
  device: unknown,
  description: unknown
) {
  const errors: Record<string, string> = {};

  if (!isOption(diagnosisOptions, device)) {
    errors.device = 'اختار الجهاز أو الخدمة اللي فيها المشكل.';
  }

  if (
    typeof description !== 'string' ||
    !description.trim() ||
    description.trim().length > DESCRIPTION_MAX
  ) {
    errors.description = 'وصف لينا المشكل باختصار.';
  }

  return errors;
}
