import {
  collection,
  doc,
  onSnapshot,
  runTransaction,
  serverTimestamp,
} from "firebase/firestore";

import { db } from "../firebase";

const membersCollection = collection(db, "members");

// Add the first member
export async function addFirstMember(memberData) {
  const rootRef = doc(db, "members", "root");

  await runTransaction(db, async (transaction) => {
    const rootSnapshot = await transaction.get(rootRef);

    if (rootSnapshot.exists()) {
      throw new Error(
        "The first family member already exists."
      );
    }

    transaction.set(rootRef, {
      fullName: memberData.fullName.trim(),
      gender: memberData.gender,
      dateOfBirth: memberData.dateOfBirth,
      isAlive: memberData.isAlive,

      dateOfDeath: memberData.isAlive
        ? ""
        : memberData.dateOfDeath,

      photoURL: memberData.photoURL.trim(),
      biography: memberData.biography.trim(),

      fatherId: null,
      motherId: null,
      spouseIds: [],

      isRoot: true,

      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  });

  return rootRef.id;
}

// Listen for family member changes
export function subscribeToMembers(
  onSuccess,
  onError
) {
  return onSnapshot(
    membersCollection,

    (snapshot) => {
      const members = snapshot.docs.map((document) => ({
        ...document.data(),
        id: document.id,
      }));

      onSuccess(members);
    },

    (error) => {
      console.error("Error fetching members:", error);
      onError(error);
    }
  );
}