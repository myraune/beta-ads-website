import React from "react";
import { Navigate, useParams } from "react-router-dom";
import { HomeVariant } from "@/components/home-v/HomeVariants";

/* Review route for the homepage candidates: /forside/a, /forside/b, /forside/c. */
const HomeVariantPage: React.FC = () => {
  const { v } = useParams();
  if (v !== "a" && v !== "b" && v !== "c") return <Navigate to="/forside/b" replace />;
  return <HomeVariant v={v} />;
};

export default HomeVariantPage;
