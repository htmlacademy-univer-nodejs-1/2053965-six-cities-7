const USER_TYPES = ['regular', 'pro'] as const;
export type UserType = (typeof USER_TYPES)[number];

export type User = {
  name: string;
  email: string;
  avatar?: string;
  password: string;
  type: UserType;
};

export function isUserType(value: string): value is UserType {
  return USER_TYPES.includes(value as UserType);
}

export function getUserTypes(): UserType[] {
  return [...USER_TYPES];
}
