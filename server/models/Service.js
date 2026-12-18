import mongoose from "mongoose";

const serviceDetailSchema = new mongoose.Schema({
    title: String,
    price: Number,
    description: String,
    image: String,
    time: String,
    MRP: String,
    category: String,
    type: String,
});

const ServiceSchema = new mongoose.Schema({
    serviceName: {
        type: String,
        required: true,
        trim: true,
    },
    serviceNameHi: {
        type: String,
        default: "",
        trim: true,
    },
    description: {
        type: String,
        default: "",
        trim: true,
    },
    startingCharge: {
        type: Number,
        default: null,
        min: 0,
    },
    isAvailable: {
        type: Boolean,
        default: true,
    },
    serviceImage: {
        type: String,
        default: "",
    },
    order: {
        type: Number,
        required: true,
        default: 0,
    },
    subcategories: {
        type: Map,
        of: {
            image: String,
            serviceTypes: {
                type: Map,
                of: {
                    image: String,
                    categories: [
                        {
                            name: String,
                            categoryImage: String,
                            services: [serviceDetailSchema],
                        },
                    ],
                },
            },
            categories: [
                {
                    name: String,
                    categoryImage: String,
                    services: [serviceDetailSchema],
                },
            ],
        },
    },
});

export default mongoose.model("Service", ServiceSchema);
