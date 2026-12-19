import { Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

// Equivalent to FastAPI's `Depends(get_current_user)`
@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {}
