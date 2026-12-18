import { useEffect, useState } from "react";

import {
  subscribeToMembers,
} from "../services/memberService";

function useMembers() {
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const unsubscribe = subscribeToMembers(
      (data) => {
        setMembers(data);
        setLoading(false);
        setError("");
      },

      () => {
        setError("Unable to load family members.");
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  return {
    members,
    loading,
    error,
  };
}

export default useMembers;