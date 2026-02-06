import { Module } from '@nestjs/common';
import { ExamsService } from './exams.service';
import { ExamsController } from './exams.controller';
import { SubmissionsService } from './submissions.service';
import { GradingService } from './grading.service';
import { SubmissionsController } from './submissions.controller';

@Module({
    controllers: [ExamsController, SubmissionsController],
    providers: [ExamsService, SubmissionsService, GradingService],
})
export class ExamsModule { }
