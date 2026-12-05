
const { model } = require("mongoose");

const {
    ProviderApplicationSchema
} = require("../schemas/ProviderApplicationSchema");

const ProviderApplicationModel = model(
    "ProviderApplication",
    ProviderApplicationSchema
);

module.exports = ProviderApplicationModel;
