import { UserRole } from '../../users/schemas/user.schema'

export class AuthResponseDto {
  access_token: string
  user: {
    id: string
    email: string
    firstName: string
    lastName: string
    phone: string
    role: UserRole
    isActive: boolean
    createdAt: Date
    updatedAt: Date
  }
}
