import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose'
import { HydratedDocument } from 'mongoose'

export type UserDocument = HydratedDocument<User>

export enum UserRole {
  CUSTOMER = 'customer',
  ADMIN = 'admin',
}

@Schema({
  timestamps: true,
  versionKey: false,
})
export class User {
  @Prop({
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
  })
  email: string

  @Prop({
    required: true,
    minlength: 6,
  })
  password: string

  @Prop({
    required: true,
    trim: true,
  })
  firstName: string

  @Prop({
    required: true,
    trim: true,
  })
  lastName: string

  @Prop({
    required: true,
    unique: true,
    trim: true,
  })
  phone: string

  @Prop({
    enum: UserRole,
    default: UserRole.CUSTOMER,
  })
  role: UserRole

  @Prop({
    default: true,
  })
  isActive: boolean

  @Prop()
  createdAt: Date

  @Prop()
  updatedAt: Date
}

export const UserSchema = SchemaFactory.createForClass(User)

// Create indexes for better performance
UserSchema.index({ email: 1 })
UserSchema.index({ phone: 1 })
UserSchema.index({ role: 1 })
