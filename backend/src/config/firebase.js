import admin from "firebase-admin";

function cleanEnv(value = "") {
  return value.trim().replace(/^['"]|['"],?$/g, "").replace(/,$/, "");
}

export function getFirebaseAdmin() {
  if (admin.apps.length) return admin;
  if (!process.env.FIREBASE_PROJECT_ID) return null;

  admin.initializeApp({
    credential: admin.credential.cert({
      projectId: cleanEnv(process.env.FIREBASE_PROJECT_ID),
      clientEmail: cleanEnv(process.env.FIREBASE_CLIENT_EMAIL),
      privateKey: cleanEnv(process.env.FIREBASE_PRIVATE_KEY).replace(/\\n/g, "\n")
    })
  });

  return admin;
}
