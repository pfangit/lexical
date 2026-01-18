import { CheckListPlugin } from '@lexical/react/LexicalCheckListPlugin';
import { LexicalCollaboration } from '@lexical/react/LexicalCollaborationContext';
import { ContentEditable } from '@lexical/react/LexicalContentEditable';
import { LexicalErrorBoundary } from '@lexical/react/LexicalErrorBoundary';
import { LexicalExtensionComposer } from '@lexical/react/LexicalExtensionComposer';
import { HistoryPlugin } from '@lexical/react/LexicalHistoryPlugin';
import { ListPlugin } from '@lexical/react/LexicalListPlugin';
import { RichTextPlugin } from '@lexical/react/LexicalRichTextPlugin';
import { defineExtension } from 'lexical';
import { useMemo, useState } from 'react';
import { ToolbarContext } from './context/toolbar-context.tsx';
import { nodes } from './nodes.ts';
import { theme } from './theme.ts';
import { FixedToolbarButtons } from './ui/fixed-toolbar-buttons.tsx';

const Editor = () => {
  const app = useMemo(
    () =>
      defineExtension({
        name: 'lexical-editor',
        namespace: 'LEditor',
        nodes: nodes,
        theme: theme,
      }),
    [],
  );

  const [floatingAnchorElem, setFloatingAnchorElem] =
    useState<HTMLDivElement | null>(null);

  const onRef = (_floatingAnchorElem: HTMLDivElement) => {
    if (_floatingAnchorElem !== null) {
      setFloatingAnchorElem(_floatingAnchorElem);
    }
  };

  return (
    <div className="flex flex-col w-full min-h-screen">
      <LexicalCollaboration>
        <LexicalExtensionComposer extension={app} contentEditable={null}>
          <ToolbarContext>
            <div className="bg-white border-l border-r border-gray-200">
              <FixedToolbarButtons />
              <div className="bg-gray-200 relative">
                <RichTextPlugin
                  contentEditable={
                    <div className="">
                      <div ref={onRef}>
                        <ContentEditable
                          aria-placeholder="Enter some collaborative rich text..."
                          placeholder={
                            <div className="absolute editor-padding paragraph inset-0 pointer-events-none text-gray-400">
                              Enter some collaborative rich text...
                            </div>
                          }
                        />
                      </div>
                    </div>
                  }
                  ErrorBoundary={LexicalErrorBoundary}
                />
                <CheckListPlugin />
                <ListPlugin />
                <HistoryPlugin />
                {floatingAnchorElem && <>floating anchor element</>}
              </div>
            </div>
          </ToolbarContext>
        </LexicalExtensionComposer>
      </LexicalCollaboration>
    </div>
  );
};

export default Editor;
