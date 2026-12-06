
type Handler = (payload: unknown) => void

export class EventEmitter<Events extends object> {
  private readonly listeners = new Map<keyof Events, Set<Handler>>()

  on<K extends keyof Events>(
    event: K,
    callback: (payload: Events[K]) => void,
  ): () => void {
    let handlers = this.listeners.get(event)
    if (!handlers) {
      handlers = new Set<Handler>()
      this.listeners.set(event, handlers)
    }
    handlers.add(callback as unknown as Handler)
    return () => this.off(event, callback)
  }

  off<K extends keyof Events>(
    event: K,
    callback: (payload: Events[K]) => void,
  ): void {
    const handlers = this.listeners.get(event)
    if (!handlers) return
    handlers.delete(callback as unknown as Handler)
    if (handlers.size === 0) this.listeners.delete(event)
  }

  emit<K extends keyof Events>(event: K, payload: Events[K]): void {
    const handlers = this.listeners.get(event)
    if (!handlers) return
    for (const handler of handlers) handler(payload)
  }

  clear(): void {
    this.listeners.clear()
  }
}
