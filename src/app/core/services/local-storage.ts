import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class LocalStorage {
  get<T>(key: string): T | null {
    if (typeof localStorage === 'undefined') {
      return null;
    }

    const storedValue = localStorage.getItem(key);

    if (storedValue === null) {
      return null;
    }

    try {
      return JSON.parse(storedValue) as T;
    } catch (error: unknown) {
      console.error(
        `No se pudo leer el dato local ${key}:`,
        error,
      );

      return null;
    }
  }

  set<T>(key: string, value: T): void {
    if (typeof localStorage === 'undefined') {
      return;
    }

    try {
      localStorage.setItem(
        key,
        JSON.stringify(value),
      );
    } catch (error: unknown) {
      console.error(
        `No se pudo guardar el dato local ${key}:`,
        error,
      );
      throw error;
    }
  }

  remove(key: string): void {
    if (typeof localStorage === 'undefined') {
      return;
    }

    localStorage.removeItem(key);
  }
}
