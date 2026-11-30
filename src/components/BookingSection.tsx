import React, { useEffect, useMemo, useState } from 'react';
import {
  Calendar,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Download,
  MapPin,
  MessageCircle,
  Phone,
  Printer,
  RefreshCw,
  ShieldCheck,
  User,
} from 'lucide-react';
import {
  CLINIC_INFO,
  DOCTORS,
  DoctorId,
  VISIT_TYPES,
  VisitType,
  buildIcsFileContent,
  getNext14Days,
  getTimeSlotsForDoctorAndDate,
} from '../data/clinicData';
import { DOCTOR_AVATARS } from '../images';

interface BookingSectionProps {
  preselectedDoctorId: DoctorId | null;
  bookingTriggerCount: number;
}

type BookingStep = 1 | 2 | 3 | 4;
type BookingStatus = 'editing' | 'checking' | 'confirmed';

export const BookingSection: React.FC<BookingSectionProps> = ({
  preselectedDoctorId,
  bookingTriggerCount,
}) => {
  const dateOptions = useMemo(() => getNext14Days(), []);
  const firstAvailableDate = useMemo(
    () => dateOptions.find((d) => !d.isSunday)?.isoDate || dateOptions[0].isoDate,
    [dateOptions]
  );

  const [step, setStep] = useState<BookingStep>(1);
  const [status, setStatus] = useState<BookingStatus>('editing');
  const [selectedDoctorId, setSelectedDoctorId] = useState<DoctorId>(
    preselectedDoctorId || 'mithun-das'
  );
  const [selectedDate, setSelectedDate] = useState<string>(firstAvailableDate);
  const [selectedTimeSlot, setSelectedTimeSlot] = useState<string>('10:30 AM');
  const [visitType, setVisitType] = useState<VisitType>('Eye Check-up');

  // Step 3 Patient Form Fields
  const [fullName, setFullName] = useState<string>('');
  const [mobileNumber, setMobileNumber] = useState<string>('');
  const [bookingFor, setBookingFor] = useState<'myself' | 'family'>('myself');
  const [note, setNote] = useState<string>('');
  const [errors, setErrors] = useState<{ fullName?: string; mobileNumber?: string; slot?: string }>({});
  const [bookingId, setBookingId] = useState<string>('');

  // Sync when user clicks "Book with Dr. X" on a Doctor Card
  useEffect(() => {
    if (preselectedDoctorId) {
      setSelectedDoctorId(preselectedDoctorId);
      setStatus('editing');
      // Pre-populate specialist-relevant visit type if helpful
      if (preselectedDoctorId === 'mithun-das' && visitType === 'Eye Check-up') {
        setVisitType('Retina Consultation');
      }
    }
  }, [preselectedDoctorId, bookingTriggerCount]);

  // Compute slots for current doctor + date
  const timeSlots = useMemo(
    () => getTimeSlotsForDoctorAndDate(selectedDoctorId, selectedDate),
    [selectedDoctorId, selectedDate]
  );

  const morningSlots = useMemo(
    () => timeSlots.filter((s) => s.period === 'Morning'),
    [timeSlots]
  );
  const afternoonSlots = useMemo(
    () => timeSlots.filter((s) => s.period === 'Afternoon'),
    [timeSlots]
  );

  // Ensure selected time slot is not booked when switching date or doctor
  useEffect(() => {
    const currentSlotObj = timeSlots.find((s) => s.time === selectedTimeSlot);
    if (!currentSlotObj || currentSlotObj.isBooked) {
      const firstOpen = timeSlots.find((s) => !s.isBooked);
      if (firstOpen) {
        setSelectedTimeSlot(firstOpen.time);
      }
    }
  }, [timeSlots, selectedTimeSlot]);

  const selectedDoctor = useMemo(
    () => DOCTORS.find((d) => d.id === selectedDoctorId) || DOCTORS[0],
    [selectedDoctorId]
  );

  const selectedDateObj = useMemo(
    () => dateOptions.find((d) => d.isoDate === selectedDate) || dateOptions[0],
    [dateOptions, selectedDate]
  );

  const validateStep3 = (): boolean => {
    const nextErrors: { fullName?: string; mobileNumber?: string } = {};
    const trimmedName = fullName.trim();

    if (!trimmedName || trimmedName.length < 2) {
      nextErrors.fullName = 'Please enter the patient’s full name (at least 2 characters).';
    }

    const cleanedPhone = mobileNumber.replace(/\D/g, '');
    if (!/^[6-9]\d{9}$/.test(cleanedPhone)) {
      nextErrors.mobileNumber =
        'Enter a valid 10-digit Indian mobile number starting with 6, 7, 8, or 9.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleNextStep = () => {
    if (step === 1) {
      setStep(2);
      return;
    }
    if (step === 2) {
      if (!selectedDate || !selectedTimeSlot) {
        setErrors({ slot: 'Please select an available date and time slot.' });
        return;
      }
      setErrors({});
      setStep(3);
      return;
    }
    if (step === 3) {
      if (validateStep3()) {
        setStep(4);
      }
      return;
    }
  };

  const handlePrevStep = () => {
    if (step > 1) {
      setStep((prev) => (prev - 1) as BookingStep);
    }
  };

  const handleConfirmAppointment = () => {
    setStatus('checking');
    const randomDigits = Math.floor(1000 + Math.random() * 9000);
    const dateCompact = selectedDate.replace(/-/g, '').slice(4);
    const generatedId = `SMEH-${dateCompact}-${randomDigits}`;
    setBookingId(generatedId);

    window.setTimeout(() => {
      setStatus('confirmed');
    }, 1500);
  };

  const handleDownloadIcs = () => {
    const icsContent = buildIcsFileContent({
      bookingId,
      doctorName: selectedDoctor.name,
      isoDate: selectedDate,
      timeSlot: selectedTimeSlot,
      visitType,
      patientName: fullName.trim(),
    });
    const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `${bookingId}-SM-Eye-Hospital.ics`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handlePrintTicket = () => {
    window.print();
  };

  const whatsappShareUrl = useMemo(() => {
    const message = [
      `*Appointment Confirmation - ${CLINIC_INFO.fullName}*`,
      `Booking ID: ${bookingId}`,
      `Patient: ${fullName.trim()} (${bookingFor === 'myself' ? 'Self' : 'Family member'})`,
      `Doctor: ${selectedDoctor.name}`,
      `Date: ${selectedDateObj.fullLabel}`,
      `Time: ${selectedTimeSlot}`,
      `Visit Type: ${visitType}`,
      `Address: ${CLINIC_INFO.address}`,
      `Phone: ${CLINIC_INFO.phone}`,
    ].join('\n');
    return `https://wa.me/?text=${encodeURIComponent(message)}`;
  }, [
    bookingId,
    fullName,
    bookingFor,
    selectedDoctor.name,
    selectedDateObj.fullLabel,
    selectedTimeSlot,
    visitType,
  ]);

  const handleBookAnother = () => {
    setStatus('editing');
    setStep(1);
    setFullName('');
    setMobileNumber('');
    setNote('');
    setBookingFor('myself');
    setErrors({});
  };

  const stepsMeta = [
    { num: 1, label: 'Doctor' },
    { num: 2, label: 'Date and Time' },
    { num: 3, label: 'Details' },
    { num: 4, label: 'Confirm' },
  ] as const;

  return (
    <div className="w-full max-w-full min-w-0">
      {/* Frosted Glass Multi-Step Card */}
      <div className="relative overflow-hidden rounded-2xl bg-white/85 backdrop-blur-md border border-sky-200/80 shadow-xl shadow-sky-950/5">
        {/* Top Progress Header (visible during editing) */}
        {status === 'editing' && (
          <div className="border-b border-slate-200/80 bg-gradient-to-r from-slate-50/90 via-sky-50/60 to-slate-50/90 p-5 md:px-8 md:py-6">
            <div className="grid grid-cols-4 gap-2">
              {stepsMeta.map((item) => {
                const isActive = step === item.num;
                const isCompleted = step > item.num;
                return (
                  <button
                    key={item.num}
                    type="button"
                    onClick={() => {
                      if (item.num < step) {
                        setStep(item.num as BookingStep);
                      }
                    }}
                    disabled={item.num > step}
                    className={`group flex flex-col items-start text-left min-w-0 transition-opacity ${
                      item.num <= step ? 'cursor-pointer' : 'cursor-default opacity-60'
                    }`}
                  >
                    <div className="flex items-center gap-2 w-full mb-2">
                      <span
                        className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold tabular-nums transition-colors ${
                          isCompleted
                            ? 'bg-sky-600 text-white'
                            : isActive
                            ? 'bg-slate-900 text-white ring-4 ring-sky-500/20'
                            : 'bg-slate-200/80 text-slate-600'
                        }`}
                      >
                        {isCompleted ? <Check className="w-3.5 h-3.5" /> : item.num}
                      </span>
                      <div
                        className={`h-1 flex-1 rounded-full transition-colors ${
                          isCompleted
                            ? 'bg-sky-600'
                            : isActive
                            ? 'bg-sky-400'
                            : 'bg-slate-200'
                        }`}
                      />
                    </div>
                    <span
                      className={`text-xs font-medium truncate max-w-full ${
                        isActive ? 'text-slate-900 font-semibold' : 'text-slate-500'
                      }`}
                    >
                      {item.num}. {item.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* 1.5 Second "Checking Availability" Optical Scan Animation State */}
        {status === 'checking' && (
          <div className="relative py-20 px-5 md:px-10 flex flex-col items-center justify-center text-center min-h-[380px] overflow-hidden bg-slate-950 text-white">
            {/* Sweeping optical scan line over the card */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-sky-400/0 via-sky-400/25 to-sky-300/60 border-b border-sky-300 animate-card-scan"
            />
            <div className="relative z-10 flex h-16 w-16 items-center justify-center rounded-2xl bg-sky-500/15 border border-sky-400/40 mb-5">
              <Clock className="w-8 h-8 text-sky-300 animate-pulse" />
            </div>
            <p className="text-xs uppercase tracking-[0.22em] text-sky-300 font-semibold mb-2">
              / CHECKING AVAILABILITY
            </p>
            <h3 className="text-xl md:text-2xl font-semibold text-white mb-2">
              Verifying slot with {selectedDoctor.name}
            </h3>
            <p className="text-sm text-slate-300 max-w-md">
              Locking {selectedTimeSlot} on {selectedDateObj.fullLabel} for your{' '}
              {visitType.toLowerCase()}...
            </p>
          </div>
        )}

        {/* Confirmed Ticket-Style Card */}
        {status === 'confirmed' && (
          <div className="p-5 md:p-8 lg:p-10 bg-gradient-to-b from-sky-50/70 via-white to-white">
            {/* Animated Checkmark Header */}
            <div className="flex flex-col items-center text-center mb-6">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 mb-3">
                <svg
                  viewBox="0 0 36 36"
                  fill="none"
                  className="w-8 h-8"
                  aria-hidden="true"
                >
                  <path
                    d="M8 18.5L14.5 25L28 11.5"
                    stroke="currentColor"
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="animate-check-draw"
                  />
                </svg>
              </div>
              <span className="text-xs uppercase tracking-[0.2em] text-emerald-700 font-semibold mb-1">
                / APPOINTMENT CONFIRMED
              </span>
              <h3 className="text-2xl md:text-3xl font-bold text-slate-900">
                Your Visit Pass is Ready
              </h3>
              <p className="text-sm text-slate-600 mt-1">
                Please show this confirmation card at the reception desk upon arrival.
              </p>
            </div>

            {/* Ticket Card Container */}
            <div className="relative mx-auto max-w-2xl rounded-2xl border border-slate-200 bg-white shadow-lg overflow-hidden">
              {/* Ticket Top Band */}
              <div className="bg-slate-950 text-white px-5 py-4 md:px-7 md:py-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-[11px] uppercase tracking-[0.2em] text-sky-300 font-medium">
                    {CLINIC_INFO.fullName}
                  </p>
                  <p className="text-base md:text-lg font-semibold text-white truncate">
                    Outpatient Consultation Pass
                  </p>
                </div>
                <div className="sm:text-right shrink-0">
                  <span className="text-[11px] uppercase tracking-wider text-slate-400 block">
                    BOOKING ID
                  </span>
                  <span className="text-sm md:text-base font-mono font-bold text-sky-300 tabular-nums">
                    {bookingId}
                  </span>
                </div>
              </div>

              {/* Ticket Perforation Divider */}
              <div className="relative flex items-center justify-between px-3 bg-slate-50 border-b border-dashed border-slate-200 py-1.5">
                <span className="text-[11px] font-medium text-slate-500 uppercase tracking-wider px-2">
                  GAYA · MAGADH COLONY
                </span>
                <span className="text-[11px] font-medium text-sky-700 uppercase tracking-wider px-2">
                  {visitType}
                </span>
              </div>

              {/* Ticket Details Grid */}
              <div className="p-5 md:p-7 grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
                <div>
                  <p className="text-xs uppercase tracking-wider text-slate-400 font-medium mb-1">
                    Doctor
                  </p>
                  <p className="text-base font-semibold text-slate-900">
                    {selectedDoctor.name}
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {selectedDoctor.qualification}
                  </p>
                </div>

                <div>
                  <p className="text-xs uppercase tracking-wider text-slate-400 font-medium mb-1">
                    Date &amp; Time
                  </p>
                  <p className="text-base font-semibold text-slate-900 tabular-nums">
                    {selectedDateObj.fullLabel}
                  </p>
                  <p className="text-xs text-sky-700 font-medium tabular-nums mt-0.5">
                    {selectedTimeSlot} (Arrive 10 mins early)
                  </p>
                </div>

                <div>
                  <p className="text-xs uppercase tracking-wider text-slate-400 font-medium mb-1">
                    Patient Details
                  </p>
                  <p className="text-base font-semibold text-slate-900">
                    {fullName.trim()}
                  </p>
                  <p className="text-xs text-slate-500 tabular-nums mt-0.5">
                    +91-{mobileNumber} ·{' '}
                    {bookingFor === 'myself' ? 'Booking for Self' : 'Family Member'}
                  </p>
                </div>

                <div>
                  <p className="text-xs uppercase tracking-wider text-slate-400 font-medium mb-1">
                    Visit Type
                  </p>
                  <p className="text-base font-semibold text-slate-900">{visitType}</p>
                  {note.trim() && (
                    <p className="text-xs text-slate-500 mt-0.5 line-clamp-2">
                      Note: {note.trim()}
                    </p>
                  )}
                </div>

                <div className="md:col-span-2 pt-3 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-slate-600">
                  <div className="flex items-start gap-2">
                    <MapPin className="w-4 h-4 text-sky-600 shrink-0 mt-0.5" />
                    <span>{CLINIC_INFO.address}</span>
                  </div>
                  <div className="flex items-center gap-2 shrink-0 tabular-nums">
                    <Phone className="w-4 h-4 text-sky-600 shrink-0" />
                    <span>{CLINIC_INFO.phone}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* 4 Ticket Action Buttons */}
            <div className="no-print mt-6 mx-auto max-w-2xl grid grid-cols-1 md:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={handlePrintTicket}
                className="flex items-center justify-center gap-2 h-[50px] px-4 rounded-xl bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                <span>Print / Save</span>
              </button>

              <button
                type="button"
                onClick={handleDownloadIcs}
                className="flex items-center justify-center gap-2 h-[50px] px-4 rounded-xl bg-sky-50 border border-sky-200 text-sky-900 text-sm font-semibold hover:bg-sky-100 transition-colors cursor-pointer"
              >
                <Download className="w-4 h-4 text-sky-700" />
                <span>Add to Calendar (.ics)</span>
              </button>

              <a
                href={whatsappShareUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 h-[50px] px-4 rounded-xl bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700 transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Share on WhatsApp</span>
              </a>

              <button
                type="button"
                onClick={handleBookAnother}
                className="flex items-center justify-center gap-2 h-[50px] px-4 rounded-xl bg-white border border-slate-200 text-slate-700 text-sm font-semibold hover:bg-slate-50 transition-colors cursor-pointer"
              >
                <RefreshCw className="w-4 h-4" />
                <span>Book Another</span>
              </button>
            </div>

            <p className="text-center text-xs text-slate-500 mt-5">
              Demo only, bookings are not saved yet.
            </p>
          </div>
        )}

        {/* Active Wizard Step Body */}
        {status === 'editing' && (
          <div className="p-5 md:p-8">
            {/* STEP 1: Select Doctor */}
            {step === 1 && (
              <div className="transition-all duration-300">
                <div className="mb-5">
                  <span className="text-xs uppercase tracking-[0.2em] text-sky-700 font-semibold block mb-1">
                    STEP 1 OF 4
                  </span>
                  <h3 className="text-xl md:text-2xl font-bold text-slate-900">
                    Choose Your Eye Specialist
                  </h3>
                  <p className="text-sm text-slate-600 mt-1">
                    Select a doctor for your consultation at SM Eye Hospital and Retina Centre.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {DOCTORS.map((doc) => {
                    const isSelected = selectedDoctorId === doc.id;
                    const avatar = DOCTOR_AVATARS[doc.id];
                    return (
                      <button
                        key={doc.id}
                        type="button"
                        onClick={() => setSelectedDoctorId(doc.id)}
                        className={`w-full text-left rounded-2xl p-5 border transition-all cursor-pointer flex flex-col justify-between ${
                          isSelected
                            ? 'bg-sky-50/90 border-sky-600 ring-2 ring-sky-500/20 shadow-md'
                            : 'bg-white/90 border-slate-200 hover:border-sky-300'
                        }`}
                      >
                        <div>
                          <div className="flex items-start justify-between gap-3 mb-4">
                            <div className="flex items-center gap-3.5 min-w-0">
                              <div
                                className={`h-14 w-14 rounded-2xl bg-gradient-to-br ${avatar.gradientClass} text-white flex items-center justify-center font-bold text-lg shrink-0 shadow-sm overflow-hidden`}
                              >
                                {avatar.src ? (
                                  <img
                                    src={avatar.src}
                                    alt={avatar.alt}
                                    loading="lazy"
                                    referrerPolicy="no-referrer"
                                    className="w-full h-full object-cover"
                                  />
                                ) : (
                                  <span>{avatar.initials}</span>
                                )}
                              </div>
                              <div className="min-w-0">
                                <h4 className="text-base md:text-lg font-bold text-slate-900 truncate">
                                  {doc.name}
                                </h4>
                                <p className="text-xs font-medium text-sky-800 mt-0.5">
                                  {doc.qualification}
                                </p>
                              </div>
                            </div>

                            <div
                              className={`h-6 w-6 rounded-full flex items-center justify-center shrink-0 border transition-colors ${
                                isSelected
                                  ? 'bg-sky-600 border-sky-600 text-white'
                                  : 'border-slate-300 bg-white'
                              }`}
                            >
                              {isSelected && <Check className="w-3.5 h-3.5" />}
                            </div>
                          </div>

                          <p className="text-xs md:text-sm text-slate-600 leading-relaxed mb-4">
                            {doc.summary}
                          </p>
                        </div>

                        <div className="flex flex-wrap gap-1.5 pt-2 border-t border-slate-200/70">
                          {doc.specialities.map((spec) => (
                            <span
                              key={spec}
                              className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 text-xs font-medium"
                            >
                              {spec}
                            </span>
                          ))}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* STEP 2: Date, Time Slot, and Visit Type */}
            {step === 2 && (
              <div className="transition-all duration-300 space-y-6">
                <div>
                  <span className="text-xs uppercase tracking-[0.2em] text-sky-700 font-semibold block mb-1">
                    STEP 2 OF 4
                  </span>
                  <h3 className="text-xl md:text-2xl font-bold text-slate-900">
                    Select Date, Time &amp; Visit Type
                  </h3>
                  <p className="text-sm text-slate-600 mt-1">
                    Showing schedule for <span className="font-semibold text-slate-900">{selectedDoctor.name}</span> (Monday to Saturday, 10 AM to 5 PM).
                  </p>
                </div>

                {/* Horizontal Scrollable Date Strip for Next 14 Days */}
                <div>
                  <div className="flex items-center justify-between mb-2.5">
                    <label className="text-xs font-semibold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-sky-600" />
                      <span>Select Date (Next 14 Days)</span>
                    </label>
                    <span className="text-xs text-slate-500">Sundays closed</span>
                  </div>

                  <div className="flex gap-2.5 overflow-x-auto no-scrollbar pb-2 -mx-1 px-1">
                    {dateOptions.map((day) => {
                      const isSelected = day.isoDate === selectedDate;
                      return (
                        <button
                          key={day.isoDate}
                          type="button"
                          disabled={day.isSunday}
                          onClick={() => setSelectedDate(day.isoDate)}
                          className={`shrink-0 w-[74px] py-3 px-2 rounded-2xl border text-center transition-all flex flex-col items-center justify-center ${
                            day.isSunday
                              ? 'bg-slate-100/80 border-slate-200/70 text-slate-400 opacity-60 cursor-not-allowed'
                              : isSelected
                              ? 'bg-slate-900 border-slate-900 text-white shadow-md cursor-pointer'
                              : 'bg-white border-slate-200 text-slate-700 hover:border-sky-400 cursor-pointer'
                          }`}
                        >
                          <span
                            className={`text-[11px] font-medium uppercase ${
                              isSelected ? 'text-sky-300' : 'text-slate-500'
                            }`}
                          >
                            {day.dayNameShort}
                          </span>
                          <span className="text-lg font-bold tabular-nums my-0.5">
                            {day.dayNumber}
                          </span>
                          <span
                            className={`text-[11px] ${
                              day.isSunday
                                ? 'text-rose-500 font-medium'
                                : isSelected
                                ? 'text-slate-300'
                                : 'text-slate-500'
                            }`}
                          >
                            {day.isSunday ? 'Closed' : day.monthShort}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Time Slots grouped Morning & Afternoon */}
                <div className="space-y-4">
                  <div>
                    <div className="flex items-center justify-between mb-2.5">
                      <span className="text-xs font-semibold uppercase tracking-wider text-slate-700">
                        Morning Slots (10:00 AM – 11:30 AM)
                      </span>
                      <span className="text-xs text-slate-500">30-min intervals</span>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                      {morningSlots.map((slot) => {
                        const isSelected = selectedTimeSlot === slot.time && !slot.isBooked;
                        return (
                          <button
                            key={slot.time}
                            type="button"
                            disabled={slot.isBooked}
                            onClick={() => setSelectedTimeSlot(slot.time)}
                            className={`h-11 px-3 rounded-xl border text-xs font-semibold tabular-nums flex items-center justify-between transition-all ${
                              slot.isBooked
                                ? 'bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed line-through'
                                : isSelected
                                ? 'bg-sky-600 border-sky-600 text-white shadow-sm cursor-pointer'
                                : 'bg-white border-slate-200 text-slate-800 hover:border-sky-400 cursor-pointer'
                            }`}
                          >
                            <span>{slot.time}</span>
                            {slot.isBooked ? (
                              <span className="no-underline text-[10px] font-medium px-1.5 py-0.5 rounded bg-slate-200/80 text-slate-500">
                                Booked
                              </span>
                            ) : isSelected ? (
                              <Check className="w-3.5 h-3.5 shrink-0" />
                            ) : null}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-2.5">
                      <span className="text-xs font-semibold uppercase tracking-wider text-slate-700">
                        Afternoon Slots (12:00 PM – 05:00 PM)
                      </span>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                      {afternoonSlots.map((slot) => {
                        const isSelected = selectedTimeSlot === slot.time && !slot.isBooked;
                        return (
                          <button
                            key={slot.time}
                            type="button"
                            disabled={slot.isBooked}
                            onClick={() => setSelectedTimeSlot(slot.time)}
                            className={`h-11 px-3 rounded-xl border text-xs font-semibold tabular-nums flex items-center justify-between transition-all ${
                              slot.isBooked
                                ? 'bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed line-through'
                                : isSelected
                                ? 'bg-sky-600 border-sky-600 text-white shadow-sm cursor-pointer'
                                : 'bg-white border-slate-200 text-slate-800 hover:border-sky-400 cursor-pointer'
                            }`}
                          >
                            <span>{slot.time}</span>
                            {slot.isBooked ? (
                              <span className="no-underline text-[10px] font-medium px-1.5 py-0.5 rounded bg-slate-200/80 text-slate-500">
                                Booked
                              </span>
                            ) : isSelected ? (
                              <Check className="w-3.5 h-3.5 shrink-0" />
                            ) : null}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Visit Type Chips */}
                <div>
                  <label className="text-xs font-semibold uppercase tracking-wider text-slate-700 block mb-2.5">
                    Purpose / Visit Type
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {VISIT_TYPES.map((type) => {
                      const active = visitType === type;
                      return (
                        <button
                          key={type}
                          type="button"
                          onClick={() => setVisitType(type)}
                          className={`min-h-[42px] px-3.5 py-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                            active
                              ? 'bg-slate-900 border-slate-900 text-white shadow-sm'
                              : 'bg-white border-slate-200 text-slate-700 hover:border-sky-400'
                          }`}
                        >
                          {type}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {errors.slot && (
                  <p className="text-xs font-medium text-rose-600">{errors.slot}</p>
                )}
              </div>
            )}

            {/* STEP 3: Patient Details */}
            {step === 3 && (
              <div className="transition-all duration-300 space-y-5">
                <div>
                  <span className="text-xs uppercase tracking-[0.2em] text-sky-700 font-semibold block mb-1">
                    STEP 3 OF 4
                  </span>
                  <h3 className="text-xl md:text-2xl font-bold text-slate-900">
                    Patient Information
                  </h3>
                  <p className="text-sm text-slate-600 mt-1">
                    Enter patient details for the appointment pass.
                  </p>
                </div>

                {/* Booking for: Myself / Family member toggle */}
                <div>
                  <label className="text-xs font-semibold uppercase tracking-wider text-slate-700 block mb-2">
                    Booking For
                  </label>
                  <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 rounded-xl max-w-md">
                    <button
                      type="button"
                      onClick={() => setBookingFor('myself')}
                      className={`h-10 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                        bookingFor === 'myself'
                          ? 'bg-white text-slate-900 shadow-sm'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      Myself
                    </button>
                    <button
                      type="button"
                      onClick={() => setBookingFor('family')}
                      className={`h-10 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                        bookingFor === 'family'
                          ? 'bg-white text-slate-900 shadow-sm'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      Family member
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Full Name */}
                  <div>
                    <label
                      htmlFor="patient-full-name"
                      className="text-xs font-semibold uppercase tracking-wider text-slate-700 block mb-2"
                    >
                      {bookingFor === 'myself' ? 'Your Full Name *' : "Patient's Full Name *"}
                    </label>
                    <div className="relative">
                      <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        id="patient-full-name"
                        type="text"
                        value={fullName}
                        onChange={(e) => {
                          setFullName(e.target.value);
                          if (errors.fullName) setErrors({ ...errors, fullName: undefined });
                        }}
                        placeholder="e.g. Rajesh Kumar"
                        className={`w-full h-12 pl-10 pr-4 rounded-xl border bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 ${
                          errors.fullName
                            ? 'border-rose-400 focus:ring-rose-500/20'
                            : 'border-slate-200 focus:border-sky-600 focus:ring-sky-500/20'
                        }`}
                      />
                    </div>
                    {errors.fullName && (
                      <p className="text-xs font-medium text-rose-600 mt-1.5">
                        {errors.fullName}
                      </p>
                    )}
                  </div>

                  {/* 10-digit Indian Mobile Number with +91 prefix */}
                  <div>
                    <label
                      htmlFor="patient-mobile"
                      className="text-xs font-semibold uppercase tracking-wider text-slate-700 block mb-2"
                    >
                      10-Digit Mobile Number *
                    </label>
                    <div
                      className={`flex items-center h-12 rounded-xl border bg-white overflow-hidden focus-within:ring-2 ${
                        errors.mobileNumber
                          ? 'border-rose-400 focus-within:ring-rose-500/20'
                          : 'border-slate-200 focus-within:border-sky-600 focus-within:ring-sky-500/20'
                      }`}
                    >
                      <span className="h-full px-3.5 bg-slate-100 border-r border-slate-200 flex items-center text-sm font-semibold text-slate-700 tabular-nums select-none">
                        +91
                      </span>
                      <input
                        id="patient-mobile"
                        type="tel"
                        inputMode="numeric"
                        maxLength={10}
                        value={mobileNumber}
                        onChange={(e) => {
                          const digitsOnly = e.target.value.replace(/\D/g, '').slice(0, 10);
                          setMobileNumber(digitsOnly);
                          if (errors.mobileNumber) {
                            setErrors({ ...errors, mobileNumber: undefined });
                          }
                        }}
                        placeholder="9876543210"
                        className="w-full h-full px-3.5 text-sm text-slate-900 tabular-nums focus:outline-none"
                      />
                    </div>
                    {errors.mobileNumber && (
                      <p className="text-xs font-medium text-rose-600 mt-1.5">
                        {errors.mobileNumber}
                      </p>
                    )}
                  </div>
                </div>

                {/* Optional Note */}
                <div>
                  <label
                    htmlFor="patient-note"
                    className="text-xs font-semibold uppercase tracking-wider text-slate-700 block mb-2"
                  >
                    Optional Note (Symptoms, Diabetes, or Previous Eye History)
                  </label>
                  <textarea
                    id="patient-note"
                    rows={3}
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="e.g. Blurred near vision for 2 months, bringing previous glasses..."
                    className="w-full p-3.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 focus:outline-none focus:border-sky-600 focus:ring-2 focus:ring-sky-500/20"
                  />
                </div>
              </div>
            )}

            {/* STEP 4: Review and Confirm */}
            {step === 4 && (
              <div className="transition-all duration-300 space-y-5">
                <div>
                  <span className="text-xs uppercase tracking-[0.2em] text-sky-700 font-semibold block mb-1">
                    STEP 4 OF 4
                  </span>
                  <h3 className="text-xl md:text-2xl font-bold text-slate-900">
                    Review &amp; Confirm Appointment
                  </h3>
                  <p className="text-sm text-slate-600 mt-1">
                    Please verify the appointment summary below before confirming.
                  </p>
                </div>

                <div className="rounded-2xl border border-sky-200/80 bg-sky-50/50 p-5 md:p-6 space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <span className="text-xs uppercase tracking-wider text-slate-500 block">
                        Specialist
                      </span>
                      <span className="text-base font-bold text-slate-900">
                        {selectedDoctor.name}
                      </span>
                      <span className="text-xs text-slate-600 block">
                        {selectedDoctor.qualification}
                      </span>
                    </div>

                    <div>
                      <span className="text-xs uppercase tracking-wider text-slate-500 block">
                        Date &amp; Time Slot
                      </span>
                      <span className="text-base font-bold text-slate-900 tabular-nums">
                        {selectedDateObj.fullLabel} · {selectedTimeSlot}
                      </span>
                      <span className="text-xs text-sky-700 font-medium block">
                        {visitType}
                      </span>
                    </div>

                    <div>
                      <span className="text-xs uppercase tracking-wider text-slate-500 block">
                        Patient Name
                      </span>
                      <span className="text-base font-bold text-slate-900">
                        {fullName.trim()}
                      </span>
                      <span className="text-xs text-slate-600 block">
                        Booking for: {bookingFor === 'myself' ? 'Myself' : 'Family member'}
                      </span>
                    </div>

                    <div>
                      <span className="text-xs uppercase tracking-wider text-slate-500 block">
                        Contact Mobile
                      </span>
                      <span className="text-base font-bold text-slate-900 tabular-nums">
                        +91-{mobileNumber}
                      </span>
                      {note.trim() && (
                        <span className="text-xs text-slate-600 block mt-0.5">
                          Note: {note.trim()}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="pt-3 border-t border-sky-200/70 flex items-start gap-2.5 text-xs text-slate-600">
                    <ShieldCheck className="w-4 h-4 text-sky-700 shrink-0 mt-0.5" />
                    <span>
                      Location: <strong className="text-slate-800">{CLINIC_INFO.fullName}</strong>,{' '}
                      {CLINIC_INFO.address}
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* Sticky / Responsive Step Controls & Mobile Mini-Summary Bar */}
            <div className="mt-7 pt-5 border-t border-slate-200/80 flex flex-col gap-3">
              {/* Mobile Sticky Mini Summary (doctor, date, time) */}
              <div className="flex items-center justify-between gap-2 rounded-xl bg-slate-900 text-white px-4 py-3 md:hidden">
                <div className="min-w-0">
                  <p className="text-[11px] font-medium text-sky-300 truncate">
                    {selectedDoctor.name}
                  </p>
                  <p className="text-xs font-semibold text-white tabular-nums truncate">
                    {selectedDateObj.dayNameShort}, {selectedDateObj.dayNumber}{' '}
                    {selectedDateObj.monthShort} · {selectedTimeSlot}
                  </p>
                </div>
                {step < 4 ? (
                  <button
                    type="button"
                    onClick={handleNextStep}
                    className="shrink-0 h-10 px-4 rounded-lg bg-sky-500 text-slate-950 font-semibold text-xs flex items-center gap-1 cursor-pointer"
                  >
                    <span>Next</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleConfirmAppointment}
                    className="shrink-0 h-10 px-4 rounded-lg bg-sky-400 text-slate-950 font-semibold text-xs flex items-center gap-1 cursor-pointer"
                  >
                    <span>Confirm</span>
                    <Check className="w-4 h-4" />
                  </button>
                )}
              </div>

              {/* Standard Back / Next or Confirm Action Row */}
              <div className="flex items-center justify-between gap-3">
                {step > 1 ? (
                  <button
                    type="button"
                    onClick={handlePrevStep}
                    className="h-12 px-5 rounded-xl border border-slate-200 bg-white text-slate-700 text-sm font-semibold hover:bg-slate-50 transition-colors flex items-center gap-1.5 cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    <span>Back</span>
                  </button>
                ) : (
                  <div className="hidden md:block text-xs text-slate-500">
                    Selected: <strong className="text-slate-800">{selectedDoctor.name}</strong> ·{' '}
                    <span className="tabular-nums">
                      {selectedDateObj.fullLabel} at {selectedTimeSlot}
                    </span>
                  </div>
                )}

                {step < 4 ? (
                  <button
                    type="button"
                    onClick={handleNextStep}
                    className="w-full md:w-auto h-12 px-7 rounded-xl bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800 transition-colors flex items-center justify-center gap-2 cursor-pointer ml-auto"
                  >
                    <span>
                      Continue to {stepsMeta.find((s) => s.num === step + 1)?.label ?? 'Next Step'}
                    </span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleConfirmAppointment}
                    className="w-full md:w-auto h-12 px-8 rounded-xl bg-sky-600 text-white text-sm font-semibold hover:bg-sky-700 transition-colors flex items-center justify-center gap-2 shadow-lg shadow-sky-600/20 cursor-pointer ml-auto"
                  >
                    <Check className="w-4 h-4" />
                    <span>Confirm Appointment</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
