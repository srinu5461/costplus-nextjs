type LogLevel = 'debug' | 'info' | 'warn' | 'error';
interface LogContext { [key: string]: any; }

class Logger {
  private isDevelopment: boolean;
  private isProduction: boolean;

  constructor() {
    this.isDevelopment = process.env.NODE_ENV !== 'production';
    this.isProduction = process.env.NODE_ENV === 'production';
  }

  debug(message: string, context?: LogContext): void {
    if (!this.isDevelopment) return;
    console.log(`🔍 [DEBUG] ${message}`, context || '');
  }

  info(message: string, context?: LogContext, showInProduction = false): void {
    if (!this.isDevelopment && !showInProduction) return;
    if (this.isDevelopment) {
      console.log(`ℹ️ [INFO] ${message}`, context || '');
    } else if (showInProduction) {
      console.info(message, context);
    }
  }

  warn(message: string, context?: LogContext): void {
    if (this.isDevelopment) {
      console.warn(`⚠️ [WARN] ${message}`, context || '');
    } else {
      console.warn(message, context);
    }
  }

  error(message: string, error?: Error | any, context?: LogContext): void {
    const errorInfo = this.serializeError(error);
    if (this.isDevelopment) {
      console.error(`❌ [ERROR] ${message}`, { ...errorInfo, ...context });
    } else {
      console.error(message, { ...errorInfo, ...context });
    }
  }

  performance(label: string, duration: number, context?: LogContext): void {
    if (!this.isDevelopment) return;
    console.log(`⚡ [PERF] ${label}: ${duration.toFixed(2)}ms`, context || '');
  }

  apiRequest(method: string, url: string, context?: LogContext): void {
    if (!this.isDevelopment) return;
    console.log(`🌐 [API] ${method} ${url}`, context || '');
  }

  apiResponse(method: string, url: string, status: number, duration?: number, context?: LogContext): void {
    if (!this.isDevelopment) return;
    const emoji = status >= 200 && status < 300 ? '✅' : '❌';
    const durationStr = duration ? ` (${duration.toFixed(0)}ms)` : '';
    console.log(`${emoji} [API] ${method} ${url} - ${status}${durationStr}`, context || '');
  }

  private serializeError(error?: Error | any): any {
    if (!error) return {};
    if (error instanceof Error) {
      return { name: error.name, message: error.message, stack: this.isDevelopment ? error.stack : undefined };
    }
    return { error: String(error) };
  }

  group(label: string, callback: () => void): void {
    if (!this.isDevelopment) { callback(); return; }
    console.group(`📦 ${label}`);
    callback();
    console.groupEnd();
  }

  table(data: any[], label?: string): void {
    if (!this.isDevelopment) return;
    if (label) console.log(`📊 ${label}`);
    console.table(data);
  }
}

export const logger = new Logger();
export { Logger };
