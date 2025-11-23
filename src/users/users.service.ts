import {
  Injectable,
  ConflictException,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common'
import { InjectModel } from '@nestjs/mongoose'
import { Model } from 'mongoose'
import { User, UserDocument } from './schemas/user.schema'
import { HashService } from '../common/services/hash.service'
import { RegisterDto } from '../auth/dto/register.dto'

@Injectable()
export class UsersService {
  constructor(
    @InjectModel(User.name) private userModel: Model<UserDocument>,
    private readonly hashService: HashService,
  ) {}

  /**
   * Create a new user
   * @param registerDto - User registration data
   * @returns Created user without password
   */
  async create(registerDto: RegisterDto): Promise<UserDocument> {
    // Check if user with email already exists
    const existingUserByEmail = await this.userModel.findOne({
      email: registerDto.email,
    })

    if (existingUserByEmail) {
      throw new ConflictException('User with this email already exists')
    }

    // Check if user with phone already exists
    const existingUserByPhone = await this.userModel.findOne({
      phone: registerDto.phone,
    })

    if (existingUserByPhone) {
      throw new ConflictException('User with this phone number already exists')
    }

    // Hash the password
    const hashedPassword = await this.hashService.hashPassword(
      registerDto.password,
    )

    // Create user
    const user = new this.userModel({
      ...registerDto,
      password: hashedPassword,
    })

    return user.save()
  }

  /**
   * Find user by email
   * @param email - User email
   * @returns User document or null
   */
  async findByEmail(email: string): Promise<UserDocument | null> {
    return this.userModel.findOne({ email: email.toLowerCase() })
  }

  /**
   * Find user by ID
   * @param id - User ID
   * @returns User document or null
   */
  async findById(id: string): Promise<UserDocument | null> {
    if (!id.match(/^[0-9a-fA-F]{24}$/)) {
      throw new BadRequestException('Invalid user ID format')
    }

    return this.userModel.findById(id)
  }

  /**
   * Find user by phone
   * @param phone - User phone number
   * @returns User document or null
   */
  async findByPhone(phone: string): Promise<UserDocument | null> {
    return this.userModel.findOne({ phone })
  }

  /**
   * Get all users with pagination
   * @param page - Page number (default: 1)
   * @param limit - Items per page (default: 10)
   * @returns Paginated users list
   */
  async findAll(page: number = 1, limit: number = 10) {
    const skip = (page - 1) * limit

    const [users, total] = await Promise.all([
      this.userModel
        .find()
        .select('-password')
        .skip(skip)
        .limit(limit)
        .sort({ createdAt: -1 }),
      this.userModel.countDocuments(),
    ])

    return {
      users,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    }
  }

  /**
   * Update user active status
   * @param id - User ID
   * @param isActive - Active status
   * @returns Updated user
   */
  async updateActiveStatus(
    id: string,
    isActive: boolean,
  ): Promise<UserDocument> {
    const user = await this.userModel.findByIdAndUpdate(
      id,
      { isActive },
      { new: true, runValidators: true },
    )

    if (!user) {
      throw new NotFoundException('User not found')
    }

    return user
  }

  /**
   * Delete user (soft delete by setting isActive to false)
   * @param id - User ID
   * @returns Deleted user
   */
  async remove(id: string): Promise<UserDocument> {
    return this.updateActiveStatus(id, false)
  }

  /**
   * Validate user password
   * @param email - User email
   * @param password - Plain text password
   * @returns User document if valid, null otherwise
   */
  async validateUser(
    email: string,
    password: string,
  ): Promise<UserDocument | null> {
    const user = await this.findByEmail(email)

    if (!user || !user.isActive) {
      throw new NotFoundException('User not found with this email!')
    }

    const isPasswordValid = await this.hashService.comparePassword(
      password,
      user.password,
    )

    if (!isPasswordValid) {
      return null
    }

    return user
  }
}
