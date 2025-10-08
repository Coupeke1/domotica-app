import { api, API_ENDPOINTS } from '@/lib/api';
import type { User } from '@/types/user';

export class UserService {
  async getUsers(): Promise<User[]> {
    const response = await api.get(API_ENDPOINTS.USERS);
    return response.data;
  }

  async getUserById(id: number): Promise<User> {
    const response = await api.get(API_ENDPOINTS.USER_BY_ID(id));
    return response.data;
  }

  async createUser(user: Omit<User, 'id'>): Promise<User> {
    const response = await api.post(API_ENDPOINTS.USERS, user);
    return response.data;
  }

  async updateUser(id: number, user: Partial<User>): Promise<User> {
    const response = await api.put(API_ENDPOINTS.USER_BY_ID(id), user);
    return response.data;
  }

  async deleteUser(id: number): Promise<void> {
    await api.delete(API_ENDPOINTS.USER_BY_ID(id));
  }
}

export const userService = new UserService();
