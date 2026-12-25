import type { PythonExecutionResult } from '../types/curriculum';
import { extractErrorLine, getCzechErrorAdvice } from './pythonErrorAdvisor';
import { PYTHON_WORKER_SOURCE } from './pythonWorkerSource';

export type EngineStatus = 'idle' | 'loading' | 'ready' | 'running' | 'error';

export interface RunPythonOptions {
  code: string;
  stdin?: string;
  echoPrompt?: boolean;
  testCode?: string;
  timeoutMs?: number;
}

interface PendingJob {
  id: number;
  resolve: (result: PythonExecutionResult) => void;
  timeoutId: ReturnType<typeof setTimeout> | null;
  timeoutMs: number;
}

const DEFAULT_EXECUTION_TIMEOUT_MS = 4000;

/**
 * Klientský běhový motor pro Python (Pyodide v0.28.2 ve Web Workeru).
 * Zajišťuje izolované spouštění kódu, 4sekundový timeout proti nekonečným cyklům a bezpečné Stop.
 */
export class PythonEngine {
  private worker: Worker | null = null;
  private workerUrl: string | null = null;
  private status: EngineStatus = 'idle';
  private listeners = new Set<(status: EngineStatus) => void>();
  private jobCounter = 0;
  private activeJob: PendingJob | null = null;
  private queue: Array<{
    options: RunPythonOptions;
    resolve: (result: PythonExecutionResult) => void;
  }> = [];

  public getStatus(): EngineStatus {
    return this.status;
  }

