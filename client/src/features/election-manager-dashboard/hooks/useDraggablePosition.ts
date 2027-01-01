import { useSortable } from "@dnd-kit/sortable";

/** What a position's row on a PositionList needs so that it can be dragged by its handle. */
export const useDraggablePosition = (position: string) => {
  const {
    setNodeRef,
    setActivatorNodeRef,
    attributes,
    listeners,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: position });

  return {
    isDragging,
    rowProps: {
      ref: setNodeRef,
      style: {
        transform: transform ? `translateY(${transform.y}px)` : undefined,
        transition,
      },
    },
    /** For a button, which needs "touch-action: none" to be dragged on touch screens. */
    handleProps: {
      ref: setActivatorNodeRef,
      title: "Drag to reorder",
      "aria-label": `Drag ${position}`,
      ...attributes,
      ...listeners,
    },
  };
};
