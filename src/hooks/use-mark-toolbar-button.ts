import { useLexicalComposerContext } from '@lexical/react/LexicalComposerContext';
import {
  $getSelection,
  $isRangeSelection,
  FORMAT_TEXT_COMMAND,
  type TextFormatType,
} from 'lexical';
import { useEffect, useState } from 'react';

export const useMarkToolbarButtonState = ({
  clear,
  nodeType,
}: {
  nodeType: TextFormatType;
  clear?: string[] | string;
}) => {
  const [pressed, setPressed] = useState(false);
  // 获取到编辑器实例
  const [editor] = useLexicalComposerContext();
  /**
   * 注册一个编辑器状态更新的回调函数，在回调函数内读取选中文本的状态
   */
  useEffect(() => {
    const updateListener = editor.registerUpdateListener(({ editorState }) => {
      editorState.read(() => {
        const selection = $getSelection();
        if (!$isRangeSelection(selection)) {
          return;
        }
        // text format
        setPressed(selection.hasFormat(nodeType));
      });
    });

    return () => {
      updateListener();
    };
  }, [editor, nodeType]);

  return {
    clear,
    nodeType,
    pressed,
  };
};

export const useMarkToolbarButton = (
  state: ReturnType<typeof useMarkToolbarButtonState>,
) => {
  // 获取到编辑器实例
  const [editor] = useLexicalComposerContext();
  return {
    props: {
      pressed: state.pressed,
      onClick: () => {
        editor.dispatchCommand(FORMAT_TEXT_COMMAND, state.nodeType);
      },
      onMouseDown: (e: React.MouseEvent<HTMLButtonElement>) => {
        e.preventDefault();
      },
    },
  };
};
