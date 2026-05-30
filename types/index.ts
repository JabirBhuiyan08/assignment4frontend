// User role types
export type UserRole = 'STUDENT' | 'TUTOR' | 'ADMIN';

// Base User interface (matches Prisma User model)
export interface User {
  id: string;
  name?: string;
  email: string;
  emailVerified?: Date;
  image?: string;
  role?: UserRole;
  phone?: string;
  status?: 'ACTIVE' | 'INACTIVE' | 'PENDING';
  createdAt: string;
  updatedAt: string;
}

// Tutor profile interface
export interface Tutor {
  id: string;
  userId: string;
  name: string;
  email: string;
  bio: string;
  createdAt: string;
  updatedAt: string;
  tutorSubjects: TutorSubject[];
  availabilities: Availability[];
}

// Extended tutor with ratings
export interface TutorWithRating extends Tutor {
  averageRating?: number;
  reviewCount?: number;
}

// TutorSubject interface
export interface TutorSubject {
  id: string;
  tutorId: string;
  subjectId: string;
  proficiencyLevel: string;
  yearsOfExperience: string;
  subject?: Subject;
}

// Subject interface
export interface Subject {
  id: string;
  categoryId: string;
  name: string;
  description: string;
  category?: Category;
}

// Category interface
export interface Category {
  id: string;
  name: string;
  description: string;
  authorId: string;
  createdAt: string;
  updatedAt: string;
}

// Availability interface
export interface Availability {
  id: string;
  tutorId: string;
  subjectId: string;
  name: string;
  description: string;
  dayOfWeek: string;
  startTime: string;
  endTime: string;
  slotDuration: string;
  isActive: boolean;
  priceAmount?: number | null;
  currency?: string | null;
  createdAt: string;
  tutor?: Tutor;
  subject?: Subject;
}

// Booking interface
export interface Booking {
  id: string;
  duration: string;
  location: string;
  studentId: string;
  tutorId: string;
  createdAt: string;
  student?: User;
  tutor?: Tutor;
}

// Review interface
export interface Review {
  id: string;
  bookingId: string;
  studentId: string;
  tutorId: string;
  rating: number;
  comment?: string;
  isApproved: boolean;
  createdAt: string;
  student?: User;
  tutor?: Tutor;
}

// Auth types from BetterAuth
export interface AuthUser {
  id: string;
  name?: string;
  email: string;
  role?: UserRole;
  phone?: string;
  emailVerified?: Date;
  createdAt?: Date;
  image?: string;
}

export interface AuthSession {
  user: AuthUser;
  session: {
    id: string;
    expiresAt: Date;
    token: string;
    ipAddress?: string;
    userAgent?: string;
  };
}

// Form types
export interface LoginFormData {
  email: string;
  password: string;
}

export interface RegisterFormData {
  name: string;
  email: string;
  password: string;
  role: UserRole;
}

export interface TutorProfileFormData {
  name: string;
  email: string;
  bio: string;
  subjects: {
    subjectId: string;
    proficiencyLevel: string;
    yearsOfExperience: string;
  }[];
}

export interface AvailabilityFormData {
  subjectId: string;
  name: string;
  description: string;
  dayOfWeek: string;
  startTime: string;
  endTime: string;
  slotDuration: string;
  isActive: boolean;
}

export interface BookingFormData {
  tutorId: string;
  availabilityId: string;
  date: string;
  duration: string;
  location: string;
}

// API Response types
export interface ApiResponse<T> {
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

// Filter types
export interface TutorFilters {
  category?: string;
  minRating?: number;
  maxPrice?: number;
  search?: string;
}
