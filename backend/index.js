require('dotenv').config();

const express = require("express");
const mongoose = require('mongoose');
const bodyParser = require('body-parser');
const cors = require("cors");
const cookieParser = require("cookie-parser")

const authRoute = require("./Routes/AuthRoute")
const UserRoute = require("./Routes/UserRoute");
const providerAuthRoutes = require("./Routes/ProviderAuthRoutes");
const providerDashboardRoutes =
    require("./Routes/ProviderDashboardRoutes");
const providerBookingRoutes = require("./Routes/ProviderBookingRoutes");
const providerAvailabilityRoutes = require("./Routes/ProviderAvailabilityRoutes");
const adminAuthRoutes = require("./Routes/AdminAuthRoutes");
const adminDashboardRoutes = require("./Routes/AdminDashboardRoutes");
const providerApplicationRoutes = require("./Routes/ProviderApplicationRoutes");
const adminProviderApplicationRoutes =
    require("./Routes/AdminProviderApplicationRoutes");


const { startDispatchWorker } = require("./util/dispatchWorker");
const adminBookingRoutes = require("./Routes/AdminBookingRoutes");


const verifyToken = require("./Middlewares/AuthMiddlewares");

const { ServicesModel } = require('./model/ServicesModel')
const { BookingModel } = require('./model/BookingMdel')
const ProviderModel = require("./model/ProviderModel");
const { dispatchBooking } = require("./util/bookingDispatch");
const adminCustomerRoutes = require("./Routes/AdminCustomerRoutes");
const adminProviderRoutes = require("./Routes/AdminProviderRoutes");
const adminServiceRoutes = require("./Routes/AdminServiceRoutes");
const reviewRoutes = require("./Routes/ReviewRoutes");

const {
    generateOTP,
    hashOTP,
    calculateOtpExpiry,
    encryptOTP,
    decryptOTP
} = require("./util/otp");

const PORT = process.env.PORT || 3002
const uri = process.env.MONGO_URI;

const app = express();

app.use(
    cors({
        origin: process.env.VITE_APP_URL,
        credentials: true,
    })
);
app.use(bodyParser.json());
app.use(cookieParser());

mongoose
    .connect(uri)
    .then(() => {
        console.log("DB connected");

        // Start automatic provider dispatch.
        startDispatchWorker();

        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });
    })
    .catch((error) => {
        console.error("MongoDB connection failed:", error);
    });

// app.get('/services',async(req,res)=>{
//     let tempServices = [

//     {
//         name: "AC Repair & Service",
//         category: "AC Repair",
//         price: 299,
//         rating: 4.8,
//         reviews: 120,
//         image: "https://res.cloudinary.com/dldun2chs/image/upload/v1787804568/ac-repair.avif"
//     },

//     {
//         name: "AC Installation",
//         category: "AC Repair",
//         price: 499,
//         rating: 4.2,
//         reviews: 95,
//         image: "https://res.cloudinary.com/dldun2chs/image/upload/v1787804567/ac-installation.webp"
//     },

//     {
//         name: "AC Gas Refilling",
//         category: "AC Repair",
//         price: 449,
//         rating: 3.8,
//         reviews: 86,
//         image: "https://res.cloudinary.com/dldun2chs/image/upload/v1787804567/ac-gas.webp"
//     },

//     {
//         name: "AC Deep Cleaning",
//         category: "AC Repair",
//         price: 399,
//         rating: 4.1,
//         reviews: 74,
//         image:"https://res.cloudinary.com/dldun2chs/image/upload/v1787804566/ac-cleaning.webp"
//     },

//     {
//         name: "AC Annual Maintenance",
//         category: "AC Repair",
//         price: 599,
//         rating: 4.9,
//         reviews: 63,
//         image: "https://res.cloudinary.com/dldun2chs/image/upload/v1787804568/ac-maintenance.webp"
//     },

//     {
//         name: "AC Duct Cleaning",
//         category: "AC Repair",
//         price: 499,
//         rating: 3.6,
//         reviews: 58,
//         image:"https://res.cloudinary.com/dldun2chs/image/upload/v1787804567/ac-duct.jpg"
//     },


//     {
//         name: "Full Home Cleaning",
//         category: "Cleaning",
//         price: 799,
//         rating: 4.5,
//         reviews: 112,
//         image: "https://res.cloudinary.com/dldun2chs/image/upload/v1787804569/home-cleaning.avif"
//     },

//     {
//         name: "Bathroom Cleaning",
//         category: "Cleaning",
//         price: 399,
//         rating: 3.9,
//         reviews: 91,
//         image: "https://res.cloudinary.com/dldun2chs/image/upload/v1787804568/bathroom-cleaning.jpg"
//     },


//     {
//         name: "Women's Haircut",
//         category: "Salon",
//         price: 299,
//         rating: 4.7,
//         reviews: 145,
//         image:"https://res.cloudinary.com/dldun2chs/image/upload/v1787804568/haircut.avif"
//     },

