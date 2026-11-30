export type DoctorId = 'mithun-das' | 'sushmita-chaudhary';

export interface DoctorProfile {
  id: DoctorId;
  name: string;
  shortName: string;
  qualification: string;
  specialities: string[];
  summary: string;
}

export interface ServiceItem {
  number: string;
  title: string;
  description: string;
}

export interface TimelineStep {
  step: string;
  title: string;
  description: string;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export interface DateOption {
  isoDate: string; // YYYY-MM-DD
  dayNameShort: string; // Mon, Tue...
  dayNumber: string; // 05
  monthShort: string; // Nov
  fullLabel: string; // Thu, 5 Nov 2026
  isSunday: boolean;
  isToday: boolean;
}

export interface TimeSlot {
  time: string; // e.g. "10:00 AM"
  period: 'Morning' | 'Afternoon';
  isBooked: boolean;
}

export const CLINIC_INFO = {
  fullName: 'SM Eye Hospital and Retina Centre',
  shortName: 'SM Eye Hospital',
  headerSubLabel: 'AND RETINA CENTRE · GAYA',
  address: 'Road No. 12, Magadh Colony, Gaya, Bihar 823001',
  phone: '+91-XXXXXXXXXX',
  phoneHref: 'tel:+91XXXXXXXXXX',
  timings: 'Monday to Saturday, 10 AM to 5 PM',
  marqueeItems: [
    'RETINA',
    'CATARACT',
    'GLAUCOMA',
    'CORNEA',
    'LASIK',
    'LOW VISION AIDS',
  ],
} as const;

export const DOCTORS: DoctorProfile[] = [
  {
    id: 'mithun-das',
    name: 'Dr. Mithun Das',
    shortName: 'Dr. Mithun Das',
    qualification: 'MBBS, MS Ophthalmology',
    specialities: ['Retina', 'Cornea', 'Cataract', 'Glaucoma'],
    summary:
      'Focused on medical and surgical retina care, micro-incision cataract procedures, corneal disorders, and long-term glaucoma management.',
  },
  {
    id: 'sushmita-chaudhary',
    name: 'Dr. Sushmita Chaudhary',
    shortName: 'Dr. Sushmita Chaudhary',
    qualification: 'XYZ',
    specialities: ['Eye Specialist'],
    summary:
      'Dedicated to comprehensive ophthalmic evaluations, routine vision care, anterior segment diagnostics, and preventive eye check-ups.',
  },
];

export const SERVICES: ServiceItem[] = [
  {
    number: '01',
    title: 'Comprehensive Eye Examination',
    description:
      'Complete visual acuity assessment, computerized refraction, slit-lamp biomicroscopy, and dilated fundus evaluation.',
  },
  {
    number: '02',
    title: 'Retina Care',
    description:
      'Diagnosis and management of diabetic retinopathy, macular degeneration, retinal detachment, and vascular retinal conditions.',
  },
  {
    number: '03',
    title: 'Cataract Care',
    description:
      'Detailed biometry, intraocular lens counseling, and modern small-incision cataract evaluation and post-operative follow-up.',
  },
  {
    number: '04',
    title: 'Glaucoma Care',
    description:
      'Intraocular pressure monitoring, optic nerve head evaluation, and structured medical management to preserve visual fields.',
  },
  {
    number: '05',
    title: 'Cornea and LASIK Care',
    description:
      'Management of corneal infections, dry eye syndrome, ocular surface disorders, and refractive surgery suitability workups.',
  },
  {
    number: '06',
    title: 'Low Vision Aids',
    description:
      'Specialized optical and non-optical magnification assessments to support reading and daily independence.',
  },
];

export const FIRST_VISIT_STEPS: TimelineStep[] = [
  {
    step: '01',
    title: 'Book online',
    description:
      'Choose your preferred eye specialist, date, and 30-minute time slot between 10:00 AM and 5:00 PM (Monday to Saturday).',
  },
  {
    step: '02',
    title: 'Eye check-up',
    description:
      'Arrive at Road No. 12, Magadh Colony for baseline vision testing, refraction, and painless diagnostic eye screening.',
  },
  {
    step: '03',
    title: "Doctor's advice and treatment plan",
    description:
      'Meet your specialist for a clear explanation of findings, spectacle prescription, medication guidance, or follow-up schedule.',
  },
];

export const VISIT_TYPES = [
  'Eye Check-up',
  'Retina Consultation',
  'Cataract or Glaucoma Consultation',
  'Spectacle or Vision Test',
  'Follow-up',
] as const;

export type VisitType = (typeof VISIT_TYPES)[number];

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'faq-book',
    question: 'How do I book an appointment at SM Eye Hospital and Retina Centre?',
    answer:
      'You can schedule an appointment directly on this page using the 4-step booking card—select Dr. Mithun Das or Dr. Sushmita Chaudhary, pick a convenient date and 30-minute slot, and confirm your details. You may also call the clinic desk directly during working hours.',
  },
  {
    id: 'faq-timings',
    question: 'What are the clinic timings and working days?',
    answer:
      'SM Eye Hospital and Retina Centre is open Monday to Saturday from 10:00 AM to 5:00 PM. The clinic remains closed on Sundays for routine outpatient consultations.',
  },
  {
    id: 'faq-bring',
    question: 'What should I bring for my first eye check-up?',
    answer:
      'Please bring your current spectacles or contact lens prescription, any previous eye examination records, a list of regular medications (especially for diabetes or blood pressure), and sunglasses in case dilating eye drops are needed for a retina check.',
  },
  {
    id: 'faq-family',
    question: 'Can a family member book an appointment for an elderly patient?',
    answer:
      'Yes. In Step 3 of the booking form, simply switch "Booking for" to "Family member", enter the patient’s full name and a reachable 10-digit mobile number, and mention any mobility or vision notes if helpful.',
  },
];

