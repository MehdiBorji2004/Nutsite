const getYear = () => {
  return new Intl.DateTimeFormat("fa-IR", {
    calendar: "persian",
    year: "numeric",
  }).format(new Date());
};

export default function AppFooter() {
  return (
    <footer className="app-footer">
      <span>© {getYear()} خشکبار آقامحمدزاده</span>
      <span>
        <a href="https://t.me/mehdiB_dev" target="_blank" title="توسعه دهنده">
          {" "}
          طراحی و توسعه توسط مهدی برجی{" "}
        </a>
      </span>
    </footer>
  );
}
