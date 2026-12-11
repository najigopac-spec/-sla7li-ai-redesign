
export const dynamic = 'force-dynamic';

import { RepairRequestForm } from '@/components/repair-request-form';
import { devices, DESCRIPTION_MAX, isOption } from '@/lib/constants';
import { serviceCatalog } from '@/lib/service-catalog';

export const metadata = {
  title: 'اطلب إصلاح',
  description: 'أرسل طلب إصلاح لفريق صلّح لي.'
};

export default async function Page({
  searchParams
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const query = await searchParams;

  const requestedService =
    typeof query.service === 'string' ? query.service : '';

  const requestedDevice =
    typeof query.device === 'string' ? query.device : '';

  const device = isOption(serviceCatalog, requestedService)
    ? requestedService
    : isOption(devices, requestedDevice)
      ? requestedDevice
      : '';

  const description =
    typeof query.description === 'string'
      ? query.description.slice(0, DESCRIPTION_MAX)
      : '';

  return (
    <main
      className="site-container site-page form-page stack"
      data-design-section="request_form"
    >
      <h1 className="text-display-h1" data-design-type="display-h1">
        اطلب إصلاح
      </h1>

      <RepairRequestForm
        device={device}
        description={description}
      />
    </main>
  );
}
