import { Module } from '@nestjs/common';
import { FunctionalApiController } from './functional-api.controller';
import { FunctionalApiService } from './functional-api.service';

@Module({
  controllers: [FunctionalApiController],
  providers: [FunctionalApiService],
})
export class FunctionalApiModule {}
