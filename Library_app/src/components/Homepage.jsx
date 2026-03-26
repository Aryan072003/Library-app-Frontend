import React, { useState } from "react";
import Books from "./Books";
import AuthScreen from "./Login";

const Homepage = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(
    () => !!localStorage.getItem("token"),
  );

  if (!isAuthenticated) {
    return <AuthScreen onLoginSuccess={() => setIsAuthenticated(true)} />;
  }

  return <Books onLogout={() => setIsAuthenticated(false)} />;
};

export default Homepage;
