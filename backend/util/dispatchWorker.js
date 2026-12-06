
const { processDispatchQueue } = require("./bookingDispatch");

const DISPATCH_INTERVAL = 15 * 1000; // 15 seconds

let isProcessing = false;

const runDispatchCycle = async () => {

    // Prevent overlapping dispatch cycles.
    if (isProcessing) {
        return;
    }

    isProcessing = true;

    try {
        await processDispatchQueue();

        // console.log("[Dispatch Worker] Queue processed successfully");

    } catch (error) {
        console.error("[Dispatch Worker] Error:", error.message);

    } finally {
        isProcessing = false;
    }
};

const startDispatchWorker = () => {

    console.log("[Dispatch Worker] Started");

    // Process waiting bookings immediately.
    runDispatchCycle();

    // Continue processing every 15 seconds.
    const interval = setInterval(
        runDispatchCycle,
        DISPATCH_INTERVAL
    );

    return interval;
};

module.exports = { startDispatchWorker };
