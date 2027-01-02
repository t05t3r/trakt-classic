type EventHandler<T extends Event> = (event: T) => void;

class GlobalEventBus {
  private static instance: GlobalEventBus;
  private handlers: Map<string, Set<EventHandler<Event>>> = new Map();

  private constructor() {
    // Private constructor to prevent direct instantiation
  }

  public static getInstance(): GlobalEventBus {
    if (!GlobalEventBus.instance) {
      GlobalEventBus.instance = new GlobalEventBus();
    }
    return GlobalEventBus.instance;
  }

  public register<Type extends keyof WindowEventMap>(
    eventType: Type,
    handler: EventHandler<WindowEventMap[Type]>,
  ): () => void {
    const registered = this.handlers.get(eventType);
    const handlers = registered ?? new Set<EventHandler<Event>>();
    if (!registered) {
      this.handlers.set(eventType, handlers);
      globalThis.addEventListener(eventType, this._dispatch);
    }

    handlers.add(handler as EventHandler<Event>);

    return () => this._unregister(eventType, handler);
  }

  private _dispatch = (event: Event): void => {
    const handlers = this.handlers.get(event.type);
    handlers?.forEach((handler) => handler(event));
  };

  private _unregister<Type extends keyof WindowEventMap>(
    eventType: Type,
    handler: EventHandler<WindowEventMap[Type]>,
  ): void {
    const handlers = this.handlers.get(eventType);
    if (!handlers) return;

    handlers.delete(handler as EventHandler<Event>);
    if (handlers.size > 0) return;

    this.handlers.delete(eventType);
    globalThis.removeEventListener(eventType, this._dispatch);
  }
}

export { GlobalEventBus };
