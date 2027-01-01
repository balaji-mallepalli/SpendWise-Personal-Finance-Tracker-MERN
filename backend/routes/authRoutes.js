const express = require("express");
const authMiddleware = require("../middleware/authMiddleware");
const { register, login, googleLogin, connectGoogle, getMe } = require("../controllers/authController");

const router = express.Router();

router.post("/register", register);
router.post("/login", login);
router.post("/google", googleLogin);
router.post("/google/connect", authMiddleware, connectGoogle);
router.get("/me", authMiddleware, getMe);

module.exports = router;
