import express from "express";
import multer from "multer";
import path from "path";
import fs from "fs";
import Service from "../models/Service.js";
import { authenticateAdmin } from "../middleware/auth.js";

const router = express.Router();

router.use(authenticateAdmin);

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, "public/assets/services/");
    },
    filename: (req, file, cb) => {
        cb(null, `service-${Date.now()}${path.extname(file.originalname)}`);
    },
});

const upload = multer({
    storage,
    fileFilter: (req, file, cb) => {
        const ext = path.extname(file.originalname).toLowerCase();
        if (
            ext === ".svg" ||
            ext === ".png" ||
            ext === ".jpg" ||
            ext === ".jpeg" ||
            ext === ".webp"
        ) {
            cb(null, true);
        } else {
            cb(new Error("Only images are allowed"));
        }
    },
    limits: {
        fileSize: 5 * 1024 * 1024,
    },
});

// Get all services (including unavailable for admin)
router.get("/", async (req, res) => {
    try {
        const services = await Service.find().sort({ order: 1 });
        res.json(services);
    } catch (error) {
        res.status(500).json({
            message: "Error fetching services",
            error: error.message,
        });
    }
});

// Create a new service
router.post("/", upload.single("serviceImage"), async (req, res) => {
    try {
        const {
            serviceName,
            serviceNameHi = "",
            description = "",
            startingCharge = null,
            isAvailable = true,
            order,
        } = req.body;

        const serviceImage = req.file
            ? `assets/services/${req.file.filename}`
            : "assets/services/Electrician.svg";

        const newService = new Service({
            serviceName,
            serviceNameHi,
            description,
            startingCharge:
                startingCharge !== null && startingCharge !== ""
                    ? Number(startingCharge)
                    : null,
            isAvailable: isAvailable === "false" ? false : Boolean(isAvailable),
            serviceImage,
            order: order !== undefined ? Number(order) : (await Service.countDocuments()) + 1,
        });

        const savedService = await newService.save();
        res.status(201).json(savedService);
    } catch (error) {
        res.status(400).json({
            message: "Error creating service",
            error: error.message,
        });
    }
});

// Update a service (name, charge, description, availability, order, optional image)
router.put("/:id", upload.single("serviceImage"), async (req, res) => {
    try {
        const { id } = req.params;
        const {
            serviceName,
            serviceNameHi,
            description,
            startingCharge,
            isAvailable,
            order,
        } = req.body;

        const updateData = {};
        if (serviceName !== undefined) updateData.serviceName = serviceName;
        if (serviceNameHi !== undefined) updateData.serviceNameHi = serviceNameHi;
        if (description !== undefined) updateData.description = description;
        if (startingCharge !== undefined && startingCharge !== "") {
            updateData.startingCharge = Number(startingCharge);
        }
        if (isAvailable !== undefined) {
            updateData.isAvailable =
                isAvailable === "false" || isAvailable === false ? false : true;
        }
        if (order !== undefined && order !== "") {
            updateData.order = Number(order);
        }
        if (req.file) {
            updateData.serviceImage = `assets/services/${req.file.filename}`;
        }

        const updatedService = await Service.findByIdAndUpdate(id, updateData, {
            new: true,
        });

        if (!updatedService) {
            return res.status(404).json({ message: "Service not found" });
        }

        res.json(updatedService);
    } catch (error) {
        res.status(400).json({
            message: "Error updating service",
            error: error.message,
        });
    }
});

// Quick toggle service availability
router.patch("/:id/toggle", async (req, res) => {
    try {
        const service = await Service.findById(req.params.id);
        if (!service) {
            return res.status(404).json({ message: "Service not found" });
        }
        service.isAvailable = !service.isAvailable;
        await service.save();
        res.json(service);
    } catch (error) {
        res.status(500).json({
            message: "Error toggling service availability",
            error: error.message,
        });
    }
});

// Delete a service
router.delete("/:id", async (req, res) => {
    try {
        const { id } = req.params;
        const service = await Service.findById(id);

        if (!service) {
            return res.status(404).json({ message: "Service not found" });
        }

        if (service.serviceImage && service.serviceImage.startsWith("assets/services/service-")) {
            const imagePath = path.join(process.cwd(), "public", service.serviceImage);
            if (fs.existsSync(imagePath)) {
                fs.unlinkSync(imagePath);
            }
        }

        const deletedService = await Service.findByIdAndDelete(id);
        res.json({ message: "Service deleted successfully", deletedService });
    } catch (error) {
        res.status(500).json({
            message: "Error deleting service",
            error: error.message,
        });
    }
});

export default router;
