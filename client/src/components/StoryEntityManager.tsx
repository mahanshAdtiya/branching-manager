import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import type { ReactNode } from "react";
import { Plus } from "lucide-react";

interface EntityManagerProps<T> {
  title: string;
  items: T[];
  getKey: (item: T) => string;
  renderItem: (item: T) => ReactNode;
  onAdd: () => void;
  onEdit: (item: T) => void;
  onDelete: (item: T) => void;
  emptyState?: ReactNode;
  extraActions?: (item: T) => ReactNode; // 👈 new
}

export default function EntityManager<T>({
  title,
  items,
  getKey,
  renderItem,
  onAdd,
  onEdit,
  onDelete,
  emptyState,
  extraActions
}: EntityManagerProps<T>) {
  return (
    <Card className="flex-1 max-h-[60vh] flex flex-col">
      <CardHeader className="flex flex-row items-center justify-between shrink-0">
        <CardTitle className="text-lg font-extrabold">{title}</CardTitle>
        <Button onClick={onAdd} className="flex items-center gap-2">
          <Plus className="w-4 h-4" />
          Create New
        </Button>
      </CardHeader>

      <CardContent className="flex-1 overflow-y-auto scrollbar-thin scrollbar-thumb-rose-500 scrollbar-track-transparent">
        {items.length === 0 ? (
          emptyState ?? (
            <p className="text-gray-500 dark:text-gray-400 text-center py-6">
              No {title} found.
            </p>
          )
        ) : (
          <div className="space-y-3 min-h-[40vh]">
            {items.map((item) => (
              <div
                key={getKey(item)}
                className="flex items-center justify-between bg-black/50 p-4 rounded-lg"
              >
                <div className="text-lg">{renderItem(item)}</div>
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => onEdit(item)}
                    className="cursor-pointer"
                  >
                    Edit
                  </Button>
                  <Button
                    className="bg-rose-600 text-white cursor-pointer"
                    size="sm"
                    onClick={() => onDelete(item)}
                  >
                    Delete
                  </Button>
                  {extraActions && extraActions(item)} {/* 👈 new */}
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
