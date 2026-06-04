const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

// Helper function to make authenticated API calls
async function fetchApi<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const url = `${API_BASE_URL}${endpoint}`;
  const config: RequestInit = {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    credentials: 'include',
  };

  try {
    const response = await fetch(url, config);
    const data = await response.json();

    if (!response.ok) {
      throw new Error((data as { error?: string }).error || 'An error occurred');
    }

    return data as T;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    }
    throw new Error('Network error');
  }
}



// Auth API
export const authApi = {
  login: (email: string, password: string) =>
    fetchApi<{ user: import('@/types').AuthUser; expiresAt: string }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),

  register: (data: { name: string; email: string; password: string; role: string }) =>
    fetchApi('/auth/register', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  logout: async () => {
    const response = await fetch(`${API_BASE_URL}/auth/logout`, {
      method: 'POST',
      credentials: 'include',
    });
    return response.json();
  },
};

// Tutors API
export const tutorsApi = {
  create: (data: { name: string; email: string; password: string; bio?: string }) =>
    fetchApi('/tutors', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  getAll: (filters?: { category?: string; minRating?: number; search?: string }) => {
    const params = new URLSearchParams();
    if (filters?.category) params.append('category', filters.category);
    if (filters?.minRating) params.append('minRating', filters.minRating.toString());
    if (filters?.search) params.append('search', filters.search);
    return fetchApi<import('@/types').TutorWithRating[]>(`/tutors?${params.toString()}`);
  },

  getById: (id: string) => fetchApi<import('@/types').TutorWithRating>(`/tutors/${id}`),

  updateProfile: (id: string, data: { name: string; email: string; bio: string; subjects: { subjectId: string; proficiencyLevel: string; yearsOfExperience: string }[] }) =>
    fetchApi<import('@/types').Tutor>(`/tutors/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),

  getAvailability: (tutorId: string) =>
    fetchApi<import('@/types').Availability[]>(`/availability?tutorId=${tutorId}`),

  updateAvailability: (tutorId: string, data: { subjectId: string; name: string; description: string; dayOfWeek: string; startTime: string; endTime: string; slotDuration: string; isActive: boolean; priceAmount?: number; currency?: string }[]) =>
    fetchApi<import('@/types').Availability[]>(`/availability`, {
      method: 'POST',
      body: JSON.stringify({ tutorId, slots: data }),
    }),

  deleteAvailability: (tutorId: string, availabilityId: string) =>
    fetchApi<void>(`/availability/${availabilityId}`, {
      method: 'DELETE',
    }),
};

// Users API
export const usersApi = {
  getAll: () => fetchApi<import('@/types').User[]>('/users'),

  updateProfile: (id: string, data: Partial<{ name: string; email: string; phone: string }>) =>
    fetchApi<import('@/types').User>(`/users/profile/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),
};

// Bookings API
export const bookingsApi = {
  create: (data: { tutorId: string; availabilityId: string; date: string; duration: string; location: string }) =>
    fetchApi<import('@/types').Booking>('/booking', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  getAll: () => fetchApi<import('@/types').Booking[]>('/booking'),

  getById: (id: string) => fetchApi<import('@/types').Booking>(`/booking/${id}`),

  update: (id: string, data: { date?: string; duration?: string; location?: string }) =>
    fetchApi<import('@/types').Booking>(`/booking/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),
};

// Categories API
export const categoriesApi = {
  getAll: () => fetchApi<import('@/types').Category[]>('/categories'),

  create: (data: { name: string; description: string }) =>
    fetchApi<import('@/types').Category>('/categories', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  update: (id: string, data: { name?: string; description?: string }) =>
    fetchApi<import('@/types').Category>(`/categories/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),

  delete: (id: string) =>
    fetchApi<void>(`/categories/${id}`, {
      method: 'DELETE',
    }),
};

// Reviews API
export const reviewsApi = {
  getAll: (filters?: { isApproved?: boolean; limit?: number }) => {
    const params = new URLSearchParams();
    if (filters?.isApproved !== undefined) params.append('isApproved', filters.isApproved.toString());
    if (filters?.limit) params.append('limit', filters.limit.toString());
    return fetchApi<import('@/types').Review[]>(`/reviews?${params.toString()}`);
  },

  create: (data: { bookingId: string; tutorId: string; rating: number; comment?: string }) =>
    fetchApi<import('@/types').Review>('/reviews', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
};

// Stats API
export const statsApi = {
  getHomePageStats: () => fetchApi<{
    studentCount: number;
    tutorCount: number;
    satisfactionRate: number;
    totalReviews: number;
  }>('/stats/home'),
};

// Payments API (Stripe)
export interface CreateCheckoutSessionData {
  amount: number;
  currency?: string;
  successUrl: string;
  cancelUrl: string;
  productName?: string;
  quantity?: number;
  metadata?: Record<string, string>;
  customerEmail?: string;
  priceId?: string;
}

export interface CheckoutSessionResponse {
  id: string;
  url: string;
}

export const paymentsApi = {
  createCheckoutSession: (data: CreateCheckoutSessionData) =>
    fetchApi<CheckoutSessionResponse>('/payments/checkout', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  getPublishableKey: () =>
    fetchApi<{ publishableKey: string }>('/payments/config'),
};
