import { Injectable, ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

@Injectable()
export class LocalAuthGuard extends AuthGuard('local') {
  canActivate(context: ExecutionContext): boolean {
    const canActivate = super.canActivate(context);
    
    if (!canActivate) {
      throw new UnauthorizedException('Identifiants invalides');
    }

    return canActivate;
  }

  handleRequest(err: any, user: any, info: any) {
    if (err) {
      throw err;
    }

    if (!user) {
      throw new UnauthorizedException('Identifiants invalides');
    }

    return user;
  }
}
