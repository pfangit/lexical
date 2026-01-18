import { $createCodeNode } from '@lexical/code';
import {
  $isListNode,
  INSERT_CHECK_LIST_COMMAND,
  INSERT_ORDERED_LIST_COMMAND,
  INSERT_UNORDERED_LIST_COMMAND,
} from '@lexical/list';
import { useLexicalComposerContext } from '@lexical/react/LexicalComposerContext';
import {
  $createHeadingNode,
  $createQuoteNode,
  $isHeadingNode,
  type HeadingTagType,
} from '@lexical/rich-text';
import { $setBlocksType } from '@lexical/selection';
import type { DropdownMenuProps } from '@radix-ui/react-dropdown-menu';
import {
  $addUpdateTag,
  $createParagraphNode,
  $findMatchingParent,
  $getSelection,
  $isRangeSelection,
  $isRootOrShadowRoot,
  type LexicalNode,
  SKIP_SELECTION_FOCUS_TAG,
} from 'lexical';
import {
  FileCodeIcon,
  Heading1Icon,
  Heading2Icon,
  Heading3Icon,
  Heading4Icon,
  Heading5Icon,
  Heading6Icon,
  ListIcon,
  ListOrderedIcon,
  PilcrowIcon,
  QuoteIcon,
  SquareIcon,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useToolbarState } from '@/context/toolbar-context.tsx';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuPortal,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
  useOpenState,
} from './dropdown-menu';
import { ToolbarButton } from './toolbar';

export const getTurnIntoItems = () => {
  return [
    {
      icon: <PilcrowIcon />,
      keywords: ['paragraph'],
      label: 'Text',
      value: 'paragraph',
    },
    {
      icon: <Heading1Icon />,
      keywords: ['title', 'h1'],
      label: 'Heading 1',
      value: 'heading.h1',
    },
    {
      icon: <Heading2Icon />,
      keywords: ['subtitle', 'h2'],
      label: 'Heading 2',
      value: 'heading.h2',
    },
    {
      icon: <Heading3Icon />,
      keywords: ['subtitle', 'h3'],
      label: 'Heading 3',
      value: 'heading.h3',
    },
    {
      icon: <Heading4Icon />,
      keywords: ['subtitle', 'h4'],
      label: 'Heading 4',
      value: 'heading.h4',
    },
    {
      icon: <Heading5Icon />,
      keywords: ['subtitle', 'h5'],
      label: 'Heading 5',
      value: 'heading.h5',
    },
    {
      icon: <Heading6Icon />,
      keywords: ['subtitle', 'h6'],
      label: 'Heading 6',
      value: 'heading.h6',
    },
    {
      icon: <ListIcon />,
      keywords: ['unordered', 'ul', '-'],
      label: 'Bulleted list',
      value: 'list.bullet',
    },
    {
      icon: <ListOrderedIcon />,
      keywords: ['ordered', 'ol', '1'],
      label: 'Numbered list',
      value: 'list.number',
    },
    {
      icon: <SquareIcon />,
      keywords: ['checklist', 'task', 'checkbox', '[]'],
      label: 'To-do list',
      value: 'list.check',
    },
    {
      icon: <FileCodeIcon />,
      keywords: ['```'],
      label: 'Code Block',
      value: 'code',
    },
    {
      icon: <QuoteIcon />,
      keywords: ['citation', 'blockquote', '>'],
      label: 'Quote',

      value: 'quote',
    },
  ];
};

