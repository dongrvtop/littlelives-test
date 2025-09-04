import app from './app';
import config from './configs/env';
import logger from './utils/logger';

const startServer = (): void => {
  try {
    app.listen(config.PORT, () => {
      logger.info(`🚀 Server is running on port ${config.PORT}`);
      logger.info(`📡 Environment: ${config.NODE_ENV}`);
      logger.info(`🌐 Health check: http://localhost:${config.PORT}/health`);
    });
  } catch (error) {
    logger.error('Error starting server:', error);
    process.exit(1);
  }
};

// Graceful shutdown
process.on('SIGTERM', () => {
  logger.info('SIGTERM received. Shutting down gracefully...');
  process.exit(0);
});

process.on('SIGINT', () => {
  logger.info('SIGINT received. Shutting down gracefully...');
  process.exit(0);
});

startServer();