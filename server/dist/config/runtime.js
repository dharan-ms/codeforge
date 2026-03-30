"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.setDatabaseReady = setDatabaseReady;
exports.isDatabaseReady = isDatabaseReady;
let databaseReady = false;
function setDatabaseReady(ready) {
    databaseReady = ready;
}
function isDatabaseReady() {
    return databaseReady;
}
