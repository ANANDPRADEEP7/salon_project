import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  Clock,
  Loader2,
  Scissors,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useScrollReveal } from '../../hooks/useScrollReveal';
import { publicApi } from '../../services/api';

function validatePhoneNumber(raw) {
  const trimmed = raw.trim();
  if (!trimmed) return 'Enter your phone number.';
  if (!/^\+?[0-9\s\-()]+$/.test(trimmed)) {
    return 'Phone number can only contain digits, +, spaces, or dashes.';
  }
  const digits = trimmed.replace(/\D/g, '');
  if (digits.length < 10 || digits.length > 15) {
    return 'Enter a valid 10 to 15 digit phone number.';
  }
  if (/^(\d)\1+$/.test(digits)) {
    return 'Enter a valid phone number.';
  }
  if (digits.length === 10 && !/^[6-9]/.test(digits)) {
    return 'Enter a valid 10-digit mobile number starting with 6-9 (or include country code).';
  }
  return '';
}

function getTodayDateString() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getCurrentTimeHHMM() {
  const now = new Date();
  const h = String(now.getHours()).padStart(2, '0');
  const min = String(now.getMinutes()).padStart(2, '0');
  return `${h}:${min}`;
}

function formatTime12Hour(timeStr) {
  if (!timeStr || typeof timeStr !== 'string') return '';
  const match = timeStr.trim().match(/^(\d{1,2}):(\d{2})/);
  if (!match) return timeStr;
  let hours = parseInt(match[1], 10);
  const minutes = match[2];
  if (Number.isNaN(hours)) return timeStr;
  const period = hours >= 12 ? 'PM' : 'AM';
  hours = hours % 12 || 12;
  return `${hours}:${minutes} ${period}`;
}

