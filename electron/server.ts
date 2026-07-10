import { app } from 'electron';

import { spawn, ChildProcess } from 'child_process';
import * as path from 'path';
import * as net from 'net';
import * as fs from 'fs';

export interface ServerOptions {
  port?: number;
  isDev?: boolean;
  cwd?: string;
}

export class NextServerManager {
  private server: ChildProcess | null = null;
  private port: number;
  private isDev: boolean;
  private cwd: string;

  constructor(options: ServerOptions = {}) {
    this.port = options.port || 3300; // Sử dụng port 3300 để match với Next.js config
    this.isDev = options.isDev || process.env.NODE_ENV === 'development';
    this.cwd = options.cwd || path.join(__dirname, '..');
  }

  // Kiểm tra port có đang được sử dụng không
  private async isPortInUse(port: number): Promise<boolean> {
    return new Promise((resolve) => {
      const server = net.createServer();
      
      server.listen(port, () => {
        server.once('close', () => {
          resolve(false);
        });
        server.close();
      });
      
      server.on('error', () => {
        resolve(true);
      });
    });
  }

  // Tìm port khả dụng
  private async findAvailablePort(startPort: number): Promise<number> {
    let port = startPort;
    while (await this.isPortInUse(port)) {
      port++;
    }
    return port;
  }

  // Khởi động server
  async start(): Promise<number> {
    if (this.server) {
      console.log('Next.js server is already running');
      return this.port;
    }

    // Trong development mode, sử dụng port cố định, trong production mode tìm port khả dụng
    if (!this.isDev) {
      this.port = await this.findAvailablePort(this.port);
    }
    console.log(`Starting Next.js server on port ${this.port}...`);

    return new Promise((resolve, reject) => {
      const command = this.isDev ? 'dev' : 'start';
      const args = ['run', command];
      
      // Set environment variables
      const env = {
        ...process.env,
        PORT: this.port.toString(),
        NODE_ENV: this.isDev ? 'development' : 'production',
      } as NodeJS.ProcessEnv;

      // this.server = spawn('npm', args, {
      //   cwd: this.cwd,
      //   env,
      //   stdio: ['ignore', 'pipe', 'pipe'],
      //   shell: false,
      // });

      const basePath = app.isPackaged
        ? process.resourcesPath
        : path.join(__dirname, "..");

      const nextBin = path.join(
        basePath,
        "node_modules",
        ".bin",
        process.platform === "win32" ? "next.cmd" : "next"
      );

      console.log("nextBin:", nextBin);
      console.log("exists:", fs.existsSync(nextBin));

      // this.server = spawn(nextBin, ["start", "-p", this.port.toString()], {
      //   cwd: basePath,
      //   env,
      //   stdio: "inherit",
      // });
      this.server = spawn(
        "cmd.exe",
        ["/c", nextBin, "start", "-p", this.port.toString()],
        {
          cwd: basePath,
          env: {
            ...process.env,
            NODE_ENV: "production",
          },
          stdio: "inherit",
        }
      );

      if (!this.server) {
        reject(new Error('Failed to spawn Next.js server'));
        return;
      }

      // Log server output
      this.server.stdout?.on('data', (data) => {
        const output = data.toString();
        console.log(`[Next.js] ${output}`);
        
        // Kiểm tra server đã sẵn sàng
        if (output.includes('Ready on') || output.includes('started server on')) {
          resolve(this.port);
        }
      });

      this.server.stderr?.on('data', (data) => {
        console.error(`[Next.js Error] ${data.toString()}`);
      });

      this.server.on('error', (error) => {
        console.error('Next.js server error:', error);
        this.server = null;
        reject(error);
      });

      this.server.on('exit', (code, signal) => {
        console.log(`Next.js server exited with code ${code} and signal ${signal}`);
        this.server = null;
      });

      // Timeout fallback
      setTimeout(() => {
        if (this.server) {
          resolve(this.port);
        } else {
          reject(new Error('Next.js server start timeout'));
        }
      }, this.isDev ? 15000 : 10000);
    });
  }

  // Dừng server
  stop(): void {
    if (this.server) {
      console.log('Stopping Next.js server...');
      this.server.kill('SIGTERM');
      
      // Force kill sau 5 giây nếu không dừng
      setTimeout(() => {
        if (this.server && !this.server.killed) {
          console.log('Force killing Next.js server...');
          this.server.kill('SIGKILL');
        }
      }, 5000);
      
      this.server = null;
    }
  }

  // Kiểm tra server có đang chạy không
  isRunning(): boolean {
    return this.server !== null && !this.server.killed;
  }

  // Lấy URL của server
  getURL(): string {
    return process.env.URL + `:${this.port}` ; // `http://spacebit.iptime.org:${this.port}`
  }

  // Lấy port hiện tại
  getPort(): number {
    return this.port;
  }
}

// Export singleton instance
export const createServer = (options?: ServerOptions) => {
  return new NextServerManager(options);
};
