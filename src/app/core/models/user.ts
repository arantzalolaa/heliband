export interface AppUser {
  uid: string;
  fullName: string;
  email: string;
  emailVerified: boolean;

  onboardingCompleted: boolean;

  skinType: string | null;
  habitualSpf: number | null;

  createdAt?: unknown;
  updatedAt?: unknown;
}