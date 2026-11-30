/**
 * Centralized Image Registry (`src/images.ts`)
 *
 * All four clinic photographs and doctor avatar placeholders are kept in this single file
 * so you can easily replace any path later.
 * If an image fails to load, the UI automatically falls back to a soft clinical gradient.
 */

export interface ClinicPhotoAsset {
  id: 'clinic-team' | 'slit-lamp' | 'eye-exam' | 'cataract-eye';
  fileName: string;
  src: string;
  caption: string;
  alt: string;
  objectPosition?: string;
  fallbackGradient: string;
}

export interface DoctorAvatarConfig {
  doctorId: 'mithun-das' | 'sushmita-chaudhary';
  initials: string;
  alt: string;
  /** Leave empty ("") to show the soft gradient avatar with initials, or set a real doctor photo URL */
  src: string;
  gradientClass: string;
}

export const CLINIC_PHOTOS: Record<ClinicPhotoAsset['id'], ClinicPhotoAsset> = {
  'slit-lamp': {
    id: 'slit-lamp',
    fileName: 'slit-lamp.jpg',
    src: '/assets/aistudio/b7fabe3e8cfbee3aee88aa95330b483c_4b04c0b2.jpg',
    caption: 'Modern eye examination equipment',
    alt: 'Slit-lamp biomicroscope and phoropter inside the examination room at SM Eye Hospital',
    objectPosition: 'center center',
    fallbackGradient: 'from-slate-200 via-sky-100 to-blue-100',
  },
  'eye-exam': {
    id: 'eye-exam',
    fileName: 'eye-exam.jpg',
    src: '/assets/aistudio/2e37002fca14b2ae82393506400b580f_d1ca6667.jpg',
    caption: 'Eye check-up',
    alt: 'Close-up of an eye illuminated during a slit-lamp examination check-up',
    objectPosition: '55% 45%',
    fallbackGradient: 'from-sky-100 via-blue-100 to-indigo-100',
  },
  'cataract-eye': {
    id: 'cataract-eye',
    fileName: 'cataract-eye.jpg',
    src: '/assets/aistudio/64b28cefdb2549388a0f4bdc016495f6_7c9367a2.jpg',
    caption: 'Cataract Care',
    alt: 'Close-up of an eye lens during a cataract care evaluation',
    objectPosition: 'center center',
    fallbackGradient: 'from-blue-100 via-sky-100 to-slate-200',
  },
  'clinic-team': {
    id: 'clinic-team',
    fileName: 'clinic-team.jpg',
    src: '/assets/aistudio/Screenshot_20261105_143429_Maps_7d1ccfd0.jpg',
    caption: 'Our clinic',
    alt: 'Clinic reception and refraction room entrance at SM Eye Hospital and Retina Centre',
    objectPosition: 'center 30%',
    fallbackGradient: 'from-sky-100 via-blue-50 to-indigo-100',
  },
};

/**
 * Ordered list of all 4 photos for the Photos bento gallery section
 */
export const BENTO_GALLERY_PHOTOS: ClinicPhotoAsset[] = [
  CLINIC_PHOTOS['clinic-team'],
  CLINIC_PHOTOS['slit-lamp'],
  CLINIC_PHOTOS['eye-exam'],
  CLINIC_PHOTOS['cataract-eye'],
];

export const DOCTOR_AVATARS: Record<'mithun-das' | 'sushmita-chaudhary', DoctorAvatarConfig> = {
  'mithun-das': {
    doctorId: 'mithun-das',
    initials: 'MD',
    alt: 'Avatar placeholder for Dr. Mithun Das, MBBS, MS Ophthalmology at SM Eye Hospital and Retina Centre',
    src: '',
    gradientClass: 'from-slate-900 via-blue-950 to-sky-900',
  },
  'sushmita-chaudhary': {
    doctorId: 'sushmita-chaudhary',
    initials: 'SC',
    alt: 'Avatar placeholder for Dr. Sushmita Chaudhary, Eye Specialist at SM Eye Hospital and Retina Centre',
    src: '',
    gradientClass: 'from-blue-950 via-indigo-950 to-slate-900',
  },
};
