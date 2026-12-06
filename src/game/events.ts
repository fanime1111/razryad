// Мини-EventEmitter без зависимостей: движок -> React.

type Handler = (payload: unknown) => void

export class EventEmitter<Events extends object> {
  private readonly listeners = new Map<keyof Events, Set<Handler>>()

  /** Подписка возвращает функцию отписки. */
  on<K extends keyof Events>(
    event: K,
    callback: (payload: Events[K]) => void,
  ): () => void {
    let handlers = this.listeners.get(event)
    if (!handlers) {
      handlers = new Set<Handler>()
      this.listeners.set(event, handlers)
    }
    // Стираем тип на границе хранения; корректность держит сигнатура on/emit.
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

  /** Полная очистка при destroy(). */
  clear(): void {
    this.listeners.clear()
  }
}
