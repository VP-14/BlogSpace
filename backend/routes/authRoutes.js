const express = require("express");
const router = express.Router();

const authController = require("../controllers/authController");

console.log("Auth controller exports:", Object.keys(authController));
console.log("registerUser:", typeof authController.registerUser);
console.log("loginUser:", typeof authController.loginUser);

router.post("/register", authController.registerUser);
router.post("/login", authController.loginUser);

module.exports = router;