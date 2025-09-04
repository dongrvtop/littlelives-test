import express, { Application, Request, Response } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { ResponseHelper } from './utils/response';
// import { errorHandler } from '@/middlewares/error.middleware';
// import { ResponseHelper } from '@/utils/response';
// import routes from '@/routes';

class App {
  public app: Application;

  constructor() {
    this.app = express();
    this.initializeMiddlewares();
    this.initializeRoutes();
    this.initializeErrorHandling();
  }

  private initializeMiddlewares(): void {
    // Security middlewares
    this.app.use(helmet());
    this.app.use(cors({
      origin: process.env.CLIENT_URL || 'http://localhost:3000',
      credentials: true,
    }));

    // Rate limiting
    const limiter = rateLimit({
      windowMs: 15 * 60 * 1000, // 15 minutes
      max: 100, // limit each IP to 100 requests per windowMs
      message: 'Too many requests from this IP',
    });
    this.app.use(limiter);

    // Body parsing middleware
    this.app.use(express.json({ limit: '10mb' }));
    this.app.use(express.urlencoded({ extended: true, limit: '10mb' }));
  }

  private initializeRoutes(): void {
    // Health check
    this.app.get('/health', (req: Request, res: Response) => {
      ResponseHelper.success(res, 'Server is running!', {
        status: 'OK',
        timestamp: new Date().toISOString(),
      });
    });

    // API routes
    // this.app.use('/api', routes);

    // 404 handler
    this.app.use((req: Request, res: Response) => {
      ResponseHelper.error(res, `Route ${req.originalUrl} not found`, undefined, 404);
    });
  }

  private initializeErrorHandling(): void {
    // this.app.use(errorHandler);
  }
}

export default new App().app;