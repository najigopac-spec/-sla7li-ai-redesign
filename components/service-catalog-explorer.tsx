'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { devices, getDeviceServices, serviceCatalog } from '@/lib/service-catalog';

export function ServiceCatalogExplorer() {
  const [selectedDevice, setSelectedDevice] = useState<string | null>(null);
  const [search, setSearch] = useState('');

  const results = useMemo(() => {
    const q = search.trim().toLocaleLowerCase('ar');
    if (!q) return [];
    return serviceCatalog.filter(item => item.toLocaleLowerCase('ar').includes(q)).slice(0, 60);
  }, [search]);

  const selectedServices = selectedDevice ? getDeviceServices(selectedDevice) : [];

  return (
    <div className="space-y-5">
      <div className="mx-auto max-w-2xl">
        <label htmlFor="service-catalog-search" className="mb-2 block text-sm font-bold text-slate-700">
          قلب على الجهاز أو الخدمة اللي محتاج
        </label>
        <input
          id="service-catalog-search"
          value={search}
          onChange={event => { setSearch(event.target.value); setSelectedDevice(null); }}
          placeholder="مثال: إصلاح الشاشة، ثلاجة، مكيف..."
          className="w-full rounded-2xl border border-blue-200 bg-white px-4 py-3 text-right text-sm shadow-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
        />
        <p className="mt-2 text-center text-xs text-slate-500">
          50 نوع جهاز × 20 مهمة إصلاح = {serviceCatalog.length} خدمة
        </p>
      </div>

      {search.trim() ? (
        <div>
          <div className="mb-3 text-sm font-bold text-[#082b62]">
            نتائج البحث ({results.length}{' '}
            {results.length === 60 ? 'الأولى' : ''})
          </div>
          {results.length ? (
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {results.map(service => {
                const [task, device] = service.split(' — ');
                return (
                  <Link
                    key={service}
                    href={`/request?device=${encodeURIComponent(device)}&description=${encodeURIComponent(task)}`}
                    className="rounded-xl border border-blue-100 bg-white p-3 text-sm font-semibold text-[#082b62] shadow-sm transition hover:border-orange-300 hover:bg-orange-50"
                  >
                    <span className="block">{task}</span>
                    <span className="mt-1 block text-xs font-normal text-slate-500">{device}</span>
                    <span className="mt-2 block text-xs font-black text-orange-600">اختار هاد الخدمة ←</span>
                  </Link>
                );
              })}
            </div>
          ) : (
            <p className="rounded-xl bg-white p-5 text-center text-sm text-slate-500">ما لقيناش هاد الخدمة. جرّب كلمة أخرى.</p>
          )}
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {devices.map((device, index) => (
              <button
                key={device}
                type="button"
                onClick={() => setSelectedDevice(device)}
                aria-pressed={selectedDevice === device}
                className={`flex min-h-24 flex-col items-center justify-center rounded-2xl border p-3 text-center shadow-sm transition ${
                  selectedDevice === device
                    ? 'border-orange-400 bg-orange-50 ring-2 ring-orange-100'
                    : 'border-blue-100 bg-white hover:-translate-y-0.5 hover:border-orange-300'
                }`}
              >
                <span className="text-2xl">{['🧊','🧺','❄️','🔥','📺','💻','📱','📡','🔌','🛠️'][index % 10]}</span>
                <span className="mt-2 text-xs font-bold leading-5 text-[#082b62]">{device}</span>
                <span className="mt-1 text-[10px] font-semibold text-orange-600">20 خدمة ←</span>
              </button>
            ))}
          </div>

          {selectedDevice && (
            <div className="rounded-2xl border border-blue-100 bg-white p-4 shadow-sm sm:p-5">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-black text-[#082b62]">اختار نوع الخدمة: {selectedDevice}</h3>
                <button type="button" onClick={() => setSelectedDevice(null)} className="text-xs font-bold text-orange-600">رجوع للأجهزة</button>
              </div>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {selectedServices.map(task => (
                  <Link
                    key={task}
                    href={`/request?device=${encodeURIComponent(selectedDevice)}&description=${encodeURIComponent(task)}`}
                    className="rounded-xl border border-blue-100 bg-[#f7faff] p-3 text-sm font-semibold text-[#082b62] transition hover:border-orange-300 hover:bg-orange-50"
                  >
                    {task}
                    <span className="mt-1 block text-xs font-black text-orange-600">طلب هاد الخدمة ←</span>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
