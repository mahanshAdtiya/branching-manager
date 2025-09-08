import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";

interface LandingEntityManagerProps<T> {
  title: string;
  items: T[];
  renderItem: (item: T) => ReactNode;
  onAdd: () => void;
  onDelete: (item: T) => void;
  emptyState?: ReactNode;
}

export default function LandingEntityManager<T>({
  title,
  items,
  renderItem,
  onAdd,
  onDelete,
  emptyState,
}: LandingEntityManagerProps<T>) {
  return (
    <div className="w-full bg-background/35 rounded-2xl shadow-lg p-6 flex flex-col">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
          {title}
        </h2>
        {onAdd && (
          <Button onClick={onAdd} className="flex items-center gap-2">
            <Plus className="w-4 h-4" />
            Add New
          </Button>
        )}
      </div>

      {items.length === 0 ? (
        emptyState ?? (
          <p className="text-gray-500 dark:text-gray-400 text-center py-6">
            No {title} found.
          </p>
        )
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 gap-6 w-full">
          {items.map((item, index) => (
            <div
              key={index}
              className="flex justify-between items-start w-full bg-[#171717] p-4 rounded-xl shadow-sm hover:shadow-md transition border-gray-200 dark:border-gray-600 hover:border-gray-500 hover:ring-2 hover:ring-gray-500 cursor-pointer"
            >
              <div className="flex-1">{renderItem(item)}</div>

              <div className="ml-4">
                <Button
                  className="bg-rose-700 text-white hover:bg-rose-900 cursor-pointer"
                  onClick={(e) => {
                    e.stopPropagation();
                    onDelete(item);
                  }}
                >
                  Delete
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}