export default function BookingSection({
  services = [],
  barbers = [],
  selectedServiceId,
  selectedBarberId,
  onSelectServiceId,
}) {
  const [date, setDate] = useState(() => getTodayDateString());
  const [slots, setSlots] = useState([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [selectedTime, setSelectedTime] = useState('');

  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [notes, setNotes] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const submittingRef = useRef(false);
  const [formError, setFormError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [confirmedBooking, setConfirmedBooking] = useState(null);
  const [showSuccessPopup, setShowSuccessPopup] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const sectionRef = useRef(null);
  useScrollReveal(sectionRef, '.book-reveal');

  const activeServiceId = selectedServiceId || services[0]?.id || '';
  const activeBarberId = selectedBarberId || barbers[0]?.id || '';

  const selectedService = useMemo(
    () => services.find((s) => Number(s.id) === Number(activeServiceId)),
    [services, activeServiceId]
  );

  const visibleSlots = useMemo(() => {
    const isToday = date === getTodayDateString();
    const nowTime = isToday ? getCurrentTimeHHMM() : '';
    return slots.filter((slot) => {
      if (slot.reason === 'past') return false;
      if (isToday && slot.time <= nowTime) return false;
      return true;
    });
  }, [slots, date]);

  const loadAvailability = useCallback(async () => {
    if (!activeBarberId || !date) return;
    setLoadingSlots(true);
    setFormError('');
    try {
      const res = await publicApi.getAvailability(activeBarberId, date);
      const nextSlots = res.data?.slots || [];
      setSlots(nextSlots);
      setSelectedTime((prev) => {
        const stillAvailable = nextSlots.find((s) => s.time === prev && s.available);
        return stillAvailable ? prev : '';
      });
    } catch (err) {
      setFormError(
        err.response?.data?.message || 'Unable to fetch available time slots. Please check backend connection.'
      );
      setSlots([]);
    } finally {
      setLoadingSlots(false);
    }
  }, [activeBarberId, date]);

  useEffect(() => {
    loadAvailability();
  }, [loadAvailability]);

  useEffect(() => {
    if (!showSuccessPopup) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') setShowSuccessPopup(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [showSuccessPopup]);

  const validateClient = () => {
    const errs = {};
    if (!activeServiceId) errs.service_id = 'Please select a service.';
    if (!date) errs.appointment_date = 'Please choose an appointment date.';
    if (!selectedTime) errs.appointment_time = 'Please pick an available time slot.';
    if (customerName.trim().length < 2) errs.customer_name = 'Enter your full name.';
    const phoneErr = validatePhoneNumber(customerPhone);
    if (phoneErr) errs.customer_phone = phoneErr;
    setFieldErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submittingRef.current) return;
    setFormError('');
    if (!validateClient()) return;

    submittingRef.current = true;
    setSubmitting(true);
    try {
      const res = await publicApi.createAppointment({
        service_id: Number(activeServiceId),
        barber_id: activeBarberId ? Number(activeBarberId) : undefined,
        appointment_date: date,
        appointment_time: selectedTime,
        customer_name: customerName.trim(),
        customer_phone: customerPhone.trim(),
        notes: notes.trim() || null,
      });

      setConfirmedBooking(res.data.data);
      setSuccessMessage(
        'Your appointment has been booked successfully. Thank you for choosing MARAAS Men Salon.'
      );
      setShowSuccessPopup(true);
      setCustomerName('');
      setCustomerPhone('');
      setNotes('');
      setSelectedTime('');
      await loadAvailability();
    } catch (err) {
      if (err.response?.status === 409) {
        setFormError(
          err.response.data?.message || 'This time slot was just reserved. Please select another time.'
        );
        await loadAvailability();
      } else if (err.response?.status === 422 && err.response.data?.errors) {
        const mapped = {};
        for (const [key, msgs] of Object.entries(err.response.data.errors)) {
          mapped[key] = Array.isArray(msgs) ? msgs[0] : msgs;
        }
        setFieldErrors(mapped);
        setFormError(err.response.data?.message || 'Please check the highlighted booking fields.');
      } else {
        setFormError(err.response?.data?.message || 'Could not complete your booking. Please try again.');
      }
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  };

  return (
    <section
      id="booking"
      ref={sectionRef}
      className="relative overflow-hidden border-t border-[#7E1025]/10 bg-white py-16 sm:py-24 lg:py-28"
    >
      <div className="pointer-events-none absolute left-1/2 top-0 h-80 w-[min(640px,100vw)] -translate-x-1/2 rounded-full bg-[#7E1025]/6 blur-[140px]" />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="book-reveal text-center">
          <p className="font-courgette text-base text-[#7E1025] sm:text-lg">
            Private Chair Reservation
          </p>
          <h2 className="font-heading mt-3 text-3xl font-bold uppercase tracking-[-0.01em] text-[#1A1013] sm:text-5xl">
            BOOK YOUR <span className="font-courgette text-gold-gradient normal-case tracking-normal">Appointment</span>
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-[#5B4B50] sm:text-base">
            Real-time chair availability synced directly with our studio schedule. Select your ritual, date, and preferred hour.
          </p>
        </div>

        <div className="mt-14 grid gap-8 lg:grid-cols-12">
          {/* Booking Form */}
          <div className="book-reveal glass-panel min-w-0 rounded-3xl p-5 sm:p-9 lg:col-span-8">
            {confirmedBooking ? (
              <div className="py-6 text-center">
                <div className="relative mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-emerald-500/35 bg-emerald-50 text-emerald-600">
                  <span className="absolute inset-0 animate-ping rounded-full bg-emerald-400/25" />
                  <CheckCircle2 className="relative h-9 w-9" />
                </div>
                <p className="mt-5 font-courgette text-base text-[#7E1025] sm:text-lg">
                  Reservation Confirmed
                </p>
                <h3 className="mt-2 font-display text-2xl font-black uppercase text-[#1A1013] sm:text-3xl">
                  Booking Confirmed Successfully!
                </h3>
                <p className="mx-auto mt-2 max-w-md text-sm text-[#5B4B50]">
                  Your appointment has been booked successfully. Thank you for choosing MARAAS Men Salon.
                </p>

                <div className="mx-auto mt-8 max-w-md rounded-2xl border border-[#7E1025]/15 bg-white/85 p-5 text-left text-sm shadow-sm backdrop-blur-md">
                  <div className="flex justify-between gap-4 border-b border-[#7E1025]/10 pb-3">
                    <span className="text-[#5B4B50]">Booking ID</span>
                    <span className="font-mono font-bold text-[#7E1025]">
                      #{confirmedBooking.id} ({confirmedBooking.reference_code})
                    </span>
                  </div>
                  <div className="flex justify-between gap-4 border-b border-[#7E1025]/10 py-3">
                    <span className="text-[#5B4B50]">Customer Name</span>
                    <span className="font-semibold text-[#1A1013]">
                      {confirmedBooking.customer_name}
                    </span>
                  </div>
                  <div className="flex justify-between gap-4 border-b border-[#7E1025]/10 py-3">
                    <span className="text-[#5B4B50]">Selected Service</span>
                    <span className="font-semibold text-[#1A1013]">
                      {confirmedBooking.service?.name}
                    </span>
                  </div>
                  {confirmedBooking.barber?.name && (
                    <div className="flex justify-between gap-4 border-b border-[#7E1025]/10 py-3">
                      <span className="text-[#5B4B50]">Selected Barber</span>
                      <span className="font-semibold text-[#1A1013]">
                        {confirmedBooking.barber.name}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between gap-4 border-b border-[#7E1025]/10 py-3">
                    <span className="text-[#5B4B50]">Appointment Date</span>
                    <span className="font-semibold text-[#1A1013]">
                      {confirmedBooking.appointment_date}
                    </span>
                  </div>
                  <div className="flex justify-between gap-4 border-b border-[#7E1025]/10 py-3">
                    <span className="text-[#5B4B50]">Appointment Time</span>
                    <span className="font-semibold text-[#7E1025]">
                      {formatTime12Hour(confirmedBooking.appointment_time)}
                    </span>
                  </div>
                  <div className="flex justify-between gap-4 border-b border-[#7E1025]/10 py-3">
                    <span className="text-[#5B4B50]">Total Amount</span>
                    <span className="font-bold text-[#7E1025]">
                      ₹{Number(confirmedBooking.service?.price ?? 0).toLocaleString('en-IN')}
                    </span>
                  </div>
                  <div className="flex justify-between gap-4 pt-3">
                    <span className="text-[#5B4B50]">Booking Status</span>
                    <span
                      className={`rounded-full px-3 py-0.5 text-xs font-bold uppercase tracking-wider ${
                        confirmedBooking.status === 'confirmed'
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-[#7E1025]/10 text-[#7E1025]'
                      }`}
                    >
                      {confirmedBooking.status}
                    </span>
                  </div>
                </div>

                <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
                  <Link
                    to="/my-bookings"
                    className="btn-gold inline-flex items-center justify-center rounded-full px-7 py-3 text-xs font-bold uppercase tracking-[0.18em]"
                  >
                    View My Bookings
                  </Link>
                  <button
                    type="button"
                    onClick={() => setConfirmedBooking(null)}
                    className="btn-glass rounded-full px-7 py-3 text-xs font-semibold uppercase tracking-[0.18em]"
                  >
                    Book Another Appointment
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-7" noValidate>
                {formError && (
                  <div className="flex items-start gap-3 rounded-2xl border border-[#7E1025]/35 bg-[#FDF5F7] p-4 text-sm text-[#7E1025]">
                    <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-[#7E1025]" />
                    <span>{formError}</span>
                  </div>
                )}

                {/* Step 1: Service */}
                <div>
                  <label
                    htmlFor="booking-service"
                    className="mb-2 block text-xs font-bold uppercase tracking-[0.2em] text-[#7E1025]"
                  >
                    1. Select Service
                  </label>
                  <select
                    id="booking-service"
                    value={activeServiceId}
                    onChange={(e) => onSelectServiceId(e.target.value)}
                    className="glass-input w-full rounded-xl px-4 py-3.5 text-base text-[#1A1013] outline-none sm:text-sm"
                  >
                    {services.map((svc) => (
                      <option key={svc.id} value={svc.id}>
                        {svc.name} — ₹{Number(svc.price).toFixed(0)} ({svc.duration_minutes}m)
                      </option>
                    ))}
                  </select>
                  {fieldErrors.service_id && (
                    <p className="mt-1.5 text-xs text-[#A31934]">{fieldErrors.service_id}</p>
                  )}
                </div>

                {/* Step 2: Date */}
                <div>
                  <label
                    htmlFor="booking-date"
                    className="mb-2 block text-xs font-bold uppercase tracking-[0.2em] text-[#7E1025]"
                  >
                    2. Appointment Date
                  </label>
                  <div className="relative">
                    <Calendar className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#7E1025]" />
                    <input
                      id="booking-date"
                      type="date"
                      min={getTodayDateString()}
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                      className="glass-input w-full min-w-0 max-w-full rounded-xl py-3.5 pl-11 pr-4 text-base text-[#1A1013] outline-none sm:text-sm"
                    />
                  </div>
                  {fieldErrors.appointment_date && (
                    <p className="mt-1.5 text-xs text-[#A31934]">{fieldErrors.appointment_date}</p>
                  )}
                </div>

                {/* Step 4: Time Slots */}
                <div>
                  <div className="mb-2.5 flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#7E1025]">
                      3. Available Time Slots
                    </span>
                    {loadingSlots && (
                      <span className="inline-flex items-center gap-1.5 text-xs text-[#5B4B50]">
                        <Loader2 className="h-3.5 w-3.5 animate-spin text-[#7E1025]" />
                        Checking schedule...
                      </span>
                    )}
                  </div>

                  {visibleSlots.length === 0 && !loadingSlots ? (
                    <div className="rounded-2xl border border-[#7E1025]/15 bg-white px-4 py-4 text-sm text-[#5B4B50]">
                      All time slots for today have already passed. Please choose tomorrow or another date to view upcoming slots.
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 lg:grid-cols-6">
                      {visibleSlots.map((slot) => {
                        const active = selectedTime === slot.time;
                        return (
                          <button
                            key={slot.time}
                            type="button"
                            disabled={!slot.available}
                            onClick={() => {
                              setSelectedTime(slot.time);
                              setFieldErrors((p) => ({ ...p, appointment_time: undefined }));
                            }}
                            className={`rounded-xl px-3 py-2.5 text-xs font-semibold transition-all ${
                              !slot.available
                                ? 'cursor-not-allowed border border-[#7E1025]/10 bg-[#F4ECEF]/70 text-[#9E8B91] line-through'
                                : active
                                  ? 'btn-gold'
                                  : 'btn-glass'
                            }`}
                          >
                            {slot.label}
                          </button>
                        );
                      })}
                    </div>
                  )}
                  {fieldErrors.appointment_time && (
                    <p className="mt-1.5 text-xs text-[#A31934]">{fieldErrors.appointment_time}</p>
                  )}
                </div>

                {/* Step 4: Customer Details */}
                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="customer-name"
                      className="mb-2 block text-xs font-bold uppercase tracking-[0.2em] text-[#7E1025]"
                    >
                      Full Name
                    </label>
                    <input
                      id="customer-name"
                      type="text"
                      placeholder="Full Name"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      className="glass-input w-full rounded-xl px-4 py-3 text-sm text-[#1A1013] placeholder:text-[#9E8B91] outline-none"
                    />
                    {fieldErrors.customer_name && (
                      <p className="mt-1 text-xs text-[#A31934]">{fieldErrors.customer_name}</p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="customer-phone"
                      className="mb-2 block text-xs font-bold uppercase tracking-[0.2em] text-[#7E1025]"
                    >
                      Phone Number
                    </label>
                    <input
                      id="customer-phone"
                      type="tel"
                      inputMode="tel"
                      maxLength={18}
                      placeholder="+91 98765 43210"
                      value={customerPhone}
                      onChange={(e) => {
                        const sanitized = e.target.value.replace(/[^0-9+\s\-()]/g, '');
                        setCustomerPhone(sanitized);
                        if (fieldErrors.customer_phone) {
                          const nextErr = validatePhoneNumber(sanitized);
                          setFieldErrors((p) => ({
                            ...p,
                            customer_phone: nextErr || undefined,
                          }));
                        }
                      }}
                      onBlur={() => {
                        if (customerPhone.trim()) {
                          const err = validatePhoneNumber(customerPhone);
                          setFieldErrors((p) => ({
                            ...p,
                            customer_phone: err || undefined,
                          }));
                        }
                      }}
                      className="glass-input w-full rounded-xl px-4 py-3 text-sm text-[#1A1013] placeholder:text-[#9E8B91] outline-none"
                    />
                    {fieldErrors.customer_phone && (
                      <p className="mt-1 text-xs text-[#A31934]">{fieldErrors.customer_phone}</p>
                    )}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="booking-notes"
                    className="mb-2 block text-xs font-bold uppercase tracking-[0.2em] text-[#7E1025]"
                  >
                    Styling Preferences / Notes (Optional)
                  </label>
                  <textarea
                    id="booking-notes"
                    rows={3}
                    placeholder="Haircut style, beard preference, or facial notes..."
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="w-full rounded-xl border border-[#7E1025]/20 bg-white px-4 py-3 text-sm text-[#1A1013] placeholder:text-[#9E8B91] outline-none focus:border-[#7E1025]"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="btn-gold inline-flex w-full items-center justify-center gap-2 rounded-full py-4 text-xs font-bold uppercase tracking-[0.2em] disabled:opacity-60"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Confirming Reservation...
                    </>
                  ) : (
                    'Confirm Appointment'
                  )}
                </button>
              </form>
            )}
          </div>

          {/* Live Summary Card */}
          <aside className="book-reveal glass-panel min-w-0 flex flex-col justify-between rounded-3xl p-6 sm:p-7 lg:col-span-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.28em] text-[#7E1025]">
                Reservation Summary
              </p>
              <h3 className="font-heading mt-2 text-2xl font-bold uppercase text-[#1A1013]">
                Your Session
              </h3>

              <div className="mt-7 space-y-5 border-t border-[#7E1025]/15 pt-6">
                <div className="flex items-start gap-3.5">
                  <div className="glass-icon flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-[#7E1025]">
                    <Scissors className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-[11px] uppercase tracking-[0.2em] text-[#7A686E]">Service</p>
                    <p className="mt-0.5 font-semibold text-[#1A1013]">
                      {selectedService ? selectedService.name : 'Select a service'}
                    </p>
                    {selectedService && (
                      <p className="mt-0.5 text-xs font-semibold text-[#7E1025]">
                        ₹{Number(selectedService.price).toFixed(0)} · {selectedService.duration_minutes} min
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="glass-icon flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-[#7E1025]">
                    <Clock className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-[11px] uppercase tracking-[0.2em] text-[#7A686E]">Date &amp; Time</p>
                    <p className="mt-0.5 font-semibold text-[#1A1013]">
                      {date || '—'} {selectedTime ? `at ${selectedTime}` : ''}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="glass-surface mt-8 rounded-2xl p-5">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#7E1025]">
                No Prepayment Required
              </p>
              <p className="mt-2 text-xs leading-relaxed text-[#5B4B50]">
                Double-booking protection is enforced in real time. Pay seamlessly at the salon lounge after your ritual concludes.
              </p>
            </div>
          </aside>
        </div>
      </div>

      {/* Booking Successfully Popup Modal */}
      {showSuccessPopup && confirmedBooking && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1A050B]/70 p-4 backdrop-blur-md"
          onClick={() => setShowSuccessPopup(false)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="booking-success-title"
        >
          <div
            className="glass-modal relative max-h-[90vh] w-full max-w-md overflow-y-auto rounded-3xl p-6 text-center sm:p-8"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setShowSuccessPopup(false)}
              className="btn-glass absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full"
              aria-label="Close booking confirmation popup"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="relative mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-emerald-500/35 bg-emerald-50 text-emerald-600">
              <span className="absolute inset-0 animate-ping rounded-full bg-emerald-400/25" />
              <CheckCircle2 className="relative h-9 w-9" />
            </div>

            <p className="mt-5 text-[11px] font-bold uppercase tracking-[0.3em] text-[#7E1025]">
              Booking Successful
            </p>
            <h3
              id="booking-success-title"
              className="font-heading mt-2 text-2xl font-bold uppercase text-[#1A1013]"
            >
              Booking Confirmed Successfully!
            </h3>
            <p className="mt-2 text-sm text-[#5B4B50]">{successMessage}</p>

            <div className="mt-6 rounded-2xl border border-[#7E1025]/15 bg-[#FAF7F8] p-4 text-left text-sm">
              <div className="flex justify-between gap-4 border-b border-[#7E1025]/10 pb-2.5">
                <span className="text-[#5B4B50]">Booking ID</span>
                <span className="font-mono font-bold text-[#7E1025]">
                  #{confirmedBooking.id} ({confirmedBooking.reference_code})
                </span>
              </div>
              <div className="flex justify-between gap-4 border-b border-[#7E1025]/10 py-2.5">
                <span className="text-[#5B4B50]">Customer Name</span>
                <span className="font-semibold text-[#1A1013]">
                  {confirmedBooking.customer_name}
                </span>
              </div>
              <div className="flex justify-between gap-4 border-b border-[#7E1025]/10 py-2.5">
                <span className="text-[#5B4B50]">Selected Service</span>
                <span className="font-semibold text-[#1A1013]">{confirmedBooking.service?.name}</span>
              </div>
              {confirmedBooking.barber?.name && (
                <div className="flex justify-between gap-4 border-b border-[#7E1025]/10 py-2.5">
                  <span className="text-[#5B4B50]">Selected Barber</span>
                  <span className="font-semibold text-[#1A1013]">{confirmedBooking.barber.name}</span>
                </div>
              )}
              <div className="flex justify-between gap-4 border-b border-[#7E1025]/10 py-2.5">
                <span className="text-[#5B4B50]">Appointment Date</span>
                <span className="font-semibold text-[#1A1013]">
                  {confirmedBooking.appointment_date}
                </span>
              </div>
              <div className="flex justify-between gap-4 border-b border-[#7E1025]/10 py-2.5">
                <span className="text-[#5B4B50]">Appointment Time</span>
                <span className="font-semibold text-[#7E1025]">
                  {formatTime12Hour(confirmedBooking.appointment_time)}
                </span>
              </div>
              <div className="flex justify-between gap-4 border-b border-[#7E1025]/10 py-2.5">
                <span className="text-[#5B4B50]">Total Amount</span>
                <span className="font-bold text-[#7E1025]">
                  ₹{Number(confirmedBooking.service?.price ?? 0).toLocaleString('en-IN')}
                </span>
              </div>
              <div className="flex justify-between gap-4 pt-2.5">
                <span className="text-[#5B4B50]">Booking Status</span>
                <span
                  className={`rounded-full px-3 py-0.5 text-xs font-bold uppercase tracking-wider ${
                    confirmedBooking.status === 'confirmed'
                      ? 'bg-emerald-50 text-emerald-700'
                      : 'bg-[#7E1025]/10 text-[#7E1025]'
                  }`}
                >
                  {confirmedBooking.status}
                </span>
              </div>
            </div>

            <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
              <Link
                to="/my-bookings"
                onClick={() => setShowSuccessPopup(false)}
                className="btn-gold inline-flex w-full items-center justify-center rounded-full py-3 text-xs font-bold uppercase tracking-[0.18em]"
              >
                My Bookings
              </Link>
              <button
                type="button"
                onClick={() => setShowSuccessPopup(false)}
                className="btn-glass w-full rounded-full py-3 text-xs font-semibold uppercase tracking-[0.16em]"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

