// firebase/functionsService.js
import { httpsCallable } from "firebase/functions";
import { functions } from "./config";

// Creates a reference to the 'updateUserStats' Cloud Function
export const triggerStatsUpdate = httpsCallable(functions, "updateUserStats");
