import React from "react";

const GestionUsers = ({
  setRightComponent,
}: {
  setRightComponent: (component: string) => void;
}) => {
  return (
    <div
      style={{
        padding: "20px",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        gap: "20px",
      }}
    >
      <h1 style={{ margin: "0 0 20px 0" }}>Gestion</h1>
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: "10px",
          width: "100%",
        }}
      >
        <button
          onClick={() => setRightComponent("USERS_CRUD")}
          style={{
            padding: "15px 20px",
            fontSize: "16px",
            cursor: "pointer",
            backgroundColor: "#1976d2",
            color: "white",
            border: "none",
            borderRadius: "4px",
            fontWeight: "500",
          }}
          onMouseOver={(e) => {
            e.currentTarget.style.backgroundColor = "#1565c0";
          }}
          onMouseOut={(e) => {
            e.currentTarget.style.backgroundColor = "#1976d2";
          }}
        >
          Utilisateurs
        </button>
        <button
          onClick={() => setRightComponent("CLASSES_CRUD")}
          style={{
            padding: "15px 20px",
            fontSize: "16px",
            cursor: "pointer",
            backgroundColor: "#1976d2",
            color: "white",
            border: "none",
            borderRadius: "4px",
            fontWeight: "500",
          }}
          onMouseOver={(e) => {
            e.currentTarget.style.backgroundColor = "#1565c0";
          }}
          onMouseOut={(e) => {
            e.currentTarget.style.backgroundColor = "#1976d2";
          }}
        >
          Les classes
        </button>
      </div>
    </div>
  );
};

export default GestionUsers;
