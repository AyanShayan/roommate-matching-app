import { Body, Controller, Get, Injectable, Module, NotFoundException, Put } from '@nestjs/common';
import { IsBoolean, IsIn, IsInt, IsNumber, Max, Min } from 'class-validator';
import { UserId } from '../auth/auth.guard.js';
import { PrismaService } from '../database/prisma.service.js';
import { Chores, Conflict } from '../generated/prisma/enums.js';
import { BodyValidationPipe } from '../http/validation.pipe.js';

// The ranges are the same as in docs/api/openapi.yaml and ml-service/app/student_answers.py.
class Answers {
  @IsNumber() @Min(20) @Max(28) bedtime: number; // hour, 26 means 02:00
  @IsNumber() @Min(4) @Max(14) wake: number;
  @IsInt() @Min(1) @Max(5) cleanliness: number;
  @IsInt() @Min(1) @Max(5) noise: number;
  @IsInt() @Min(1) @Max(5) quietStudy: number;
  @IsInt() @Min(1) @Max(5) guests: number;
  @IsBoolean() smokes: boolean;
  @IsIn(Object.values(Chores)) chores: Chores;
  @IsIn(Object.values(Conflict)) conflict: Conflict;
}

@Injectable()
class QuestionnaireService {
  constructor(private readonly prisma: PrismaService) {}

  /** One row per student, so a repeated request changes nothing (NFR-05). */
  async save(userId: string, answers: Answers): Promise<Answers> {
    await this.prisma.questionnaireResponse.upsert({
      where: { userId }, create: { userId, ...answers }, update: { ...answers },
    });
    return answers;
  }

  async read(userId: string): Promise<Answers> {
    const row = await this.prisma.questionnaireResponse.findUnique({
      where: { userId }, omit: { userId: true, updatedAt: true },
    });
    if (!row) throw new NotFoundException('No answers yet');
    return { ...row, bedtime: row.bedtime.toNumber(), wake: row.wake.toNumber() };
  }
}

@Controller('questionnaire')
class QuestionnaireController {
  constructor(private readonly questionnaire: QuestionnaireService) {}

  @Get()
  read(@UserId() userId: string) {
    return this.questionnaire.read(userId);
  }

  @Put()
  save(
    @UserId() userId: string,
    @Body(new BodyValidationPipe('Invalid answers', { forbidNonWhitelisted: true })) answers: Answers,
  ) {
    return this.questionnaire.save(userId, answers);
  }
}

@Module({ controllers: [QuestionnaireController], providers: [QuestionnaireService] })
export class QuestionnaireModule {}
