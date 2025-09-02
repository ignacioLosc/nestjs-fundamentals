import { Injectable, NestMiddleware } from '@nestjs/common';

@Injectable()
export class LoggingMiddleware implements NestMiddleware {
  use(req: any, res: any, next: () => void) {
    console.time('Request-response time');
    console.log('Hi from middleware!');

    // with this setup we could log
    // long lasting methods to a database
    res.on('finish', () => console.timeEnd('Request-response time'));
    next();
  }
}
