const crypto = require("crypto");

const generateOTP = () => {
    return crypto.randomInt(100000, 1000000).toString();
};

const hashOTP = (otp) => {
    return crypto
        .createHmac("sha256", process.env.OTP_SECRET)
        .update(otp)
        .digest("hex");
};

const verifyOTP = (otp, hashedOTP) => {
    const enteredHash = Buffer.from(hashOTP(otp), "hex");
    const storedHash = Buffer.from(hashedOTP, "hex");

    return (
        enteredHash.length === storedHash.length &&
        crypto.timingSafeEqual(enteredHash, storedHash)
    );
};
const calculateOtpExpiry = (bookingDate, bookingTime) => {
    const date = new Date(bookingDate);

    const match = bookingTime.match(
        /^(\d{1,2}):(\d{2})\s*(AM|PM)$/i
    );

    if (!match || isNaN(date.getTime())) {
        throw new Error("Invalid booking date or time");
    }

    let hours = Number(match[1]);
    const minutes = Number(match[2]);
    const period = match[3].toUpperCase();

    if (hours < 1 || hours > 12 || minutes < 0 || minutes > 59) {
        throw new Error("Invalid booking time");
    }

    if (period === "PM" && hours !== 12) hours += 12;
    if (period === "AM" && hours === 12) hours = 0;

    // Set the scheduled booking time
    date.setHours(hours, minutes, 0, 0);

    // Add 4 hours
    date.setTime(date.getTime() + 4 * 60 * 60 * 1000);

    return date;
};
const encryptOTP = (otp) => {
    const key = crypto
        .createHash("sha256")
        .update(process.env.OTP_SECRET)
        .digest();

    const iv = crypto.randomBytes(12);

    const cipher = crypto.createCipheriv("aes-256-gcm", key, iv);

    const encrypted = Buffer.concat([
        cipher.update(otp, "utf8"),
        cipher.final()
    ]);

    const authTag = cipher.getAuthTag();

    return [
        iv.toString("hex"),
        authTag.toString("hex"),
        encrypted.toString("hex")
    ].join(":");
};

const decryptOTP = (encryptedOTP) => {
    const [ivHex, authTagHex, encryptedHex] = encryptedOTP.split(":");

    const key = crypto
        .createHash("sha256")
        .update(process.env.OTP_SECRET)
        .digest();

    const decipher = crypto.createDecipheriv(
        "aes-256-gcm",
        key,
        Buffer.from(ivHex, "hex")
    );

    decipher.setAuthTag(Buffer.from(authTagHex, "hex"));

    return Buffer.concat([
        decipher.update(Buffer.from(encryptedHex, "hex")),
        decipher.final()
    ]).toString("utf8");
};
module.exports = {
    generateOTP,
    hashOTP,
    verifyOTP,
    calculateOtpExpiry,decryptOTP,encryptOTP
};