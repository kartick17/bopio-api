import { Module } from '@nestjs/common'
import { ConfigModule } from '@nestjs/config'
import { MongooseModule } from '@nestjs/mongoose'
import { AppController } from './app.controller'
import { AppService } from './app.service'
import { AuthModule } from './auth/auth.module'
import { UsersModule } from './users/users.module'
import { MongoClient } from 'mongodb'

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    MongooseModule.forRoot(
      'mongodb://root:password@mongo:27017/bopio?authSource=admin',
      {
        connectionFactory: (connection: MongoClient) => {
          connection.on('connected', () => {
            console.log('MongoDB connected successfully')
          })
          connection.on('error', (error) => {
            console.error('MongoDB connection error:', error)
          })
          return connection
        },
      },
    ),
    AuthModule,
    UsersModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
