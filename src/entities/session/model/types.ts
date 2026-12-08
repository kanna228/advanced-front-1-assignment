export type UserRole = 'admin' | 'researcher'

export interface User {
  id: string
  email: string
  name: string
  role: UserRole
  /** Интересующие категории источников: используются в профиле и фильтрах по умолчанию. */
  interests: string[]
}

export interface Credentials {
  email: string
  password: string
}

export interface AuthResponse {
  user: User
  token: string
  expiresIn: number
}
