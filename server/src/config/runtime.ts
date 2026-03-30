let databaseReady = false;

export function setDatabaseReady(ready: boolean) {
  databaseReady = ready;
}

export function isDatabaseReady() {
  return databaseReady;
}
