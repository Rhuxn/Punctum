import React, { useContext } from "react";
import { AuthContext } from "../Scr/context/AuthContext";
import Login from "../Scr/Login";
import Profile from "../Scr/Profile";

export default function Routes() {
  const { user, loading } = useContext(AuthContext);

  if (loading) return null; // evita tela branca bugada

  return user ? <Profile /> : <Login />;
}
