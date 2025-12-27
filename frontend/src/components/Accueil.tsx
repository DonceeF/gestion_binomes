import ChatComponent from "./ChatComponent";
import SideBar from "./SideBar";
import stles from "../styles/Accueil.module.css";
import GestionUsers from "./GestionUsers";
import { useState } from "react";
import ClassesCRUD from "./ClassesCRUD";
import UsersCRUD from "./UsersCRUD";
import StudentPage from "./StudentPage";
import ProfPage from "./ProfPage";

const Accueil = () => {
  const userString = localStorage.getItem("user");
  const user = userString ? JSON.parse(userString) : null;

  console.log("Accueil - User from localStorage:", user);
  console.log("Accueil - User role:", user?.role);

  // For ADMIN: default to nothing, can select Users or Classes
  // For PROF/STUDENT: default to chat
  const [rightComponent, setRightComponent] = useState(
    user?.role === "ADMIN" ? "NOTHING" : "CHAT"
  );

  // If no user, redirect to login
  if (!user) {
    console.warn("No user found in localStorage, redirecting to login");
    window.location.href = "/login";
    return null;
  }

  return (
    <>
      <div className={stles["accueil-container"]}>
        <div className={stles.sidebar}>
          <SideBar />
        </div>
        <div className={stles.groups}>
          {user?.role === "ADMIN" ? (
            <>
              <GestionUsers setRightComponent={setRightComponent} />
            </>
          ) : user?.role === "STUDENT" ? (
            <StudentPage />
          ) : user?.role === "PROF" ? (
            <ProfPage />
          ) : (
            <div>
              <p>Loading user data...</p>
              <p>User role: {user?.role || "Not set"}</p>
            </div>
          )}
        </div>
        <div className={stles.chat}>
          <div className={stles.chat}>
            {user?.role === "ADMIN" ? (
              <>
                {rightComponent === "NOTHING" && (
                  <div className="flex-1 flex items-center justify-center bg-white">
                    <div className="text-center">
                      <div className="w-30 h-30 mx-auto mt-6 rounded-full flex items-center justify-center">
                        <img src="/public/binome_img-remove.png" alt="logo" />
                      </div>
                      <p className="text-gray-600 text-4xl">
                        Select a option on the left to manage
                      </p>
                    </div>
                  </div>
                )}
                {rightComponent === "USERS_CRUD" && <UsersCRUD />}
                {rightComponent === "CLASSES_CRUD" && <ClassesCRUD />}
              </>
            ) : // PROF and STUDENT can see chat
            user?.role === "PROF" || user?.role === "STUDENT" ? (
              <ChatComponent />
            ) : (
              <div style={{ padding: "20px" }}>
                <p>Loading chat...</p>
                <p>User role: {user?.role || "Not set"}</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default Accueil;
