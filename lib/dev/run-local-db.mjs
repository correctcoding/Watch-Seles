// DEV ONLY — runs a local MongoDB single-node REPLICA SET so transactions work,
// exactly like MongoDB Atlas. Production never uses this: it connects to Atlas
// through MONGODB_URI with no code change. Start with: npm run dev:db
import { MongoMemoryReplSet } from "mongodb-memory-server";

const replSet = await MongoMemoryReplSet.create({
  replSet: { count: 1, name: "rs0", storageEngine: "wiredTiger" },
  instanceOpts: [{ port: 27017 }],
});

console.log("Local MongoDB (replica set) ready at:");
console.log(replSet.getUri("watchstore"));
console.log("Keep this process running while you develop. Ctrl+C to stop.");

async function shutdown() {
  await replSet.stop();
  process.exit(0);
}
process.on("SIGTERM", shutdown);
process.on("SIGINT", shutdown);
