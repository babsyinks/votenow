import {
  closestCenter,
  DndContext,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type Announcements,
  type DragEndEvent,
} from "@dnd-kit/core";
import { restrictToParentElement } from "@dnd-kit/modifiers";
import {
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { describePlace } from "features/election-manager-dashboard/helpers/positionEditor";
import type { ReactNode } from "react";

interface PositionListProps {
  positions: string[];
  className?: string;
  /** Called with the index at which a position was dropped. */
  onMoveTo: (position: string, index: number) => void;
  /** A row for each position, which uses useDraggablePosition. */
  children: ReactNode;
}

/** Lets positions be dragged anywhere on the list. Nothing changes until one is dropped. */
export const PositionList = ({
  positions,
  className,
  onMoveTo,
  children,
}: PositionListProps) => {
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  const handleDragEnd = ({ active, over }: DragEndEvent) => {
    if (over) onMoveTo(String(active.id), positions.indexOf(String(over.id)));
  };

  // What screen readers say during a drag. The dashboards say where a position was dropped.
  const announcements: Announcements = {
    onDragStart: () => undefined,
    onDragOver: ({ active, over }) =>
      over
        ? describePlace(
            String(active.id),
            positions.indexOf(String(over.id)),
            positions,
          )
        : undefined,
    onDragEnd: () => undefined,
    onDragCancel: ({ active }) => `${active.id} was not moved`,
  };

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      modifiers={[restrictToParentElement]}
      accessibility={{ announcements }}
      onDragEnd={handleDragEnd}
    >
      <SortableContext items={positions} strategy={verticalListSortingStrategy}>
        <ol aria-label="Positions" className={className}>
          {children}
        </ol>
      </SortableContext>
    </DndContext>
  );
};
