const express = require("express");

const router = express.Router();

const {
    providerLogin,getProviderProfile,providerLogout,updateProviderPhone,
    changeProviderPassword
} = require("../Controllers/ProviderAuthController");

const providerAuthMiddleware = require("../Middlewares/ProviderAuthMiddleware");


router.post(
    "/login",
    providerLogin
);
router.post("/logout", providerLogout);

router.get(
    "/me",
    providerAuthMiddleware,
    getProviderProfile
);

router.put(
    "/update-phone",
    providerAuthMiddleware,
    updateProviderPhone
);

router.put(
    "/change-password",
    providerAuthMiddleware,
    changeProviderPassword
);

module.exports = router;