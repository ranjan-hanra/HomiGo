
const { BookingModel } = require("../model/BookingMdel");
const ProviderModel = require("../model/ProviderModel");

const OFFER_DURATION_MS = 2 * 60 * 1000;

const normalizeCategory = (category) =>
    String(category || "").trim().toLowerCase();

const dispatchBooking = async (bookingId) => {
    try {
        let booking = await BookingModel.findById(bookingId)
            .populate("service", "name category");

        if (!booking || booking.provider) return null;

        if (["cancelled", "completed", "in_progress"].includes(booking.status)) {
            return null;
        }

        if (booking.assignmentStatus === "assigned") return null;

        // If an existing offer has expired, release it and exclude
        // the previous provider from the next attempt.
        if (
            booking.assignmentStatus === "offered" &&
            booking.offerExpiresAt &&
            booking.offerExpiresAt <= new Date()
        ) {
            const previousProvider = booking.offeredProvider;

            const expiryUpdate = {
                $set: {
                    assignmentStatus: "searching",
                    offeredProvider: null,
                    offerExpiresAt: null
                }
            };

            if (previousProvider) {
                expiryUpdate.$addToSet = {
                    rejectedProviders: previousProvider
                };
            }

            const released = await BookingModel.findOneAndUpdate(
                {
                    _id: bookingId,
                    assignmentStatus: "offered",
                    offeredProvider: previousProvider,
                    offerExpiresAt: { $lte: new Date() },
                    provider: null
                },
                expiryUpdate,
                { new: true }
            );

            if (!released) return null;
        } else if (booking.assignmentStatus === "offered") {
            // Another provider already has a valid offer.
            return null;
        }

        booking = await BookingModel.findById(bookingId)
            .populate("service", "name category");

        if (!booking || booking.provider) return null;

        const serviceCategory = normalizeCategory(
            booking.service?.category
        );

        if (!serviceCategory) {
            await BookingModel.findOneAndUpdate(
                {
                    _id: bookingId,
                    provider: null,
                    assignmentStatus: { $in: ["searching", "unassigned"] }
                },
                {
                    $set: { assignmentStatus: "unassigned" }
                }
            );

            return null;
        }

        const rejectedIds = (booking.rejectedProviders || [])
            .map(id => id.toString());

        const providers = await ProviderModel.find({
            isVerified: true,
            isAvailable: true
        }).select("_id categories");

        const eligibleProviders = providers.filter(provider => {
            const id = provider._id.toString();

            const matchesCategory = (provider.categories || [])
                .some(category =>
                    normalizeCategory(category) === serviceCategory
                );

            return matchesCategory && !rejectedIds.includes(id);
        });

        if (eligibleProviders.length === 0) {
            await BookingModel.findOneAndUpdate(
                {
                    _id: bookingId,
                    provider: null,
                    assignmentStatus: { $in: ["searching", "unassigned"] }
                },
                {
                    $set: {
                        assignmentStatus: "unassigned",
                        offeredProvider: null,
                        offerExpiresAt: null
                    }
                }
            );

            return null;
        }

        // Count active bookings for eligible providers.
        const providerIds = eligibleProviders.map(p => p._id);

        const workload = await BookingModel.aggregate([
            {
                $match: {
                    provider: { $in: providerIds },
                    assignmentStatus: "assigned",
                    status: { $in: ["accepted", "in_progress"] }
                }
            },
            {
                $group: {
                    _id: "$provider",
                    activeCount: { $sum: 1 }
                }
            }
        ]);

        const workloadMap = new Map(
            workload.map(item => [
                item._id.toString(),
                item.activeCount
            ])
        );

        eligibleProviders.sort((a, b) => {
            const aCount = workloadMap.get(a._id.toString()) || 0;
            const bCount = workloadMap.get(b._id.toString()) || 0;

            return aCount - bCount;
        });

        const selectedProvider = eligibleProviders[0];
        const expiresAt = new Date(Date.now() + OFFER_DURATION_MS);

        // Atomic offer creation. Only one request can create the offer.
        const offeredBooking = await BookingModel.findOneAndUpdate(
            {
                _id: bookingId,
                provider: null,
                status: "pending",
                assignmentStatus: { $in: ["searching", "unassigned"] }
            },
            {
                $set: {
                    assignmentStatus: "offered",
                    offeredProvider: selectedProvider._id,
                    offerExpiresAt: expiresAt
                }
            },
            {
                new: true
            }
        );

        return offeredBooking;

    } catch (error) {
        console.error("Dispatch Booking Error:", error);
        throw error;
    }
};


// Process expired offers and bookings waiting for a provider.
// Called whenever a provider checks for new offers.
const processDispatchQueue = async () => {
    const expiredOffers = await BookingModel.find({
        assignmentStatus: "offered",
        offerExpiresAt: { $lte: new Date() },
        provider: null,
        status: "pending"
    }).select("_id").limit(50);

    for (const booking of expiredOffers) {
        await dispatchBooking(booking._id);
    }

    const waitingBookings = await BookingModel.find({
        assignmentStatus: { $in: ["searching", "unassigned"] },
        provider: null,
        status: "pending"
    }).select("_id").sort({ createdAt: 1 }).limit(50);

    for (const booking of waitingBookings) {
        await dispatchBooking(booking._id);
    }
};

module.exports = {
    dispatchBooking,
    processDispatchQueue,
    normalizeCategory
};
