import {
  Controller,
  Post,
  Get,
  Body,
  UseGuards,
  HttpCode,
  HttpStatus,
  ValidationPipe,
} from '@nestjs/common'
import { AuthService } from './auth.service'
import { RegisterDto } from './dto/register.dto'
import { LoginDto } from './dto/login.dto'
import { AuthResponseDto } from './dto/auth-response.dto'
import { JwtAuthGuard } from './guards/jwt-auth.guard'
import { CurrentUser } from './decorators/current-user.decorator'

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  /**
   * Register a new user
   * POST /auth/register
   */
  @Post('register')
  @HttpCode(HttpStatus.CREATED)
  async register(
    @Body(new ValidationPipe({ transform: true, whitelist: true }))
    registerDto: RegisterDto,
  ): Promise<AuthResponseDto> {
    return this.authService.register(registerDto)
  }

  /**
   * Login user
   * POST /auth/login
   */
  @Post('login')
  @HttpCode(HttpStatus.OK)
  async login(
    @Body(new ValidationPipe({ transform: true, whitelist: true }))
    loginDto: LoginDto,
  ): Promise<AuthResponseDto> {
    return this.authService.login(loginDto)
  }

  /**
   * Get current user profile
   * GET /auth/profile
   * Requires authentication
   */
  @Get('profile')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  async getProfile(@CurrentUser() user: any) {
    return this.authService.getProfile(user)
  }

  /**
   * Refresh JWT token
   * POST /auth/refresh
   * Requires authentication
   */
  @Post('refresh')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  async refreshToken(@CurrentUser() user: any) {
    return this.authService.refreshToken(user)
  }

  /**
   * Admin only endpoint example
   * GET /auth/admin
   * Requires authentication and admin role
   */
  // @Get('admin')
  // @UseGuards(JwtAuthGuard, RolesGuard)
  // @Roles(UserRole.ADMIN)
  // @HttpCode(HttpStatus.OK)
  // async adminOnly(@CurrentUser() user: any) {
  //   return {
  //     message: 'This is an admin-only endpoint',
  //     user: {
  //       id: user.id,
  //       email: user.email,
  //       role: user.role,
  //     },
  //   }
  // }

  /**
   * Customer endpoint example
   * GET /auth/customer
   * Requires authentication and customer role
   */
  // @Get('customer')
  // @UseGuards(JwtAuthGuard, RolesGuard)
  // @Roles(UserRole.CUSTOMER)
  // @HttpCode(HttpStatus.OK)
  // async customerOnly(@CurrentUser() user: any) {
  //   return {
  //     message: 'This is a customer-only endpoint',
  //     user: {
  //       id: user.id,
  //       email: user.email,
  //       role: user.role,
  //     },
  //   }
  // }

  /**
   * Protected endpoint for both admin and customer
   * GET /auth/protected
   * Requires authentication
   */
  //   @Get('protected')
  //   @UseGuards(JwtAuthGuard)
  //   @HttpCode(HttpStatus.OK)
  //   async protected(@CurrentUser() user: any) {
  //     return {
  //       message: 'This is a protected endpoint for authenticated users',
  //       user: {
  //         id: user.id,
  //         email: user.email,
  //         role: user.role,
  //       },
  //     }
  //   }
}
