"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
// server/src/routes/execute.routes.ts
const express_1 = require("express");
const execute_controller_1 = require("../controllers/execute.controller");
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
router.post('/', execute_controller_1.executeLimiter, auth_1.optionalAuth, execute_controller_1.execute);
router.get('/history', auth_1.authenticate, execute_controller_1.getRunHistory);
router.get('/:id', execute_controller_1.getRunById);
exports.default = router;
