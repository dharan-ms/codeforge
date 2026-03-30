"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
// server/src/routes/language.routes.ts
const express_1 = require("express");
const language_controller_1 = require("../controllers/language.controller");
const router = (0, express_1.Router)();
router.get('/', language_controller_1.getLanguages);
router.get('/:key/template', language_controller_1.getLanguageTemplate);
exports.default = router;
