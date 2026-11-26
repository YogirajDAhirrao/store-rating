import { Response } from "express";
import bcrypt from "bcrypt";
import { AuthRequest, UserFilterQuery } from "../types";
import { UserModel } from "../models/user.model";
import { StoreModel } from "../models/store.model";
import { RatingModel } from "../models/rating.model";

export class AdminController {
  static async getDashboard(_req: AuthRequest, res: Response): Promise<void> {
    try {
      const [totalUsers, totalStores, totalRatings] = await Promise.all([
        UserModel.count(),
        StoreModel.count(),
        RatingModel.count(),
      ]);

      res.json({ totalUsers, totalStores, totalRatings });
    } catch (err) {
      res.status(500).json({ error: "Internal server error" });
    }
  }

  static async createUser(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { name, email, password, address, role } = req.body;

      const existing = await UserModel.findByEmail(email);
      if (existing) {
        res.status(409).json({ error: "Email already registered" });
        return;
      }

      const hashed = await bcrypt.hash(password, 10);
      const user = await UserModel.create(name, email, hashed, address, role);

      res.status(201).json({
        id: user.id,
        name: user.name,
        email: user.email,
        address: user.address,
        role: user.role,
      });
    } catch (err) {
      res.status(500).json({ error: "Internal server error" });
    }
  }

  static async getUsers(req: AuthRequest, res: Response): Promise<void> {
    try {
      const filters = req.query as UserFilterQuery;
      const result = await UserModel.findAll(filters);
      res.json(result);
    } catch (err) {
      res.status(500).json({ error: "Internal server error" });
    }
  }

  static async getUserById(req: AuthRequest, res: Response): Promise<void> {
    try {
      const id = Number(req.params.id);
      if (isNaN(id)) {
        res.status(400).json({ error: "Invalid user ID" });
        return;
      }

      const user = await UserModel.findByIdWithRating(id);
      if (!user) {
        res.status(404).json({ error: "User not found" });
        return;
      }

      res.json(user);
    } catch (err) {
      res.status(500).json({ error: "Internal server error" });
    }
  }

  static async createStore(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { name, email, address, ownerId } = req.body;

      const store = await StoreModel.create(name, email, address, ownerId || null);
      res.status(201).json(store);
    } catch (err) {
      res.status(500).json({ error: "Internal server error" });
    }
  }

  static async getStores(req: AuthRequest, res: Response): Promise<void> {
    try {
      const filters = req.query as unknown as import("../types").StoreFilterQuery;
      const result = await StoreModel.findAll(filters);
      res.json(result);
    } catch (err) {
      res.status(500).json({ error: "Internal server error" });
    }
  }
}
