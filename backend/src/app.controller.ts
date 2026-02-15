import { Controller, Get } from '@nestjs/common';

@Controller()
export class AppController {
  @Get()
  root() {
    return {
      name: 'Bookshelf API',
      version: '0.0.1',
      status: 'running',
      docs: {
        health: 'GET /api/health',
      },
      timestamp: new Date().toISOString(),
    };
  }
}
