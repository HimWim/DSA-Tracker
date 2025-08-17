// functions/index.js
import { onCall, HttpsError } from "firebase-functions/v2/https";
import * as logger from "firebase-functions/logger";
import admin from "firebase-admin";
import axios from "axios";

admin.initializeApp();

export const updateUserStats = onCall(async (request) => {
  if (!request.auth) {
    throw new HttpsError(
      "unauthenticated",
      "You must be logged in to update stats."
    );
  }

  const userId = request.auth.uid;
  const db = admin.firestore();

  // --- THIS IS THE FIX ---
  // Define the correct, nested path to the user's document.
  // This must match the path used on your client-side.
  const appId = "dsa-tracker-app"; // Or whatever your default appId is
  const userDocPath = `/artifacts/${appId}/public/data/users/${userId}`;
  const userDocRef = db.doc(userDocPath);
  // --- END OF FIX ---

  try {
    const userDoc = await userDocRef.get();
    if (!userDoc.exists) {
      // This error will no longer happen once the path is correct
      throw new HttpsError("not-found", "User not found.");
    }
    const codeforcesHandle = userDoc.data().codeforcesHandle;
    if (!codeforcesHandle) {
      throw new HttpsError("invalid-argument", "Codeforces handle is not set.");
    }

    const apiUrl = `https://codeforces.com/api/user.status?handle=${codeforcesHandle}`;
    const response = await axios.get(apiUrl);

    if (response.data.status !== "OK") {
      logger.error("Codeforces API Error", response.data);
      throw new HttpsError("aborted", "Codeforces API returned an error.");
    }

    const submissions = response.data.result;
    const solvedProblems = new Set();
    submissions.forEach((sub) => {
      if (sub.verdict === "OK") {
        const problemId = `${sub.problem.contestId}-${sub.problem.index}`;
        solvedProblems.add(problemId);
      }
    });
    const solvedCount = solvedProblems.size;

    await userDocRef.update({
      dsaProblemsSolved: solvedCount,
    });

    return {
      status: "success",
      solvedCount: solvedCount,
    };
  } catch (error) {
    logger.error(`Error for user ${userId} at path ${userDocPath}:`, error);
    if (error instanceof HttpsError) {
      throw error;
    }
    throw new HttpsError("internal", "An internal error occurred.");
  }
});
