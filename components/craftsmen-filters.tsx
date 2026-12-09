
import Form from 'next/form';
import { cities, specialties } from '@/lib/constants';
import { Button } from '@/components/ui/button';

export function CraftsmenFilters({
  city,
  specialty,
}: {
  city: string;
  specialty: string;
}) {
  return (
    <Form action="/craftsmen" className="stack filter-row">
      <div className="field">
        <label htmlFor="directory-city">المدينة</label>
        <select
          id="directory-city"
          className="field-control"
          name="city"
          defaultValue={city}
        >
          <option value="">كل المدن</option>
          {cities.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>

      <div className="field">
        <label htmlFor="directory-specialty">التخصص</label>
        <input
          id="directory-specialty"
          className="field-control"
          type="search"
          name="specialty"
          list="directory-specialties"
          defaultValue={specialty}
          placeholder="كتب اسم الخدمة أو التخصص..."
          autoComplete="off"
        />

        <datalist id="directory-specialties">
          {specialties.map((item) => (
            <option key={item} value={item} />
          ))}
        </datalist>
      </div>

      <Button type="submit" className="site-button">
        عرض النتائج
      </Button>
    </Form>
  );
}
