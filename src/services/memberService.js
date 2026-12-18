import {
  collection,
  doc,
  onSnapshot,
  runTransaction,
  serverTimestamp,
  arrayUnion,
} from "firebase/firestore";

import { db } from "../firebase";

const membersCollection = collection(db, "members");

// Prepare common member information
function prepareMemberData(memberData) {
  return {
    fullName: memberData.fullName.trim(),
    gender: memberData.gender,
    dateOfBirth: memberData.dateOfBirth || "",
    isAlive: memberData.isAlive,

    dateOfDeath: memberData.isAlive
      ? ""
      : memberData.dateOfDeath || "",

    photoURL: memberData.photoURL?.trim() || "",
    biography: memberData.biography?.trim() || "",

    fatherId: null,
    motherId: null,
    spouseIds: [],

    isRoot: false,

    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
}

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
      ...prepareMemberData(memberData),
      isRoot: true,
    });
  });

  return rootRef.id;
}

// Fetch members in real time
export function subscribeToMembers(
  onSuccess,
  onError
) {
  return onSnapshot(
    membersCollection,

    (snapshot) => {
      const members = snapshot.docs.map((memberDoc) => ({
        ...memberDoc.data(),
        id: memberDoc.id,
      }));

      onSuccess(members);
    },

    (error) => {
      console.error("Error fetching members:", error);
      onError(error);
    }
  );
}

// Add a relative to an existing member
export async function addRelative(
  selectedMemberId,
  relationship,
  memberData,
  otherParentId = null
) {
  const selectedRef = doc(
    db,
    "members",
    selectedMemberId
  );

  const newMemberRef = doc(membersCollection);

  await runTransaction(db, async (transaction) => {
    const selectedSnapshot =
      await transaction.get(selectedRef);

    if (!selectedSnapshot.exists()) {
      throw new Error("Selected member does not exist.");
    }

    const selectedMember = {
      ...selectedSnapshot.data(),
      id: selectedSnapshot.id,
    };

    const newMember = prepareMemberData(memberData);

    const selectedUpdates = {
      updatedAt: serverTimestamp(),
    };

    switch (relationship) {
      // ADD FATHER
      case "father": {
        if (selectedMember.fatherId) {
          throw new Error("Father already exists.");
        }

        newMember.gender = "Male";

        selectedUpdates.fatherId = newMemberRef.id;

        break;
      }

      // ADD MOTHER
      case "mother": {
        if (selectedMember.motherId) {
          throw new Error("Mother already exists.");
        }

        newMember.gender = "Female";

        selectedUpdates.motherId = newMemberRef.id;

        break;
      }

      // ADD SPOUSE
      case "spouse": {
        newMember.spouseIds = [selectedMember.id];

        selectedUpdates.spouseIds = arrayUnion(
          newMemberRef.id
        );

        break;
      }

      // ADD SON OR DAUGHTER
      case "son":
      case "daughter": {
        newMember.gender =
          relationship === "son" ? "Male" : "Female";

        if (selectedMember.gender === "Male") {
          newMember.fatherId = selectedMember.id;
        } else if (selectedMember.gender === "Female") {
          newMember.motherId = selectedMember.id;
        } else {
          throw new Error(
            "A parent role is required for this member."
          );
        }

        if (otherParentId) {
          const spouseIds =
            selectedMember.spouseIds || [];

          if (!spouseIds.includes(otherParentId)) {
            throw new Error("Invalid second parent.");
          }

          const otherParentRef = doc(
            db,
            "members",
            otherParentId
          );

          const otherParentSnapshot =
            await transaction.get(otherParentRef);

          if (!otherParentSnapshot.exists()) {
            throw new Error("Second parent not found.");
          }

          if (selectedMember.gender === "Male") {
            newMember.motherId = otherParentId;
          } else {
            newMember.fatherId = otherParentId;
          }
        }

        break;
      }

      // ADD BROTHER OR SISTER
      case "brother":
      case "sister": {
        if (
          !selectedMember.fatherId &&
          !selectedMember.motherId
        ) {
          throw new Error(
            "Add at least one parent before adding a sibling."
          );
        }

        newMember.gender =
          relationship === "brother"
            ? "Male"
            : "Female";

        newMember.fatherId =
          selectedMember.fatherId || null;

        newMember.motherId =
          selectedMember.motherId || null;

        break;
      }

      default:
        throw new Error("Invalid relationship.");
    }

    transaction.set(newMemberRef, newMember);

    transaction.update(
      selectedRef,
      selectedUpdates
    );
  });

  return newMemberRef.id;
}