//     {
//         name: "Hair Spa",
//         category: "Salon",
//         price: 599,
//         rating: 4.3,
//         reviews: 87,
//         image: "https://res.cloudinary.com/dldun2chs/image/upload/v1787804569/hair-spa.avif"
//     },


//     {
//         name: "Electrician Service",
//         category: "Electrician",
//         price: 199,
//         rating: 3.7,
//         reviews: 72,
//         image: "https://res.cloudinary.com/dldun2chs/image/upload/v1787804568/electrician.avif"
//     },


//     {
//         name: "Plumbing Service",
//         category: "Plumbing",
//         price: 249,
//         rating: 4.0,
//         reviews: 64,
//         image: "https://res.cloudinary.com/dldun2chs/image/upload/v1787804570/plumbing.jpg"
//     },


//     {
//         name: "Home Painting",
//         category: "Painting",
//         price: 999,
//         rating: 3.5,
//         reviews: 43,
//         image: "https://res.cloudinary.com/dldun2chs/image/upload/v1787804569/painting.jpg"
//     },


//     {
//         name: "Washing Machine Repair",
//         category: "Appliance Repair",
//         price: 349,
//         rating: 4.4,
//         reviews: 55,
//         image: "https://res.cloudinary.com/dldun2chs/image/upload/v1787804570/washing-machine.webp"
//     },


//     {
//         name: "Pest Control Service",
//         category: "Pest Control",
//         price: 699,
//         rating: 3.9,
//         reviews: 48,
//         image: "https://res.cloudinary.com/dldun2chs/image/upload/v1787804569/pest-control.jpg"
//     }

//     ];

//     tempServices.forEach((item)=>{
//         let newService = new ServicesModel({
//             name: item.name ,
//             category: item.category,
//             price: item.price,
//             rating: item.rating,
//             reviews: item.reviews,
//             image: item.image,
//         });
//         newService.save();
//     })
//     res.send("Done!")
// });

app.get('/allservices', async (req, res) => {
    try {
        const allServices = await ServicesModel.find({
            isActive: { $ne: false }
        });

        res.status(200).json(allServices);

    } catch (error) {
        console.error("Fetch Services Error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to fetch services"
        });
    }
});




app.post("/newbooking", verifyToken, async (req, res) => {
    try {
        const service = await ServicesModel.findById(req.body.service);

        if (!service) {
            return res.status(404).json({
                success: false,
                message: "Selected service not found"
            });
        }

        const serviceCategory = String(service.category || "")
            .trim()
            .toLowerCase();

        if (!serviceCategory) {
            return res.status(400).json({
                success: false,
                message: "This service does not have a valid category"
            });
        }

        const quantity = Math.max(1, Number(req.body.quantity) || 1);

        if (!Number.isFinite(quantity)) {
            return res.status(400).json({
                success: false,
                message: "Invalid service quantity"
            });
        }
        if (service.isActive === false) {
            return res.status(400).json({
                success: false,
                message: "This service is currently unavailable"
            });
        }
        // Create the booking without assigning a provider.
        // Dispatch will offer it to an eligible provider.
        const newBooking = new BookingModel({
            user: req.userId,

            service: service._id,
            provider: null,

            serviceName: service.name,
            bookingTime: req.body.bookingTime,
            bookingDate: req.body.bookingDate,

            quantity,
            price: req.body.price,
            totalAmount: req.body.totalAmount,

            phoneNo: req.body.phoneNo,
            address: req.body.address,

            status: "pending",
            assignmentStatus: "searching",

            offeredProvider: null,
            offerExpiresAt: null,
            rejectedProviders: [],

            paymentStatus: req.body.paymentStatus || "pending",

            // OTP is generated only after a provider accepts.
            startOtpHash: null,
            startOtpEncrypted: null,
            startOtpExpiresAt: null,
            startOtpVerified: false,

            completionOtpHash: null,
            completionOtpEncrypted: null,
            completionOtpExpiresAt: null,
            completionOtpVerified: false
        });

        await newBooking.save();

        // Immediately attempt to offer this booking.
        await dispatchBooking(newBooking._id);

        const updatedBooking = await BookingModel.findById(newBooking._id);

        return res.status(201).json({
            success: true,
            message: updatedBooking.assignmentStatus === "offered"
                ? "Booking created. An offer has been sent to an eligible provider."
                : "Booking created. We are searching for an available provider.",

            booking: updatedBooking
        });

    } catch (error) {
        console.error("New Booking Error:", error);

        return res.status(500).json({
            success: false,
            message: "Error creating booking",
            error: error.message
        });
    }
});