export function TurnIntoToolbarButton(props: DropdownMenuProps) {
  const { toolbarState, updateToolbarState } = useToolbarState();

  const [blockType, setBlockType] = useState(toolbarState.blockType);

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

        // block type
        const anchorNode = selection.anchor.getNode();
        let element =
          anchorNode.getKey() === 'root'
            ? anchorNode
            : $findMatchingParent(anchorNode, (node: LexicalNode) => {
                const parent = node.getParent();
                return parent !== null && $isRootOrShadowRoot(parent);
              });
        if (element === null) {
          element = anchorNode.getTopLevelElementOrThrow();
        }

        if ($isListNode(element)) {
          setBlockType(element.getListType());
          updateToolbarState('blockType', element.getListType());
        } else if ($isHeadingNode(element)) {
          setBlockType(element.getTag());
          updateToolbarState('blockType', element.getTag());
        } else {
          setBlockType(element.getType());
          updateToolbarState('blockType', element.getType());
        }
      });
    });

    return () => {
      updateListener();
    };
  }, [editor, updateToolbarState]);

  const openState = useOpenState();

  const turnIntoItems = getTurnIntoItems();

  const selectedItem = useMemo(
    () =>
      turnIntoItems.find((item) => {
        console.log(blockType, item.value);
        if (item.value.indexOf('.') !== -1) {
          return item.value.split('.')[1] === blockType;
        }

        return item.value === (blockType ?? 'paragraph');
      }) ?? turnIntoItems[0],
    [blockType],
  );

  return (
    <DropdownMenu modal={false} {...openState} {...props}>
      <DropdownMenuTrigger asChild>
        <ToolbarButton
          className="w-24"
          pressed={openState.open}
          tooltip="Turn into"
          isDropdown
        >
          {selectedItem.label}
        </ToolbarButton>
      </DropdownMenuTrigger>

      <DropdownMenuPortal>
        <DropdownMenuContent
          className="ignore-click-outside/toolbar min-w-0 max-h-125 flex flex-col flex-wrap"
          data-plate-prevent-overlay
          align="start"
        >
          <DropdownMenuGroup>
            <DropdownMenuLabel>Turn into</DropdownMenuLabel>

            <DropdownMenuRadioGroup
              className="flex flex-col gap-0.5"
              value={selectedItem.value}
              onValueChange={(type) => {
                console.log('[turn into type]', type);
                if (type.indexOf('.') !== -1) {
                  const typeAry = type.split('.');
                  const formatType = typeAry[0];
                  switch (formatType) {
                    case 'heading':
                      editor.update(() => {
                        const selection = $getSelection();
                        $setBlocksType(selection, () =>
                          $createHeadingNode(typeAry[1] as HeadingTagType),
                        );
                      });
                      break;
                    case 'list':
                      if (typeAry[1] === 'bullet') {
                        // 设置为无序列表
                        editor.update(() => {
                          $addUpdateTag(SKIP_SELECTION_FOCUS_TAG);
                          editor.dispatchCommand(
                            INSERT_UNORDERED_LIST_COMMAND,
                            undefined,
                          );
                        });
                      } else if (typeAry[1] === 'number') {
                        // 设置为有序列表
                        editor.update(() => {
                          $addUpdateTag(SKIP_SELECTION_FOCUS_TAG);
                          editor.dispatchCommand(
                            INSERT_ORDERED_LIST_COMMAND,
                            undefined,
                          );
                        });
                      } else if (typeAry[1] === 'check') {
                        editor.update(() => {
                          $addUpdateTag(SKIP_SELECTION_FOCUS_TAG);
                          editor.dispatchCommand(
                            INSERT_CHECK_LIST_COMMAND,
                            undefined,
                          );
                        });
                      }
                      break;
                    case 'quote':
                      break;
                  }
                  console.log(type);
                } else {
                  switch (type) {
                    case 'paragraph':
                      editor.update(() => {
                        const selection = $getSelection();
                        if ($isRangeSelection(selection)) {
                          $setBlocksType(selection, () =>
                            $createParagraphNode(),
                          );
                        }
                      });
                      break;
                    case 'code':
                      editor.update(() => {
                        $addUpdateTag(SKIP_SELECTION_FOCUS_TAG);
                        let selection = $getSelection();
                        if (!selection) {
                          return;
                        }
                        if (
                          !$isRangeSelection(selection) ||
                          selection.isCollapsed()
                        ) {
                          $setBlocksType(selection, () => $createCodeNode());
                        } else {
                          const textContent = selection.getTextContent();
                          const codeNode = $createCodeNode();
                          selection.insertNodes([codeNode]);
                          selection = $getSelection();
                          if ($isRangeSelection(selection)) {
                            selection.insertRawText(textContent);
                          }
                        }
                      });
                      break;
                    case 'quote':
                      editor.update(() => {
                        const selection = $getSelection();
                        $setBlocksType(selection, () => $createQuoteNode());
                      });
                      break;
                    default:
                    // TODO
                  }
                }
              }}
            >
              {turnIntoItems.map(({ icon, label, value: itemValue }) => (
                <DropdownMenuRadioItem
                  key={itemValue}
                  className="min-w-45"
                  value={itemValue}
                >
                  <div className="mr-2 flex size-5 items-center justify-center rounded-sm border border-foreground/15 bg-white p-0.5 text-subtle-foreground [&_svg]:size-3">
                    {icon}
                  </div>
                  {label}
                </DropdownMenuRadioItem>
              ))}
            </DropdownMenuRadioGroup>
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenuPortal>
    </DropdownMenu>
  );
}
