/**
 * Pure BMI calculation, WHO classification, validation, and formatting helpers.
 * Shared across Dashboard, History, and Profile pages.
 */

export const BMI_SCALE_MIN = 14;
export const BMI_SCALE_MAX = 40;

export const BMI_CATEGORIES = [
  {
    key: 'underweight',
    label: 'Underweight',
    rangeLabel: 'Below 18.5',
    min: 0,
    max: 18.5,
    color: '#0284c7',
    description: 'Body weight is below the typical healthy range for your height.',
    guidance:
      'Consider a nutrient-dense, balanced meal plan with adequate protein and healthy calories, and consult a healthcare professional if unintentional weight loss occurs.',
  },
  {
    key: 'normal',
    label: 'Normal Weight',
    rangeLabel: '18.5 – 24.9',
    min: 18.5,
    max: 25,
    color: '#059669',
    description: 'Body weight falls within the WHO-recommended healthy range.',
    guidance:
      'Great work maintaining a healthy balance. Keep up regular physical activity, balanced nutrition, hydration, and consistent sleep habits.',
  },
  {
    key: 'overweight',
    label: 'Overweight',
    rangeLabel: '25.0 – 29.9',
    min: 25,
    max: 30,
    color: '#d97706',
    description: 'Body weight is moderately above the recommended healthy range.',
    guidance:
      'Small, sustainable habits like brisk daily walks, mindful portion sizes, and reducing sugary drinks can steadily improve overall wellness.',
  },
  {
    key: 'obese',
    label: 'Obese',
    rangeLabel: '30.0 & above',
    min: 30,
    max: Infinity,
    color: '#dc2626',
    description: 'Body weight is significantly above the recommended healthy range.',
    guidance:
      'Partnering with a physician or registered dietitian can help create a safe, personalized wellness plan tailored to your health profile.',
  },
];

/**
 * Calculate BMI from weight (kg) and height (cm), rounded to 1 decimal place.
 */
export function calculateBmi(weightKg, heightCm) {
  const weight = Number(weightKg);
  const height = Number(heightCm);

  if (!Number.isFinite(weight) || !Number.isFinite(height) || weight <= 0 || height <= 0) {
    return null;
  }

  const heightMeters = height / 100;
  const rawBmi = weight / (heightMeters * heightMeters);
  return Number(rawBmi.toFixed(1));
}

/**
 * Return the full WHO category metadata for a given BMI value.
 */
export function getBmiCategory(bmi) {
  const value = Number(bmi);
  if (!Number.isFinite(value) || value <= 0) {
    return BMI_CATEGORIES[1];
  }

  if (value < 18.5) return BMI_CATEGORIES[0];
  if (value < 25) return BMI_CATEGORIES[1];
  if (value < 30) return BMI_CATEGORIES[2];
  return BMI_CATEGORIES[3];
}

/**
 * Calculate percentage position (0–100) along the visual BMI scale bar.
 */
export function getBmiScalePosition(bmi) {
  const value = Number(bmi);
  if (!Number.isFinite(value)) return 0;
  const clamped = Math.min(Math.max(value, BMI_SCALE_MIN), BMI_SCALE_MAX);
  return ((clamped - BMI_SCALE_MIN) / (BMI_SCALE_MAX - BMI_SCALE_MIN)) * 100;
}

/**
 * Calculate the healthy weight range (kg) corresponding to BMI 18.5 – 24.9.
 */
export function getHealthyWeightRange(heightCm) {
  const height = Number(heightCm);
  if (!Number.isFinite(height) || height <= 0) return null;

  const h2 = (height / 100) * (height / 100);
  return {
    min: Number((18.5 * h2).toFixed(1)),
    max: Number((24.9 * h2).toFixed(1)),
  };
}

/**
 * Validate weight (kg) and height (cm) inputs for the BMI calculator form.
 */
export function validateBmiInputs(weightInput, heightInput) {
  const errors = {};
  const weight = Number(weightInput);
  const height = Number(heightInput);

  if (weightInput === '' || weightInput === null || weightInput === undefined) {
    errors.weight = 'Please enter your weight in kilograms.';
  } else if (!Number.isFinite(weight) || weight < 20 || weight > 300) {
    errors.weight = 'Weight must be a valid number between 20 and 300 kg.';
  }

  if (heightInput === '' || heightInput === null || heightInput === undefined) {
    errors.height = 'Please enter your height in centimetres.';
  } else if (!Number.isFinite(height) || height < 80 || height > 250) {
    errors.height = 'Height must be a valid number between 80 and 250 cm.';
  }

  return errors;
}

/**
 * Validate User Profile form fields.
 */
export function validateProfileInputs(profile) {
  const errors = {};
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!profile.fullName || profile.fullName.trim().length < 2) {
    errors.fullName = 'Full name must be at least 2 characters.';
  }

  if (!profile.email || !emailRegex.test(profile.email.trim())) {
    errors.email = 'Please enter a valid email address.';
  }

  const age = Number(profile.age);
  if (profile.age === '' || profile.age === null || profile.age === undefined) {
    errors.age = 'Please enter your age.';
  } else if (!Number.isInteger(age) || age < 10 || age > 120) {
    errors.age = 'Age must be a whole number between 10 and 120.';
  }

  const height = Number(profile.height);
  if (profile.height === '' || profile.height === null || profile.height === undefined) {
    errors.height = 'Please enter your height in centimetres.';
  } else if (!Number.isFinite(height) || height < 80 || height > 250) {
    errors.height = 'Height must be between 80 and 250 cm.';
  }

  return errors;
}

/**
 * Format an ISO date string (YYYY-MM-DD or timestamp) cleanly for display.
 */
export function formatDisplayDate(dateStr) {
  if (!dateStr) return '—';
  const parsed = new Date(dateStr.length === 10 ? `${dateStr}T00:00:00` : dateStr);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return parsed.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

/**
 * Format an ISO date string for compact chart labels.
 */
export function formatShortDate(dateStr) {
  if (!dateStr) return '';
  const parsed = new Date(dateStr.length === 10 ? `${dateStr}T00:00:00` : dateStr);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return parsed.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
}

/**
 * Extract YYYY-MM-DD for a Date object in local timezone.
 */
export function toIsoDate(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Build up to two uppercase initials from a full name.
 */
export function getInitials(fullName = '') {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'U';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}
