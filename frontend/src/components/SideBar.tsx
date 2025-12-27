import "../styles/SidBar.module.css";

export default function SideBar() {
  return (
    <aside className="sidebar">
      {/* USER HEADER */}
      <div className="sidebar-header">
        <img
          src="/public/binome_img-remove.png"
          alt="User"
          className="sidebar-avatar"
        />
      </div>
    </aside>
  );
}
