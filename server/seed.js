import mongoose from "mongoose";
import dotenv from "dotenv";
import dns from "dns";
import Service from "./models/Service.js";
import ServiceDetail from "./models/ServiceDetail.js";
import User from "./models/User.js";
import { servicesData } from "./data/servicesData.js";
import { servicesDetailsData } from "./data/servicesDetailsData.js";
import { normalizeIndianPhone } from "./config/siteConfig.js";

dotenv.config();

const MONGO_URI =
    process.env.MONGO_URI ||
    process.env.MONGODB_URI ||
    "mongodb://localhost:27017/mahawar_home_services";

if (MONGO_URI.startsWith("mongodb+srv://")) {
    try {
        dns.setServers(["8.8.8.8", "1.1.1.1"]);
    } catch {
        // Ignore if environment manages DNS
    }
}

async function seedDatabase() {
    try {
        await mongoose.connect(MONGO_URI);
        console.log("Connected to MongoDB for seeding...");

        // 1. Seed Services
        await Service.deleteMany({});
        const insertedServices = await Service.insertMany(
            servicesData.map((s, idx) => ({ ...s, order: idx }))
        );
        console.log(`Seeded ${insertedServices.length} Kota home service categories.`);

        // 2. Seed ServiceDetails
        await ServiceDetail.deleteMany({});
        for (const [serviceName, details] of Object.entries(servicesDetailsData)) {
            const processedSubcategories = new Map();

            for (const [subCatName, subCatDetails] of Object.entries(
                details.subcategories || {}
            )) {
                const processedSubCategory = {
                    image: subCatDetails.image || "",
                };

                if (subCatDetails.serviceTypes) {
                    processedSubCategory.serviceTypes = new Map();
                    for (const [typeName, typeDetails] of Object.entries(
                        subCatDetails.serviceTypes
                    )) {
                        processedSubCategory.serviceTypes.set(typeName, {
                            image: typeDetails.image || "",
                            categories: typeDetails.categories || [],
                        });
                    }
                }

                if (subCatDetails.categories) {
                    processedSubCategory.categories = subCatDetails.categories;
                }

                processedSubcategories.set(subCatName, processedSubCategory);
            }

            const serviceDetail = new ServiceDetail({
                serviceName,
                subcategories: processedSubcategories,
            });
            await serviceDetail.save();
            console.log(`Seeded service details for: ${serviceName}`);
        }

        // 3. Optionally seed initial Owner/Admin login via environment variables
        const adminEmail = process.env.SEED_ADMIN_EMAIL?.trim().toLowerCase();
        const adminPhone = process.env.SEED_ADMIN_PHONE
            ? normalizeIndianPhone(process.env.SEED_ADMIN_PHONE)
            : "";
        const adminPassword = process.env.SEED_ADMIN_PASSWORD;

        if (adminEmail && adminPhone && adminPassword) {
            const existingAdmin = await User.findOne({
                $or: [{ email: adminEmail }, { phone: adminPhone }],
            });

            if (!existingAdmin) {
                const adminUser = new User({
                    first_name: process.env.SEED_ADMIN_FIRST_NAME || "Ajay",
                    last_name: process.env.SEED_ADMIN_LAST_NAME || "Mahawar",
                    email: adminEmail,
                    phone: adminPhone,
                    password: adminPassword,
                    role: "admin",
                });
                await adminUser.save();
                console.log(`Created admin user (${adminEmail}) from environment variables.`);
            } else {
                existingAdmin.email = adminEmail;
                existingAdmin.phone = adminPhone;
                existingAdmin.role = "admin";
                existingAdmin.password = adminPassword;
                await existingAdmin.save();
                console.log(`Updated existing admin user (${adminEmail}) email, role & password.`);
            }
        } else {
            console.log(
                "Skipped admin user creation (set SEED_ADMIN_EMAIL, SEED_ADMIN_PHONE, SEED_ADMIN_PASSWORD in .env to seed an admin account)."
            );
        }

        console.log("Database seeding completed successfully.");
    } catch (error) {
        console.error("Error seeding database:", error);
        process.exitCode = 1;
    } finally {
        await mongoose.disconnect();
    }
}

seedDatabase();
