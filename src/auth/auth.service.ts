import {
  Injectable,
  UnauthorizedException,
  BadRequestException,
} from '@nestjs/common'
import { JwtService } from '@nestjs/jwt'
import { LoginDto } from './dto/login.dto'
import { ConfigService } from '@nestjs/config'
import { RegisterDto } from './dto/register.dto'
import { UsersService } from '../users/users.service'
import { AuthResponseDto } from './dto/auth-response.dto'
import { UserDocument, UserRole } from '../users/schemas/user.schema'

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  /**
   * Register a new user
   * @param registerDto - User registration data
   * @returns Authentication response with token and user data
   */
  async register(registerDto: RegisterDto): Promise<AuthResponseDto> {
    try {
      // Prevent admin role creation through public registration
      if (registerDto.role === UserRole.ADMIN) {
        throw new BadRequestException(
          'Admin accounts cannot be created through public registration',
        )
      }

      // Ensure role is always customer for public registration
      const userDto = {
        ...registerDto,
        role: UserRole.CUSTOMER,
      }

      // Create user
      const user = await this.usersService.create(userDto)

      // Generate JWT token
      const payload = {
        sub: (user as any)._id.toString(),
        email: user.email,
        role: user.role,
      }

      const access_token = await this.jwtService.signAsync(payload)

      return {
        access_token,
        user: {
          id: (user as any)._id.toString(),
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          phone: user.phone,
          role: user.role,
          isActive: user.isActive,
          createdAt: user.createdAt,
          updatedAt: user.updatedAt,
        },
      }
    } catch (error: any) {
      if (error.code === 11000) {
        // MongoDB duplicate key error
        const field = Object.keys(error.keyValue)[0]
        throw new BadRequestException(`${field} already exists`)
      }
      throw error
    }
  }

  /**
   * Login user
   * @param loginDto - User login credentials
   * @returns Authentication response with token and user data
   */
  async login(loginDto: LoginDto): Promise<AuthResponseDto> {
    // Validate user credentials
    const user = await this.usersService.validateUser(
      loginDto.email,
      loginDto.password,
    )

    if (!user) {
      throw new UnauthorizedException('Invalid email or password')
    }

    // Generate JWT token
    const payload = {
      sub: (user as any)._id.toString(),
      email: user.email,
      role: user.role,
    }

    const access_token = await this.jwtService.signAsync(payload)

    return {
      access_token,
      user: {
        id: (user as any)._id.toString(),
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        phone: user.phone,
        role: user.role,
        isActive: user.isActive,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
      },
    }
  }

  /**
   * Validate JWT token and return user
   * @param token - JWT token
   * @returns User data if token is valid
   */
  async validateToken(token: string) {
    try {
      const payload = await this.jwtService.verifyAsync(token)
      const user = await this.usersService.findById(payload.sub)

      if (!user || !user.isActive) {
        throw new UnauthorizedException('Invalid token or user inactive')
      }

      return {
        id: (user as any)._id.toString(),
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        phone: user.phone,
        role: user.role,
        isActive: user.isActive,
      }
    } catch (err) {
      console.log('err', err)
      throw new UnauthorizedException('Invalid token')
    }
  }

  /**
   * Get current user profile
   * @param user - Current authenticated user
   * @returns User profile data
   */
  async getProfile(user: UserDocument) {
    const userData = await this.usersService.findById(user.id)

    if (!userData) {
      throw new UnauthorizedException('User not found')
    }

    return {
      id: (userData as any)._id.toString(),
      email: userData.email,
      firstName: userData.firstName,
      lastName: userData.lastName,
      phone: userData.phone,
      role: userData.role,
      isActive: userData.isActive,
      createdAt: userData.createdAt,
      updatedAt: userData.updatedAt,
    }
  }

  /**
   * Refresh JWT token
   * @param user - Current authenticated user
   * @returns New JWT token
   */
  async refreshToken(user: any): Promise<{ access_token: string }> {
    const payload = {
      sub: user.id,
      email: user.email,
      role: user.role,
    }

    const access_token = await this.jwtService.signAsync(payload)

    return { access_token }
  }
}