  public subscribeStatus(listener: (status: EngineStatus) => void): () => void {
    this.listeners.add(listener);
    listener(this.status);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private setStatus(next: EngineStatus): void {
    this.status = next;
    this.listeners.forEach((fn) => fn(next));
  }

  /**
   * Vytvoří nový inline ES Module Blob Web Worker s Pyodide.
   */
  private createWorker(): Worker {
    if (this.worker) {
      return this.worker;
    }
    const blob = new Blob([PYTHON_WORKER_SOURCE], { type: 'text/javascript' });
    this.workerUrl = URL.createObjectURL(blob);
    const worker = new Worker(this.workerUrl, { type: 'module' });

    worker.onmessage = (event: MessageEvent) => {
      const data = event.data;
      if (!data || !data.type) return;

      if (data.type === 'status') {
        if (data.status === 'loading') this.setStatus('loading');
        if (data.status === 'ready') this.setStatus(this.activeJob ? 'running' : 'ready');
        return;
      }

      if (data.type === 'ready') {
        this.setStatus(this.activeJob ? 'running' : 'ready');
        return;
      }

      if (data.type === 'init_error') {
        this.setStatus('error');
        if (this.activeJob) {
          this.finishActiveJob({
            stdout: '',
            stderr: '',
            error: `Nepodařilo se načíst Python (Pyodide): ${data.error}`,
            errorLine: null,
            advice: {
              errorType: 'NetworkError',
              title: 'Nepodařilo se načíst Python prostředí',
              explanation:
                'Stažení WebAssembly běhového prostředí Pyodide z CDN selhalo. Ověř připojení k internetu.',
              tip: 'Zkus stránku obnovit nebo spustit kód znovu za chvíli.',
            },
            durationMs: 0,
            timedOut: false,
            stopped: false,
          });
        }
        return;
      }

      if (data.type === 'started' && this.activeJob && data.id === this.activeJob.id) {
        this.setStatus('running');
        // Spouštíme 4sekundový ochranný timeout až po načtení Pyodide
        if (this.activeJob.timeoutId) {
          clearTimeout(this.activeJob.timeoutId);
        }
        const jobId = this.activeJob.id;
        this.activeJob.timeoutId = setTimeout(() => {
          if (this.activeJob && this.activeJob.id === jobId) {
            this.handleTimeout();
          }
        }, this.activeJob.timeoutMs);
        return;
      }

      if (data.type === 'result' && this.activeJob && data.id === this.activeJob.id) {
        const errorText: string | null = data.error || null;
        const errorLine = extractErrorLine(errorText);
        const advice = getCzechErrorAdvice(errorText);
        this.finishActiveJob({
          stdout: data.stdout ?? '',
          stderr: data.stderr ?? '',
          error: errorText,
          errorLine,
          advice,
          durationMs: data.durationMs ?? 0,
          timedOut: false,
          stopped: false,
        });
      }
    };

    worker.onerror = (err) => {
      const msg = err.message || 'Neočekávaná chyba Web Workeru.';
      this.destroyWorker();
      this.setStatus('error');
      if (this.activeJob) {
        this.finishActiveJob({
          stdout: '',
          stderr: '',
          error: msg,
          errorLine: null,
          advice: getCzechErrorAdvice(msg),
          durationMs: 0,
          timedOut: false,
          stopped: false,
        });
      }
    };

    this.worker = worker;
    return worker;
  }

  private destroyWorker(): void {
    if (this.worker) {
      this.worker.terminate();
      this.worker = null;
    }
    if (this.workerUrl) {
      URL.revokeObjectURL(this.workerUrl);
      this.workerUrl = null;
    }
  }

  /**
   * Předehřeje Pyodide na pozadí ihned po otevření aplikace.
   */
  public warmup(): void {
    if (typeof Worker === 'undefined') return;
    const worker = this.createWorker();
    if (this.status === 'idle') {
      this.setStatus('loading');
      worker.postMessage({ type: 'init' });
    }
  }

  /**
   * Spustí Python kód a vrátí strukturovaný výsledek včetně české rady při chybě.
   */
  public run(options: RunPythonOptions): Promise<PythonExecutionResult> {
    return new Promise((resolve) => {
      this.queue.push({ options, resolve });
      this.processQueue();
    });
  }

  private processQueue(): void {
    if (this.activeJob || this.queue.length === 0) return;

    const next = this.queue.shift();
    if (!next) return;

    const worker = this.createWorker();
    const id = ++this.jobCounter;
    const timeoutMs = next.options.timeoutMs ?? DEFAULT_EXECUTION_TIMEOUT_MS;

    this.activeJob = {
      id,
      resolve: next.resolve,
      timeoutId: null,
      timeoutMs,
    };

    if (this.status === 'ready') {
      this.setStatus('running');
    } else {
      this.setStatus('loading');
    }

    worker.postMessage({
      type: 'run',
      id,
      code: next.options.code,
      stdin: next.options.stdin ?? '',
      echoPrompt: next.options.echoPrompt ?? true,
      testCode: next.options.testCode ?? '',
    });
  }

  private finishActiveJob(result: PythonExecutionResult): void {
    const job = this.activeJob;
    if (!job) return;
    if (job.timeoutId) {
      clearTimeout(job.timeoutId);
    }
    this.activeJob = null;
    if (this.status !== 'error') {
      this.setStatus(this.worker ? 'ready' : 'idle');
    }
    job.resolve(result);
    this.processQueue();
  }

  private handleTimeout(): void {
    const job = this.activeJob;
    if (!job) return;
    if (job.timeoutId) {
      clearTimeout(job.timeoutId);
    }
    this.activeJob = null;
    // Bezpečně ukončíme zamrzlý worker a ihned připravíme nový
    this.destroyWorker();
    this.clearPendingQueue('Běh předchozího kódu překročil časový limit.');
    this.setStatus('loading');

    job.resolve({
      stdout: '',
      stderr: '',
      error: 'TimeoutError: Program překročil časový limit 4 sekundy a byl bezpečně ukončen.',
      errorLine: null,
      advice: getCzechErrorAdvice(null, { timedOut: true }),
      durationMs: job.timeoutMs,
      timedOut: true,
      stopped: false,
    });

    // Nastartujeme čerstvý worker na pozadí pro další spuštění
    const freshWorker = this.createWorker();
    freshWorker.postMessage({ type: 'init' });
  }

  /**
   * Okamžitě ukončí běžící worker (worker.terminate()) a nastartuje čistou instanci.
   */
  public stop(): void {
    const job = this.activeJob;
    if (job) {
      if (job.timeoutId) {
        clearTimeout(job.timeoutId);
      }
      this.activeJob = null;
    }

    this.destroyWorker();
    this.clearPendingQueue('Běh byl zastaven uživatelem.');

    if (job) {
      job.resolve({
        stdout: '',
        stderr: '',
        error: null,
        errorLine: null,
        advice: getCzechErrorAdvice(null, { stopped: true }),
        durationMs: 0,
        timedOut: false,
        stopped: true,
      });
    }

    this.setStatus('loading');
    const freshWorker = this.createWorker();
    freshWorker.postMessage({ type: 'init' });
  }

  private clearPendingQueue(reason: string): void {
    const pending = this.queue.splice(0, this.queue.length);
    pending.forEach((item) => {
      item.resolve({
        stdout: '',
        stderr: '',
        error: reason,
        errorLine: null,
        advice: getCzechErrorAdvice(null, { stopped: true }),
        durationMs: 0,
        timedOut: false,
        stopped: true,
      });
    });
  }

  public dispose(): void {
    this.clearPendingQueue('Motor byl ukončen.');
    this.destroyWorker();
    this.listeners.clear();
  }
}

export const pythonEngine = new PythonEngine();