/**
 * Generates the next 14 calendar days starting from today.
 * Sundays are marked with `isSunday: true` so they are shown as disabled.
 */
export function getNext14Days(): DateOption[] {
  const days: DateOption[] = [];
  const base = new Date();
  base.setHours(0, 0, 0, 0);

  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const monthNames = [
    'Jan',
    'Feb',
    'Mar',
    'Apr',
    'May',
    'Jun',
    'Jul',
    'Aug',
    'Sep',
    'Oct',
    'Nov',
    'Dec',
  ];

  for (let i = 0; i < 14; i++) {
    const d = new Date(base);
    d.setDate(base.getDate() + i);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const dateNum = String(d.getDate()).padStart(2, '0');
    const isoDate = `${year}-${month}-${dateNum}`;
    const dayOfWeek = d.getDay();

    days.push({
      isoDate,
      dayNameShort: dayNames[dayOfWeek],
      dayNumber: dateNum,
      monthShort: monthNames[d.getMonth()],
      fullLabel: `${dayNames[dayOfWeek]}, ${d.getDate()} ${monthNames[d.getMonth()]} ${year}`,
      isSunday: dayOfWeek === 0,
      isToday: i === 0,
    });
  }

  return days;
}

const RAW_SLOTS: Array<{ time: string; period: 'Morning' | 'Afternoon' }> = [
  { time: '10:00 AM', period: 'Morning' },
  { time: '10:30 AM', period: 'Morning' },
  { time: '11:00 AM', period: 'Morning' },
  { time: '11:30 AM', period: 'Morning' },
  { time: '12:00 PM', period: 'Afternoon' },
  { time: '12:30 PM', period: 'Afternoon' },
  { time: '01:00 PM', period: 'Afternoon' },
  { time: '01:30 PM', period: 'Afternoon' },
  { time: '02:00 PM', period: 'Afternoon' },
  { time: '02:30 PM', period: 'Afternoon' },
  { time: '03:00 PM', period: 'Afternoon' },
  { time: '03:30 PM', period: 'Afternoon' },
  { time: '04:00 PM', period: 'Afternoon' },
  { time: '04:30 PM', period: 'Afternoon' },
  { time: '05:00 PM', period: 'Afternoon' },
];

/**
 * Deterministically computes 30-minute slots from 10:00 AM to 5:00 PM
 * with realistic "Booked" slots varying by date and doctor.
 */
export function getTimeSlotsForDoctorAndDate(
  doctorId: DoctorId,
  isoDate: string
): TimeSlot[] {
  const seedStr = `${doctorId}:${isoDate}`;
  let hash = 2166136261;
  for (let i = 0; i < seedStr.length; i++) {
    hash ^= seedStr.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }

  return RAW_SLOTS.map((slot, index) => {
    const slotHash = Math.abs((hash >> (index % 12)) ^ (index * 31 + seedStr.charCodeAt(index % seedStr.length)));
    // Mark roughly 3 to 4 slots per day as booked, never all of them
    const isBooked = slotHash % 4 === 0 && index !== 1 && index !== 8;
    return {
      time: slot.time,
      period: slot.period,
      isBooked,
    };
  });
}

/**
 * Generates an RFC-5545 .ics calendar file string for downloading
 */
export function buildIcsFileContent(params: {
  bookingId: string;
  doctorName: string;
  isoDate: string;
  timeSlot: string;
  visitType: string;
  patientName: string;
}): string {
  const { bookingId, doctorName, isoDate, timeSlot, visitType, patientName } = params;
  const [year, month, day] = isoDate.split('-').map(Number);

  const [timePart, meridiem] = timeSlot.split(' ');
  const [rawHour, rawMinute] = timePart.split(':').map(Number);
  let hour24 = rawHour;
  if (meridiem === 'PM' && rawHour !== 12) hour24 += 12;
  if (meridiem === 'AM' && rawHour === 12) hour24 = 0;

  const startDate = new Date(year, month - 1, day, hour24, rawMinute, 0);
  const endDate = new Date(startDate.getTime() + 30 * 60 * 1000);

  const formatIcsDateLocal = (d: Date) => {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const da = String(d.getDate()).padStart(2, '0');
    const h = String(d.getHours()).padStart(2, '0');
    const mi = String(d.getMinutes()).padStart(2, '0');
    return `${y}${m}${da}T${h}${mi}00`;
  };

  const dtStart = formatIcsDateLocal(startDate);
  const dtEnd = formatIcsDateLocal(endDate);
  const dtStamp = formatIcsDateLocal(new Date());

  const description = [
    `Booking ID: ${bookingId}`,
    `Patient: ${patientName}`,
    `Doctor: ${doctorName}`,
    `Visit Type: ${visitType}`,
    `Clinic: ${CLINIC_INFO.fullName}`,
    `Address: ${CLINIC_INFO.address}`,
    `Phone: ${CLINIC_INFO.phone}`,
  ].join('\\n');

  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//SM Eye Hospital and Retina Centre//Gaya//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${bookingId}@smeyehospital.demo`,
    `DTSTAMP:${dtStamp}`,
    `DTSTART:${dtStart}`,
    `DTEND:${dtEnd}`,
    `SUMMARY:Eye Appointment - ${doctorName} (${CLINIC_INFO.shortName})`,
    `LOCATION:${CLINIC_INFO.fullName}\\, ${CLINIC_INFO.address}`,
    `DESCRIPTION:${description}`,
    'STATUS:CONFIRMED',
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');
}
