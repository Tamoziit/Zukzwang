import { ReviewContextValue, ReviewSession } from "@/types";
import { createContext, ReactNode, useContext, useState } from "react";

const ReviewContext = createContext<ReviewContextValue | null>(null);

export const ReviewProvider = ({ children }: { children: ReactNode }) => {
  const [session, setSession] = useState<ReviewSession | null>(null);

  return (
    <ReviewContext.Provider value={{ session, setSession }}>
      {children}
    </ReviewContext.Provider>
  );
};

export const useReview = (): ReviewContextValue => {
  const ctx = useContext(ReviewContext);
  if (!ctx) {
    throw new Error("useReview must be used within a ReviewProvider");
  }
  return ctx;
};
