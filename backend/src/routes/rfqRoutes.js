import express from "express";
import {
  createRFQ,
  getAllRFQs,
  getRFQDetails,
} from "../controllers/rfqController.js";

const router = express.Router();

router.post("/", createRFQ);
router.get("/", getAllRFQs);
router.get("/:id", getRFQDetails);

export default router;
