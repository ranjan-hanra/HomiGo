
const express = require("express");
const router = express.Router();

const {
    submitProviderApplication
} = require("../Controllers/ProviderApplicationController");

// Public application submission
router.post("/submit", submitProviderApplication);

module.exports = router;
