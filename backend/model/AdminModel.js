
const { model } = require("mongoose");

const { AdminSchema } = require("../schemas/AdminSchema");

const AdminModel = model("Admin", AdminSchema);

module.exports = AdminModel;
