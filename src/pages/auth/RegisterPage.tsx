import { Select } from '@/components/forms/Select';
import { DateInput } from '@/components/forms/DateInput';
import { Textarea } from '@/components/forms/Textarea';
import { TextInput } from '@/components/forms/TextInput';
import { Button } from '@/components/ui/Button';
import { useAsyncResource } from '@/hooks/useAsyncResource';
import { useToast } from '@/hooks/useToast';
import { inquiryService } from '@/services/inquiry/inquiryService';
import { PATHS } from '@/routes/paths';
import { APPLICANT_LABELS, type PublicInquiry } from '@/types/inquiry';
import { normalizeInquiryMobile } from '@/utils/inquiryValidation';
import { financeToday as businessDate } from '@/utils/financeCalc';
import { useCallback, useRef, useState, type FormEvent } from 'react';
import { Link, Navigate, useLocation, useSearchParams } from 'react-router-dom';

export function LegacyInquiryRedirect() {
  const { search, hash, state } = useLocation();
  return <Navigate to={{ pathname: PATHS.inquiry, search, hash }} state={state} replace />;
}

const genderOptions = [
  { value: '', label: 'Select gender' },
  { value: 'MALE', label: 'Male' },
  { value: 'FEMALE', label: 'Female' },
  { value: 'OTHER', label: 'Other' },
  { value: 'PREFER_NOT_TO_SAY', label: 'Prefer not to say' },
];
const applicantOptions = Object.entries(APPLICANT_LABELS).map(([value, label]) => ({ value, label }));
const jobOptions = ['Warden', 'Accountant', 'Maintenance', 'Security', 'Other']
  .map((label) => ({ label, value: label.toUpperCase() }));
const controlClass = 'h-10 lg:h-9';

