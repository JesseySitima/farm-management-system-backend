import { Router, Request, Response } from "express";
import {
  createSpecies,
  getSpecies,
  getSpeciesById,
  updateSpecies,
  deleteSpecies,
} from "../services/species.service.js";

const router = Router();

// Express 5 route parameter helper
const getParamId = (req: Request): string => {
  const id = req.params.id;

  return Array.isArray(id) ? id[0] : id;
};

// CREATE SPECIES
router.post("/", async (req: Request, res: Response) => {
  try {
    const species = await createSpecies(req.body);

    return res.status(201).json({
      success: true,
      message: "Species created successfully",
      data: species,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Failed to create species",
    });
  }
});

// GET ALL SPECIES
router.get("/", async (_req: Request, res: Response) => {
  try {
    const species = await getSpecies();

    return res.status(200).json({
      success: true,
      message: "Species retrieved successfully",
      data: species,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Failed to retrieve species",
    });
  }
});

// GET SPECIES BY ID
router.get("/:id", async (req: Request, res: Response) => {
  try {
    const id = getParamId(req);
    const species = await getSpeciesById(id);

    if (!species) {
      return res.status(404).json({
        success: false,
        message: "Species not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Species retrieved successfully",
      data: species,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Failed to retrieve species",
    });
  }
});

// UPDATE SPECIES
router.put("/:id", async (req: Request, res: Response) => {
  try {
    const id = getParamId(req);
    const species = await updateSpecies(id, req.body);

    if (!species) {
      return res.status(404).json({
        success: false,
        message: "Species not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Species updated successfully",
      data: species,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Failed to update species",
    });
  }
});

// DELETE SPECIES
router.delete("/:id", async (req: Request, res: Response) => {
  try {
    const id = getParamId(req);
    const species = await deleteSpecies(id);

    if (!species) {
      return res.status(404).json({
        success: false,
        message: "Species not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Species deleted successfully",
      data: species,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Failed to delete species",
    });
  }
});

export default router;