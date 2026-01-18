import { useLexicalComposerContext } from '@lexical/react/LexicalComposerContext';
import { mergeRegister } from '@lexical/utils';
import {
  CAN_REDO_COMMAND,
  CAN_UNDO_COMMAND,
  COMMAND_PRIORITY_LOW,
  REDO_COMMAND,
  SELECTION_CHANGE_COMMAND,
  UNDO_COMMAND,
} from 'lexical';
import { Redo2Icon, Undo2Icon } from 'lucide-react';
import { type ComponentProps, useEffect, useState } from 'react';
import { ToolbarButton } from './toolbar';

export function RedoToolbarButton(props: ComponentProps<typeof ToolbarButton>) {
  const [disabled, setDisabled] = useState(false);

  // 获取到编辑器实例
  const [editor] = useLexicalComposerContext();
  useEffect(() => {
    return mergeRegister(
      editor.registerCommand(
        SELECTION_CHANGE_COMMAND,
        (_payload, _newEditor) => {
          return false;
        },
        COMMAND_PRIORITY_LOW,
      ),

      editor.registerCommand(
        CAN_REDO_COMMAND,
        (payload) => {
          setDisabled(payload);
          return false;
        },
        COMMAND_PRIORITY_LOW,
      ),
    );
  }, [editor]);

  return (
    <ToolbarButton
      {...props}
      disabled={!disabled}
      onClick={() => {
        editor.dispatchCommand(REDO_COMMAND, undefined);
      }}
      onMouseDown={(e) => e.preventDefault()}
      tooltip="Redo"
    >
      <Redo2Icon />
    </ToolbarButton>
  );
}

export function UndoToolbarButton(props: ComponentProps<typeof ToolbarButton>) {
  const [disabled, setDisabled] = useState(false);

  // 获取到编辑器实例
  const [editor] = useLexicalComposerContext();
  useEffect(() => {
    return mergeRegister(
      editor.registerCommand(
        SELECTION_CHANGE_COMMAND,
        (_payload, _newEditor) => {
          return false;
        },
        COMMAND_PRIORITY_LOW,
      ),

      editor.registerCommand(
        CAN_UNDO_COMMAND,
        (payload) => {
          setDisabled(payload);
          return false;
        },
        COMMAND_PRIORITY_LOW,
      ),
    );
  }, [editor]);

  return (
    <ToolbarButton
      {...props}
      disabled={!disabled}
      onClick={() => {
        editor.dispatchCommand(UNDO_COMMAND, undefined);
      }}
      onMouseDown={(e) => e.preventDefault()}
      tooltip="Undo"
    >
      <Undo2Icon />
    </ToolbarButton>
  );
}
