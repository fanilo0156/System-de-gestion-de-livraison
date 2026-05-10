import AppIcon from "../../common/AppIcon";

export function MesLivraisonsLoading({ t }) {
  return (
    <div className="dashboard-notice">
      <AppIcon name="refresh" />
      <span>{t.loading}</span>
    </div>
  );
}

export function MesLivraisonsError({ message }) {
  if (!message) return null;

  return (
    <div className="dashboard-notice error">
      <AppIcon name="alert" />
      <span>{message}</span>
    </div>
  );
}

export function MesLivraisonsSuccess({ message }) {
  if (!message) return null;

  return (
    <div className="dashboard-notice success">
      <AppIcon name="check" />
      <span>{message}</span>
    </div>
  );
}