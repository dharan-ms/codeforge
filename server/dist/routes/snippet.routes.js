"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
// server/src/routes/snippet.routes.ts
const express_1 = require("express");
const snippet_controller_1 = require("../controllers/snippet.controller");
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
router.use(auth_1.authenticate);
router.post('/', snippet_controller_1.createSnippet);
router.get('/', snippet_controller_1.getSnippets);
router.get('/:id', snippet_controller_1.getSnippetById);
router.put('/:id', snippet_controller_1.updateSnippet);
router.delete('/:id', snippet_controller_1.deleteSnippet);
router.post('/:id/share', snippet_controller_1.shareSnippet);
router.post('/:id/pin', snippet_controller_1.togglePin);
exports.default = router;