export function RegisterPage() {
  const [params] = useSearchParams();
  const toast = useToast();
  const [form, setForm] = useState<PublicInquiry>(() => ({
    name: '', email: '', phone: '', gender: '', applicantType: 'STUDENT', message: '',
    preferredCity: params.get('city') || undefined,
    propertyId: params.get('propertyId') || undefined,
  }));
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);
  const submitting = useRef(false);
  const key = useRef<string | null>(null);
  const city = form.preferredCity;
  const accommodation = form.applicantType === 'STUDENT' || form.applicantType === 'WORKING_PROFESSIONAL';
  const staff = form.applicantType === 'STAFF_APPLICANT';
  const locations = useAsyncResource(inquiryService.getPublicLocations);
  const loadProperties = useCallback(() => city && accommodation
    ? inquiryService.getPublicProperties(city) : Promise.resolve([]), [city, accommodation]);
  const properties = useAsyncResource(loadProperties);

  function update(fields: Partial<PublicInquiry>) {
    setForm((previous) => ({ ...previous, ...fields }));
    setSuccess(false);
    key.current = null;
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting.current || success) return;
    const fields = event.currentTarget.elements;
    const phone = normalizeInquiryMobile(form.phone);
    const email = form.email.trim();
    const name = form.name.trim();
    const showError = (field: string, message: string) => {
      const control = fields.namedItem(field);
      if (control instanceof HTMLElement) control.focus();
      toast('error', 'Check your inquiry', message);
    };
    if (!name) {
      showError('name', 'Enter your full name.');
      return;
    }
    const emailInput = fields.namedItem('email');
    if (!email || (emailInput instanceof HTMLInputElement && emailInput.validity.typeMismatch)) {
      showError('email', 'Enter a valid email address.');
      return;
    }
    if (!/^[6-9]\d{9}$/.test(phone)) {
      showError('phone', 'Enter a valid Indian mobile number.');
      return;
    }
    if (!form.gender) {
      showError('gender', 'Select a gender option.');
      return;
    }
    if (city && !locations.data?.includes(city)) {
      showError('preferredCity', 'Select an available location, or choose Any location.');
      return;
    }
    if (form.propertyId && !properties.data?.some((property) => property.id === form.propertyId)) {
      showError('propertyId', 'Select an available PG, or choose Any PG.');
      return;
    }
    const moveIn = fields.namedItem('preferredMoveIn');
    if (moveIn instanceof HTMLInputElement && (moveIn.validity.badInput || moveIn.validity.rangeUnderflow)) {
      showError('preferredMoveIn', 'Choose an expected move-in date of today or later.');
      return;
    }
    setSaving(true);
    submitting.current = true;
    key.current ??= crypto.randomUUID();
    try {
      await inquiryService.submitGeneralInquiry({ ...form, phone, name, email }, key.current);
      setSuccess(true);
    } catch (cause) {
      toast('error', 'Unable to submit inquiry', cause instanceof Error ? cause.message : 'Please try again.');
    } finally {
      submitting.current = false;
      setSaving(false);
    }
  };

  return (
    <div>
      <h1 className="typo-page-title">Create an inquiry</h1>
      <p className="typo-secondary mt-1.5">Tell us about yourself and your requirements. Our team will get in touch with you.</p>
      <form className="mt-4 grid grid-cols-1 gap-x-4 gap-y-3 sm:grid-cols-2 lg:gap-y-2" onSubmit={handleSubmit} noValidate>
        <div className="sm:col-span-2">
          <TextInput className={controlClass} label="Full name" name="name" autoComplete="name" placeholder="Enter your full name"
            value={form.name} onChange={(e) => update({ name: e.target.value })} disabled={saving} maxLength={120} required />
        </div>
        <TextInput className={controlClass} label="Email address" name="email" type="email" autoComplete="email" placeholder="Enter your email"
          value={form.email} onChange={(e) => update({ email: e.target.value })} disabled={saving} maxLength={320} required />
        <TextInput className={controlClass} label="Mobile number (+91)" name="phone" type="tel" autoComplete="tel" placeholder="Enter mobile number"
          value={form.phone} onChange={(e) => update({ phone: e.target.value })} disabled={saving} maxLength={32} required />
        <Select className={controlClass} label="Gender" name="gender" options={genderOptions} value={form.gender}
          onChange={(selectedValue) => update({ gender: selectedValue })} disabled={saving} required />
        <Select className={controlClass} label="I am a" name="applicantType" options={applicantOptions} value={form.applicantType}
          onChange={(selectedValue) => {
            const applicantType = selectedValue as PublicInquiry['applicantType'];
            const needsRoom = applicantType === 'STUDENT' || applicantType === 'WORKING_PROFESSIONAL';
            update({ applicantType, preferredCity: applicantType === 'OTHER' ? undefined : city,
              propertyId: needsRoom ? form.propertyId : undefined,
              preferredMoveIn: needsRoom ? form.preferredMoveIn : undefined,
              interestedJobRole: applicantType === 'STAFF_APPLICANT' ? form.interestedJobRole : undefined });
          }} disabled={saving} required />
        {accommodation || staff ? (
          <div>
            <Select className={controlClass} label={staff ? 'Preferred work location' : 'Preferred location'} name="preferredCity"
              options={[{ value: '', label: locations.status === 'loading' ? 'Loading locations…' :
                locations.data?.length ? 'Any location' : 'No locations available' },
                ...(locations.data ?? []).map((name) => ({ label: name, value: name }))]}
              value={city ?? ''} onChange={(selectedValue) => update({ preferredCity: selectedValue || undefined, propertyId: undefined })}
              disabled={saving} />
            {locations.error ? <button type="button" className="text-sm text-primary" onClick={locations.reload}>Could not load locations. Retry</button> : null}
          </div>
        ) : null}
        {accommodation ? (
          <>
            <div>
              <Select className={controlClass} label="Preferred PG" name="propertyId" disabled={saving || !city || properties.status !== 'success'}
                options={[{ value: '', label: !city ? 'Select a location first' : properties.status === 'loading' ? 'Loading PGs…'
                  : properties.data?.length ? 'Any PG' : 'No PGs available' },
                  ...(properties.data ?? []).map(({ id, name }) => ({ value: id, label: name }))]}
                value={form.propertyId ?? ''} onChange={(selectedValue) => update({ propertyId: selectedValue || undefined })} />
              {properties.error ? <button type="button" className="text-sm text-primary" onClick={properties.reload}>Could not load PGs. Retry</button> : null}
            </div>
            <div className="sm:col-span-2">
              <DateInput className={controlClass} label="Expected move-in date" name="preferredMoveIn" min={businessDate()} value={form.preferredMoveIn ?? ''}
                onChange={(e) => update({ preferredMoveIn: e.target.value || undefined })} disabled={saving} />
            </div>
          </>
        ) : null}
        {staff ? <Select className={controlClass} label="Interested job role" name="interestedJobRole" disabled={saving}
          options={[{ value: '', label: 'Any role' }, ...jobOptions]} value={form.interestedJobRole ?? ''}
          onChange={(selectedValue) => update({ interestedJobRole: selectedValue || undefined })} /> : null}
        <div className="sm:col-span-2">
          <Textarea className="py-2" label="Additional requirements (optional)" name="message" placeholder="Tell us about your requirements"
            value={form.message} onChange={(e) => update({ message: e.target.value })} maxLength={2000} rows={2} disabled={saving} />
        </div>
        <div className="sm:col-span-2">
          <Button type="submit" className={controlClass} fullWidth disabled={saving || success}>
            {saving ? 'Submitting…' : success ? 'Inquiry submitted' : 'Submit inquiry'}
          </Button>
          {success ? <p role="status" className="mt-3 text-sm text-success">Your inquiry was saved. Our team will follow up by email.</p> : null}
        </div>
      </form>
      <div className="typo-secondary mt-3 flex flex-wrap justify-center gap-x-5 gap-y-1 text-center">
        <p>Looking for a room? <Link to={PATHS.findRoom} className="font-medium text-primary hover:underline">Browse rooms</Link></p>
        <p>Already have an account? <Link to={PATHS.login} className="font-medium text-primary hover:underline">Login</Link></p>
      </div>
    </div>
  );
}
