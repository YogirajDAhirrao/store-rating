import { Response } from "express";
import { AuthRequest } from "../types";
import { StoreModel } from "../models/store.model";
import { RatingModel } from "../models/rating.model";

export class StoreOwnerController {
  static async getDashboard(req: AuthRequest, res: Response): Promise<void> {
    try {
      const ownerId = req.user!.id;

      const [ratings, averageRating, stores] = await Promise.all([
        RatingModel.findByStoreOwner(ownerId),
        RatingModel.getAverageForOwner(ownerId),
        StoreModel.findByOwnerId(ownerId),
      ]);

      res.json({ stores, ratings, averageRating });
    } catch (err) {
      res.status(500).json({ error: "Internal server error" });
    }
  }
}
