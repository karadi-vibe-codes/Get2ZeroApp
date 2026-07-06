const LINKS = [
  { icon: "bi-heart", label: "Favorites" },
  { icon: "bi-envelope", label: "Inbox" },
];

export default function SideRail() {
  return (
    <div className="side-rail d-none d-lg-flex flex-column align-items-center py-3">
      {LINKS.map((link) => (
        <a
          key={link.label}
          href="#"
          className={`side-rail-link ${link.active ? "active" : ""}`}
        >
          <i className={`bi ${link.icon}`}></i>
          <span>{link.label}</span>
        </a>
      ))}
    </div>
  );
}
