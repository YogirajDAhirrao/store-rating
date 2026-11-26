import { Request } from "express";

export type UserRole = "admin" | "user" | "store_owner";

export interface User {
  id: number;
  name: string;
  email: string;
  password: string;
  address: string;
  role: UserRole;
  created_at: Date;
}

export interface Store {
  id: number;
  name: string;
  email: string;
  address: string;
  owner_id: number | null;
  created_at: Date;
}

export interface Rating {
  id: number;
  user_id: number;
  store_id: number;
  rating: number;
  created_at: Date;
  updated_at: Date;
}

export interface JwtPayload {
  id: number;
  email: string;
  role: UserRole;
}

export interface AuthRequest extends Request {
  user?: JwtPayload;
}

export interface PaginationQuery {
  page?: string;
  limit?: string;
  sortBy?: string;
  order?: "asc" | "desc";
}

export interface UserFilterQuery extends PaginationQuery {
  name?: string;
  email?: string;
  address?: string;
  role?: UserRole;
}

export interface StoreFilterQuery extends PaginationQuery {
  name?: string;
  email?: string;
  address?: string;
}
