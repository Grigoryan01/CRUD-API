import { randomUUID } from 'crypto';
import { User, NewUser } from './types.js';

class UsersStore {
  private users: User[] = [];

  async getAll(): Promise<User[]> {
    return [...this.users];
  }

  async getById(id: string): Promise<User | undefined> {
    return this.users.find((u) => u.id === id);
  }

  async create(data: NewUser): Promise<User> {
    const user: User = { id: randomUUID(), ...data };
    this.users.push(user);
    return user;
  }

  async update(id: string, data: NewUser): Promise<User | undefined> {
    const idx = this.users.findIndex((u) => u.id === id);
    if (idx === -1) return undefined;
    const updated: User = { id, ...data };
    this.users[idx] = updated;
    return updated;
  }

  async remove(id: string): Promise<boolean> {
    const before = this.users.length;
    this.users = this.users.filter((u) => u.id !== id);
    return this.users.length < before;
  }
}

export const usersStore = new UsersStore();