app.patch("/cancelbooking/:bookingId", verifyToken, async (req, res) => {
    try {
        const { bookingId } = req.params;

        // Find only a booking belonging to the logged-in customer.
        const existingBooking = await BookingModel.findOne({
            _id: bookingId,
            user: req.userId
        });

        if (!existingBooking) {
            return res.status(404).json({
                success: false,
                message: "Booking not found"
            });
        }

        // Cancellation is allowed only before service starts.
        if (!["pending", "accepted"].includes(existingBooking.status)) {
            return res.status(400).json({
                success: false,
                message: `Booking cannot be cancelled because its status is ${existingBooking.status}`
            });
        }

        // Preserve whether a provider was already assigned.
        const assignmentStatus = existingBooking.provider
            ? "assigned"
            : "unassigned";

        // Atomic update prevents cancellation if service starts
        // between the initial check and this database operation.
        const cancelledBooking = await BookingModel.findOneAndUpdate(
            {
                _id: bookingId,
                user: req.userId,
                status: { $in: ["pending", "accepted"] }
            },
            {
                $set: {
                    status: "cancelled",
                    assignmentStatus,

                    // Invalidate any active provider offer.
                    offeredProvider: null,
                    offerExpiresAt: null,

                    // Invalidate any outstanding service OTPs.
                    startOtpHash: null,
                    startOtpEncrypted: null,
                    startOtpExpiresAt: null,
                    startOtpVerified: false,

                    completionOtpHash: null,
                    completionOtpEncrypted: null,
                    completionOtpExpiresAt: null,
                    completionOtpVerified: false
                }
            },
            { new: true }
        );

        if (!cancelledBooking) {
            return res.status(409).json({
                success: false,
                message: "Booking status changed. Please refresh and try again."
            });
        }

        return res.status(200).json({
            success: true,
            message: "Booking cancelled successfully",
            booking: cancelledBooking
        });

    } catch (error) {
        console.error("Cancel Booking Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to cancel booking",
            error: error.message
        });
    }
});



app.get("/mybookings", verifyToken, async (req, res) => {
    try {
        const bookings = await BookingModel.find({
            user: req.userId
        })
            .populate("service", "name")
            .sort({ createdAt: -1 });

        const bookingsWithProvider = await Promise.all(
            bookings.map(async (booking) => {
                const bookingData = booking.toObject();

                // Fetch provider information
                let provider = null;

                if (booking.provider) {
                    provider = await ProviderModel.findById(
                        booking.provider
                    ).select("name phoneNo");
                }

                bookingData.provider = provider
                    ? {
                        name: provider.name,
                        phoneNo: provider.phoneNo
                    }
                    : null;

                // ---------------------------------
                // START SERVICE OTP
                // ---------------------------------

                const isStartOtpValid =
                    booking.status === "accepted" &&
                    booking.startOtpEncrypted &&
                    booking.startOtpExpiresAt &&
                    new Date(booking.startOtpExpiresAt) > new Date() &&
                    !booking.startOtpVerified;

                bookingData.startOTP = isStartOtpValid
                    ? decryptOTP(booking.startOtpEncrypted)
                    : null;

                // ---------------------------------
                // COMPLETION OTP
                // ---------------------------------

                const isCompletionOtpValid =
                    booking.status === "in_progress" &&
                    booking.completionOtpEncrypted &&
                    booking.completionOtpExpiresAt &&
                    new Date(booking.completionOtpExpiresAt) > new Date() &&
                    !booking.completionOtpVerified;

                bookingData.completionOTP = isCompletionOtpValid
                    ? decryptOTP(booking.completionOtpEncrypted)
                    : null;

                // Never expose internal OTP fields
                delete bookingData.startOtpHash;
                delete bookingData.startOtpEncrypted;
                delete bookingData.startOtpExpiresAt;

                delete bookingData.completionOtpHash;
                delete bookingData.completionOtpEncrypted;
                delete bookingData.completionOtpExpiresAt;

                return bookingData;
            })
        );

        return res.status(200).json({
            success: true,
            bookings: bookingsWithProvider
        });

    } catch (error) {
        console.error("Get My Bookings Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch bookings",
            error: error.message
        });
    }
});



app.post("/logout", (req, res) => {
    res.clearCookie("token", {
        httpOnly: true,
        secure: true,
        sameSite: "none",
        path: "/"
    });

    res.json({
        success: true,
        message: "Logged out successfully"
    });
});


app.use("/", authRoute);
app.use("/", UserRoute);
app.use(
    "/api/provider",
    providerAuthRoutes
);

app.use(
    "/api/provider/dashboard",
    providerDashboardRoutes
);

app.use(
    "/api/provider/bookings",
    providerBookingRoutes
);
app.use(
    "/api/provider/availability",
    providerAvailabilityRoutes
);

app.use(
    "/api/admin",
    adminAuthRoutes
);

app.use("/api/admin/dashboard", adminDashboardRoutes);
app.use(
    "/api/admin",
    adminAuthRoutes
);

app.use(
    "/api/admin/dashboard",
    adminDashboardRoutes
);

app.use(
    "/api/admin/bookings",
    adminBookingRoutes
);
app.use("/api/admin/customers", adminCustomerRoutes);
app.use("/api/provider-applications", providerApplicationRoutes);
app.use(
    "/api/admin/provider-applications",
    adminProviderApplicationRoutes
);
app.use("/api/admin/providers", adminProviderRoutes);
app.use(
    "/api/admin/services",
    adminServiceRoutes
);
app.use("/api/reviews", reviewRoutes);