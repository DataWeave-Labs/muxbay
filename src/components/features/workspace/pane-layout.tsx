import { memo, useRef, useLayoutEffect, useCallback, useEffect, type MutableRefObject } from 'react';
import { createPortal } from 'react-dom';
import { Group, Panel, Separator, type GroupImperativeHandle } from 'react-resizable-panels';
import type { TLayoutNode } from '@/types/terminal';
import { cn } from '@/lib/utils';
import { collectPanes, getFirstPaneId, equalizeNode } from '@/hooks/use-layout';
import PaneContainer from '@/components/features/workspace/pane-container';

interface IPaneLayoutProps {
  root: TLayoutNode;
  onUpdateRatio: (path: number[], ratio: number) => void;
  onEqualizeRatios: () => void;
  equalizeRef?: MutableRefObject<(() => void) | null>;
}

const PaneLayout = (props: IPaneLayoutProps) => {
  const {
    root,
    onUpdateRatio,
    onEqualizeRatios,
    equalizeRef,
  } = props;

  const rootRef = useRef<HTMLDivElement>(null);
  const stableContainersRef = useRef(new Map<string, HTMLDivElement>());
  const prevPaneKeyRef = useRef('');

  const groupRefsMap = useRef(new Map<string, React.RefObject<GroupImperativeHandle | null>>());

  const getGroupRef = (pathKey: string) => {
    let ref = groupRefsMap.current.get(pathKey);
    if (!ref) {
      ref = { current: null };
      groupRefsMap.current.set(pathKey, ref);
    }
    return ref;
  };

  const handleEqualizeRatios = useCallback(() => {
    const equalized = equalizeNode(root);
    const walk = (node: TLayoutNode, path: number[]) => {
      if (node.type === 'pane') return;
      const pathKey = path.join('-') || 'root';
      const ref = groupRefsMap.current.get(pathKey);
      if (ref?.current) {
        ref.current.setLayout({ left: node.ratio, right: 100 - node.ratio });
      }
      walk(node.children[0], [...path, 0]);
      walk(node.children[1], [...path, 1]);
    };
    walk(equalized, []);
    onEqualizeRatios();
  }, [root, onEqualizeRatios]);

  useEffect(() => {
    if (equalizeRef) equalizeRef.current = handleEqualizeRatios;
  });

  const panes = collectPanes(root);

  const paneNumbers = new Map<string, number>();
  panes.forEach((p, i) => {
    paneNumbers.set(p.id, i + 1);
  });

  const getStableContainer = (paneId: string) => {
    let container = stableContainersRef.current.get(paneId);
    if (!container) {
      container = document.createElement('div');
      container.style.height = '100%';
      container.style.width = '100%';
      stableContainersRef.current.set(paneId, container);
    }
    return container;
  };

  const renderNode = (node: TLayoutNode, path: number[]): React.ReactNode => {
    if (node.type === 'pane') {
      return (
        <div
          key={`slot-${node.id}`}
          data-pane-slot={node.id}
          style={{ height: '100%', width: '100%' }}
        />
      );
    }

    const leftId = getFirstPaneId(node.children[0]);
    const rightId = getFirstPaneId(node.children[1]);
    const isHorizontal = node.orientation === 'horizontal';

    const pathKey = path.join('-') || 'root';

    return (
      <Group
        key={`group-${leftId}-${rightId}`}
        groupRef={getGroupRef(pathKey)}
        orientation={node.orientation}
        defaultLayout={{ left: node.ratio, right: 100 - node.ratio }}
        onLayoutChanged={(layout) => {
          const newRatio = layout['left'];
          if (newRatio !== undefined && Math.abs(newRatio - node.ratio) > 0.1) {
            onUpdateRatio(path, Math.round(newRatio * 100) / 100);
          }
        }}
      >
        <Panel
          id="left"
          minSize={isHorizontal ? 200 : 120}
          defaultSize={`${node.ratio}%`}
        >
          {renderNode(node.children[0], [...path, 0])}
        </Panel>
        <Separator
          className={cn(
            'group relative flex shrink-0 items-center justify-center bg-transparent transition-colors',
            isHorizontal
              ? 'w-1.5 -mx-[2.5px] cursor-col-resize z-10'
              : 'h-1.5 -my-[2.5px] cursor-row-resize z-10',
          )}
        >
          <span
            className={cn(
              'pointer-events-none bg-border transition-colors duration-150 group-hover:bg-focus-indicator group-data-[resize-handle-active]:bg-focus-indicator',
              isHorizontal ? 'h-full w-px group-hover:w-0.5 group-data-[resize-handle-active]:w-0.5' : 'w-full h-px group-hover:h-0.5 group-data-[resize-handle-active]:h-0.5',
            )}
          />
          <span
            className={cn(
              'pointer-events-none absolute rounded-full bg-muted-foreground/40 opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-data-[resize-handle-active]:opacity-100 group-data-[resize-handle-active]:bg-focus-indicator',
              isHorizontal ? 'h-6 w-1' : 'h-1 w-6',
            )}
          />
        </Separator>
        <Panel
          id="right"
          minSize={isHorizontal ? 200 : 120}
          defaultSize={`${100 - node.ratio}%`}
        >
          {renderNode(node.children[1], [...path, 1])}
        </Panel>
      </Group>
    );
  };

  useLayoutEffect(() => {
    if (!rootRef.current) return;

    const currentIds = new Set(panes.map((p) => p.id));
    for (const [id, container] of stableContainersRef.current) {
      if (!currentIds.has(id)) {
        container.remove();
        stableContainersRef.current.delete(id);
      }
    }

    panes.forEach((pane) => {
      const slot = rootRef.current!.querySelector(
        `[data-pane-slot="${pane.id}"]`,
      );
      const container = getStableContainer(pane.id);
      if (slot && container.parentElement !== slot) {
        slot.appendChild(container);
      }
    });
  }, [panes.map((p) => p.id).join(',')]); // eslint-disable-line react-hooks/exhaustive-deps

  useLayoutEffect(() => {
    const key = panes.map((p) => p.id).join(',');
    if (prevPaneKeyRef.current && prevPaneKeyRef.current !== key) {
      const walk = (node: TLayoutNode, path: number[]) => {
        if (node.type === 'pane') return;
        const pathKey = path.join('-') || 'root';
        const ref = groupRefsMap.current.get(pathKey);
        ref?.current?.setLayout({ left: node.ratio, right: 100 - node.ratio });
        walk(node.children[0], [...path, 0]);
        walk(node.children[1], [...path, 1]);
      };
      walk(root, []);
    }
    prevPaneKeyRef.current = key;
  }, [panes.map((p) => p.id).join(',')]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div ref={rootRef} className="h-full w-full bg-terminal-bg">
      {renderNode(root, [])}
      {panes.map((pane) =>
        createPortal(
          <PaneContainer
            paneId={pane.id}
            paneNumber={paneNumbers.get(pane.id) ?? 1}
          />,
          getStableContainer(pane.id),
        ),
      )}
    </div>
  );
};

const getShellKey = (node: TLayoutNode): string => {
  if (node.type === 'pane') return `pane:${node.id}`;
  return [
    'split',
    node.orientation,
    node.ratio,
    getShellKey(node.children[0]),
    getShellKey(node.children[1]),
  ].join('|');
};

export default memo(PaneLayout, (prev, next) =>
  getShellKey(prev.root) === getShellKey(next.root)
  && prev.onUpdateRatio === next.onUpdateRatio
  && prev.onEqualizeRatios === next.onEqualizeRatios
  && prev.equalizeRef === next.equalizeRef,
);
