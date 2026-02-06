import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './auth/auth.module';
import { PrismaModule } from './prisma.module';
import { UploadModule } from './upload/upload.module';
import { ExamsModule } from './exams/exams.module';
import { ConfigModule } from '@nestjs/config';


@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    AuthModule,
    UploadModule,
    ExamsModule
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule { }
