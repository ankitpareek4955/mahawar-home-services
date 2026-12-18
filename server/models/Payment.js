import mongoose from "mongoose";

const paymentSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: false,
    },
    bookingId: {
        type: String,
        unique: true,
        sparse: true,
    },
    orderId: {
        type: String,
        required: true,
        unique: true,
    },
    paymentId: {
        type: String,
        unique: true,
        sparse: true,
    },
    amount: {
        type: Number,
        required: false,
        default: 0,
    },
    currency: {
        type: String,
        required: true,
        default: "INR",
    },
    paymentMode: {
        type: String,
        enum: ["PAY_AFTER_SERVICE", "UPI_QR", "RAZORPAY"],
        default: "PAY_AFTER_SERVICE",
    },
    paymentRef: {
        type: String,
        default: "",
        trim: true,
    },
    status: {
        type: String,
        enum: [
            "Pending",
            "Confirmed",
            "Assigned",
            "Completed",
            "Cancelled",
            "SERVICE_BOOKED",
            "PROVIDER_ASSIGNED",
            "SERVICE_COMPLETED",
        ],
        default: "Pending",
    },
    method: {
        type: String,
        default: "Pay After Service (Cash / UPI on Visit)",
    },
    failureReason: {
        type: String,
    },
    serviceCategory: {
        type: String,
        default: "",
    },
    issueDescription: {
        type: String,
        default: "",
    },
    preferredDate: {
        type: String,
        default: "",
    },
    timeSlot: {
        type: String,
        default: "",
    },
    city: {
        type: String,
        default: "Kota",
    },
    state: {
        type: String,
        default: "Rajasthan",
    },
    locality: {
        type: String,
        default: "",
    },
    address: {
        type: String,
        default: "",
    },
    landmark: {
        type: String,
        default: "",
    },
    pincode: {
        type: String,
        default: "",
    },
    coordinates: {
        lat: { type: Number },
        lng: { type: Number },
    },
    items: [
        {
            serviceId: {
                type: mongoose.Schema.Types.ObjectId,
                ref: "Service",
                required: false,
            },
            image: String,
            title: String,
            quantity: Number,
            price: Number,
            total: Number,
        },
    ],
    summary: {
        subtotal: { type: Number, default: 0 },
        tax: { type: Number, default: 0 },
        total: { type: Number, default: 0 },
        itemCount: { type: Number, default: 0 },
    },
    customerDetails: {
        name: String,
        email: String,
        phone: String,
    },
    attempts: {
        type: Number,
    },
    lastAttemptAt: {
        type: Date,
        default: Date.now,
    },
    createdAt: {
        type: Date,
        default: Date.now,
    },
    updatedAt: {
        type: Date,
        default: Date.now,
    },
});

paymentSchema.pre("save", function (next) {
    this.updatedAt = new Date();
    next();
});

const Payment = mongoose.model("Payment", paymentSchema);

export default Payment;
