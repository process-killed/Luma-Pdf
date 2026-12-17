// Concurrency limiter + canvas registry so long documents never blow up memory.
export class TaskQueue {
  constructor(limit = 2) { this.limit = Math.max(1, limit); this.running = 0; this.queue = []; }
  setLimit(n) { this.limit = Math.max(1, n); this.pump(); }
  /**
   * Queue a task. `front: true` jumps the queue — used for the page the reader is on,
   * so it is always sharp before its neighbours.
   */
  run(task, { front = false, meta = null } = {}) {
    return new Promise((resolve, reject) => {
      const job = { task, resolve, reject, meta };
      if (front) this.queue.unshift(job);
      else this.queue.push(job);
      this.pump();
    });
  }

  /** Drop queued (not yet started) jobs for the given page numbers. */
  dropFor(predicate) {
    this.queue = this.queue.filter((job) => !predicate(job));
  }
  pump() {
    while (this.running < this.limit && this.queue.length) {
      const job = this.queue.shift();
      this.running++;
      Promise.resolve()
        .then(job.task)
        .then(job.resolve, job.reject)
        .finally(async () => {
          this.running--;
          // Give the browser a turn between page renders so a tap or a scroll is
          // handled immediately instead of waiting behind the whole queue (INP).
          await new Promise((r) => setTimeout(r, 0));
          this.pump();
        });
    }
  }
  clear() { this.queue = []; }
  get pending() { return this.queue.length; }
}

export class CanvasRegistry {
  constructor(maxCanvases = 24) { this.max = maxCanvases; this.items = new Map(); }
  register(key, canvas) {
    this.items.set(key, canvas);
    this.trim();
  }
  trim() {
    while (this.items.size > this.max) {
      const [key, canvas] = this.items.entries().next().value;
      canvas.width = 0;
      canvas.height = 0;
      this.items.delete(key);
    }
  }
  release(key) {
    const canvas = this.items.get(key);
    if (canvas) { canvas.width = 0; canvas.height = 0; this.items.delete(key); }
  }
  clear() {
    for (const canvas of this.items.values()) { canvas.width = 0; canvas.height = 0; }
    this.items.clear();
  }
}
