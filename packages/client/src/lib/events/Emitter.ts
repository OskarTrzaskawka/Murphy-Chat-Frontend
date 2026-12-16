type Listener<Args extends unknown[]> = (...args: Args) => unknown;

/**
 * Minimal typed event emitter
 */
export class Emitter<Events extends Record<keyof Events, unknown[]>> {
  #listeners = new Map<keyof Events, Listener<never>[]>();

  /**
   * Call a function every time an event happens
   */
  on<K extends keyof Events>(event: K, listener: Listener<Events[K]>): this {
    this.#listeners.set(event, [
      ...(this.#listeners.get(event) ?? []),
      listener as Listener<never>,
    ]);
    return this;
  }

  addListener = this.on;

  /**
   * Stop calling a function
   */
  off<K extends keyof Events>(event: K, listener: Listener<Events[K]>): this {
    const list = this.#listeners.get(event) ?? [];
    const index = list.lastIndexOf(listener as Listener<never>);
    if (index !== -1) this.#listeners.set(event, list.toSpliced(index, 1));
    return this;
  }

  removeListener = this.off;

  /**
   * Forget the listeners of one event, or of all events
   */
  removeAllListeners(event?: keyof Events): this {
    if (event === undefined) this.#listeners.clear();
    else this.#listeners.delete(event);
    return this;
  }

  listenerCount(event: keyof Events): number {
    return this.#listeners.get(event)?.length ?? 0;
  }

  /**
   * Call the listeners in the order in which they were added
   * @returns Whether anybody listens to this event
   */
  emit<K extends keyof Events>(event: K, ...args: Events[K]): boolean {
    // on() and off() replace the array, so this loop is safe from changes
    const list = this.#listeners.get(event);
    if (!list?.length) return false;
    for (const listener of list as unknown as Listener<Events[K]>[])
      listener(...args);
    return true;
  }
}
