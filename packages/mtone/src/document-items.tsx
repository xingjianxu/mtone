import { FileText } from "lucide-react";
import { Card } from "./card";

export type DocumentItem = {
  id: string;
  title: string;
  description?: string;
  updatedAt?: string;
  icon?: React.ReactNode;
  onClick?: () => void;
};
export function DocumentList({ items }: { items: DocumentItem[] }) {
  return (
    <ul className="mt-list" role="list">
      {items.map((x) => (
        <li key={x.id} className="mt-list-item">
          {x.icon || <FileText size={16} aria-hidden="true" />}
          <div className="mt-list-content">
            <div><button className="mt-link" type="button" onClick={x.onClick}>{x.title}</button></div>
            {x.description && <small>{x.description}</small>}
          </div>
          {x.updatedAt && <small>{x.updatedAt}</small>}
        </li>
      ))}
    </ul>
  );
}
export function DocumentCard({
  title,
  description,
  icon,
  updatedAt,
  onClick,
}: DocumentItem) {
  return (
    <Card>
      <div className="mt-doc-icon">{icon || <FileText size={20} />}</div>
      <button type="button" className="mt-link" onClick={onClick}>
        {title}
      </button>
      <p className="mt-muted">{description}</p>
      <small>{updatedAt}</small>
    </Card>
  );
}
