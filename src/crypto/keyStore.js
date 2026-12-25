import { openDB } from "idb";

const dbPromise = openDB("E2EEChatKeys", 1, {
  upgrade(db) {
    db.createObjectStore("keys");
  },
});

export async function savePrivateKey(userId, privateKey) {
  const db = await dbPromise;
  await db.put("keys", privateKey, `priv_${userId}`);
}

export async function getPrivateKey(userId) {
  const db = await dbPromise;
  return await db.get("keys", `priv_${userId}`);
}