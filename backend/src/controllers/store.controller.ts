import { Response } from "express";
import { AuthRequest, StoreFilterQuery } from "../types";
import { StoreModel } from "../models/store.model";
import { RatingModel } from "../models/rating.model";

export class StoreController {
  static async getStores(req: AuthRequest, res: Response): Promise<void> {
    try {
      const userId = req.user!.id;
      const filters = req.query as StoreFilterQuery;
      const result = await StoreModel.findAllForUser(userId, filters);
      res.json(result);
    } catch (err) {
      res.status(500).json({ error: "Internal server error" });
    }
  }

  static async submitRating(req: AuthRequest, res: Response): Promise<void> {
    try {
      const userId = req.user!.id;
      const storeId = Number(req.params.id);
      const { rating } = req.body;

      if (isNaN(storeId)) {
        res.status(400).json({ error: "Invalid store ID" });
        return;
      }

      const store = await StoreModel.findById(storeId);
      if (!store) {
        res.status(404).json({ error: "Store not found" });
        return;
      }

      const result = await RatingModel.upsert(userId, storeId, rating);
      res.json(result);
    } catch (err) {
      res.status(500).json({ error: "Internal server error" });
    }
  }
}
