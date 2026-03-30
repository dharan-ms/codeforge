"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
// server/src/routes/share.routes.ts
const express_1 = require("express");
const snippet_controller_1 = require("../controllers/snippet.controller");
const router = (0, express_1.Router)();
router.get('/:slug', snippet_controller_1.getSharedSnippet);
exports.default = router;
