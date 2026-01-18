import { FixedToolbar } from '@/ui/fixed-toolbar';
import {
  RedoToolbarButton,
  UndoToolbarButton,
} from '@/ui/history-toolbar-button';
import { ToolbarGroup } from '@/ui/toolbar';
import { TurnIntoToolbarButton } from '@/ui/turn-into-toolbar-button.tsx';

export const FixedToolbarButtons = () => {
  return (
    <FixedToolbar>
      <div className="flex w-full">
        <ToolbarGroup>
          <UndoToolbarButton />
          <RedoToolbarButton />
        </ToolbarGroup>

        <ToolbarGroup>
          <TurnIntoToolbarButton />
          {/*<FontSizeToolbarButton />*/}
          {/*<FontFamilyToolbarButton />*/}
        </ToolbarGroup>
      </div>
    </FixedToolbar>
  );
};
