import { useEffect, useRef, useState, type FormEvent } from 'react';
import { X } from 'lucide-react';
import { STUDIO } from '../data/studio';
import { startScroll, stopScroll } from '../experience/stage';
import { closeBooking, type BookingRequest } from '../lib/booking';

const MARKETS = ['India', 'Middle East', 'UK and Europe', 'The Americas', 'Asia-Pacific', 'Several'];
const STAGES = ['An idea', 'Finding its feet', 'Growing fast', 'Market leader'];
const BUDGETS = ['₹50k – ₹1L', '₹1L – ₹3L', '₹3L – ₹7L', '₹7L+', 'Prefer to discuss'];
const NEEDS = ['Strategy', 'Identity and design', 'Copy and content', 'Website or app', 'Film or photography', 'Ads and growth', 'Creative direction', 'Not sure yet'];

type Errors = { email?: string; brand?: string };

function Choices({ legend, name, options, multiple, preset }: { legend: string; name: string; options: string[]; multiple?: boolean; preset?: string }) {
  return (
    <fieldset className="bk__set">
      <legend>{legend}</legend>
      <div className="bk__chips">
        {options.map((o) => (
          <label key={o} className="bk__chip">
            <input type={multiple ? 'checkbox' : 'radio'} name={name} value={o} defaultChecked={o === preset} />
            <span>{o}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

/** Calendly's page for the session, with what the visitor already told us filled in. */
function calendarUrl(prefill: Record<string, string>) {
  const look = { hide_event_type_details: '1', hide_landing_page_details: '1', background_color: '0c0c0f', text_color: 'f5f5f0', primary_color: '5b8cff' };
  const params = Object.entries({ ...prefill, ...look, embed_type: 'Inline', embed_domain: window.location.hostname })
    .filter(([, v]) => v)
    .map(([k, v]) => `${k}=${encodeURIComponent(v)}`)
    .join('&');
  return `${STUDIO.calendly}?${params}`;
}

/**
 * Book a Working Session: a few questions, then Calendly's calendar. The
 * answers travel in the event's "anything that will help us prepare" field,
 * so there is no server behind the form.
 */
export default function BookingDialog({ interest, need }: BookingRequest) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [errors, setErrors] = useState<Errors>({});
  const [calendar, setCalendar] = useState<string | null>(null);

  useEffect(() => {
    const d = dialog.current;
    if (d && !d.open) d.showModal();
    stopScroll();
    return startScroll;
  }, []);

  const close = () => dialog.current?.close();

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    const text = (key: string) => String(data.get(key) ?? '').trim();
    const email = text('email');
    const brand = text('brand');
    const next: Errors = {};
    if (!/^\S+@\S+\.\S+$/.test(email)) next.email = 'We need a work email to send the invite.';
    if (!brand) next.brand = 'Tell us the brand, so we can prepare.';
    setErrors(next);
    if (next.email || next.brand) {
      (form.elements.namedItem(next.email ? 'email' : 'brand') as HTMLInputElement).focus();
      return;
    }
    const rows: [string, string][] = [
      ['Brand and website', brand],
      ['Interested in', interest ?? ''],
      ['Budget', text('budget')],
      ['Sells in', text('market')],
      ['Stage', text('stage')],
      ['Needs', data.getAll('need').join(', ')],
      ['A great year would be', text('goal')],
    ];
    const answers = rows.filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`).join('\n');
    setCalendar(calendarUrl({ name: text('name'), email, a1: answers }));
    dialog.current?.scrollTo({ top: 0 });
  };

  return (
    <dialog
      ref={dialog}
      className={calendar ? 'bk bk--time' : 'bk'}
      aria-labelledby="bk-title"
      data-lenis-prevent
      onClose={closeBooking}
      // A click on the dialog element itself is a click on the backdrop.
      onClick={(e) => e.target === e.currentTarget && close()}
    >
      <div className="bk__panel">
        <button type="button" className="bk__close" aria-label="Close" onClick={close}>
          <X size={18} />
        </button>

        {calendar && (
          <div className="bk__time">
            <h2 id="bk-title" className="bk__title">
              Pick a <em>time.</em>
            </h2>
            <p className="bk__lead">Your answers come with the booking.</p>
            <iframe className="bk__calendar" src={calendar} title="Pick a time for your Working Session" />
            <div className="bk__actions">
              <button type="button" className="bk__ghost" onClick={() => setCalendar(null)}>
                Edit my answers
              </button>
              <a className="bk__mail" href={calendar} target="_blank" rel="noopener noreferrer">
                Calendar not loading? Open it in a new tab
              </a>
            </div>
          </div>
        )}

        {/* Kept mounted behind the calendar, so going back returns to what was typed. */}
        <form className="bk__form" noValidate onSubmit={submit} hidden={!!calendar}>
          <h2 id={calendar ? undefined : 'bk-title'} className="bk__title">
            Tell us where <em>you are.</em>
          </h2>
          <p className="bk__lead">45 minutes with a VRYKS director. No deck. No sales script.</p>
          {interest && <p className="bk__lead bk__lead--pick">You picked {interest}.</p>}

          <div className="bk__fields">
            <label className="bk__field">
              <span>Your name</span>
              <input name="name" autoComplete="name" maxLength={80} />
            </label>
            <label className="bk__field">
              <span>Work email</span>
              <input name="email" type="email" autoComplete="email" maxLength={120} required aria-invalid={!!errors.email} aria-describedby="bk-email-note" />
              <small id="bk-email-note" data-error={!!errors.email || undefined}>
                {errors.email ?? 'We’ll send the invite here.'}
              </small>
            </label>
            <label className="bk__field bk__field--wide">
              <span>Brand name and website</span>
              <input name="brand" autoComplete="organization" maxLength={160} required aria-invalid={!!errors.brand} aria-describedby="bk-brand-note" />
              {errors.brand && (
                <small id="bk-brand-note" data-error>
                  {errors.brand}
                </small>
              )}
            </label>
          </div>

          <Choices legend="What do you need? Tick all that apply." name="need" options={NEEDS} multiple preset={need} />
          <Choices legend="Where do you sell?" name="market" options={MARKETS} />
          <Choices legend="Where is the business?" name="stage" options={STAGES} />
          <Choices legend="Project or monthly budget" name="budget" options={BUDGETS} />

          <label className="bk__field">
            <span>What would make this a great year for your brand?</span>
            <textarea name="goal" rows={3} maxLength={600} />
          </label>

          <p className="bk__consent">
            Next, your answers go to Calendly, which runs our calendar. See our{' '}
            <a href="/privacy" target="_blank" rel="noopener">
              Privacy Policy
            </a>
            .
          </p>

          <div className="bk__actions">
            <button type="submit" className="bk__submit">
              Next: pick a time
            </button>
            <a className="bk__mail" href={`mailto:${STUDIO.email}`}>
              or write to {STUDIO.email}
            </a>
          </div>
        </form>
      </div>
    </dialog>
  );
}
