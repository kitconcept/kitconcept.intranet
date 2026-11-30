/**
 * OVERRIDE block-suggestion.tsx
 * REASON: Add Person Pill component to render the suggestion author instead of the Avatar/AvatarFallback initial-letter avatar.
 * FILE: https://github.com/plone/aurora/blob/plone-plate-1.0.0-alpha.13/packages/plate/components/ui/block-suggestion.tsx
 * FILE VERSION: @plone/plate 1.0.0-alpha.13
 * DATE: 2026-08-25
 * DEVELOPER: @iFlameing
 * PULL REQUEST: https://github.com/kitconcept/volto-plate/pull/55
 * CHANGELOG:
 *  - Render suggestion author with PersonPill instead of initials avatar (#55) @iFlameing
 *
 */
import * as React from 'react';

import type { TResolvedSuggestion } from '@platejs/suggestion';

import {
  acceptSuggestion,
  getSuggestionKey,
  keyId2SuggestionId,
  rejectSuggestion,
} from '@platejs/suggestion';
import { CheckIcon, MinusIcon, PlusIcon, XIcon } from 'lucide-react';
import {
  type NodeEntry,
  type Path,
  type TElement,
  type TSuggestionElement,
  type TSuggestionText,
  ElementApi,
  KEYS,
  PathApi,
  TextApi,
} from 'platejs';
import { useEditorPlugin } from 'platejs/react';

import { Button } from '@plone/plate/components/ui/button';
import { cn } from '@plone/plate/lib/utils';
import { usePlatePlugins } from '@plone/plate/components/editor/plate-plugins-context';
import { type TDiscussion } from '@plone/plate/components/editor/plugins/discussion-kit';
import {
  SuggestionPlugin,
  suggestionPlugin,
} from '@plone/plate/components/editor/plugins/suggestion-kit';

import {
  type TComment,
  Comment,
  formatCommentDate,
} from '@plone/plate/components/ui/comment';

// === START CUSTOMIZATION ===
// Customization of @plone/plate's components/ui/block-suggestion.tsx:
// render the suggestion author with the shared PersonPill component
// instead of the Avatar/AvatarFallback initial-letter avatar.
import PersonPill from '@kitconcept/volto-plate/components/PersonPill/PersonPill';
// === END CUSTOMIZATION ===

export interface ResolvedSuggestion extends TResolvedSuggestion {
  comments: TComment[];
}

const BLOCK_SUGGESTION = '__block__';

const TYPE_TEXT_MAP: Record<string, (node?: TElement) => string> = {
  [KEYS.audio]: () => 'Audio',
  [KEYS.blockquote]: () => 'Blockquote',
  [KEYS.callout]: () => 'Callout',
  [KEYS.codeBlock]: () => 'Code Block',
  [KEYS.column]: () => 'Column',
  [KEYS.file]: () => 'File',
  [KEYS.h1]: () => `Heading 1`,
  [KEYS.h2]: () => `Heading 2`,
  [KEYS.h3]: () => `Heading 3`,
  [KEYS.h4]: () => `Heading 4`,
  [KEYS.h5]: () => `Heading 5`,
  [KEYS.h6]: () => `Heading 6`,
  [KEYS.hr]: () => 'Horizontal Rule',
  [KEYS.img]: () => 'Image',
  [KEYS.mediaEmbed]: () => 'Media',
  [KEYS.p]: (node) => {
    if (node?.[KEYS.listType] === KEYS.listTodo) return 'Todo List';
    if (node?.[KEYS.listType] === KEYS.ol) return 'Ordered List';
    if (node?.[KEYS.listType] === KEYS.ul) return 'List';

    return 'Paragraph';
  },
  [KEYS.table]: () => 'Table',
  [KEYS.toc]: () => 'Table of Contents',
  [KEYS.toggle]: () => 'Toggle',
  [KEYS.video]: () => 'Video',
};

export function BlockSuggestion({ element }: { element: TSuggestionElement }) {
  const suggestionData = element.suggestion;

  if (suggestionData?.isLineBreak) return null;

  const isRemove = suggestionData?.type === 'remove';

  return (
    <div
      className={cn(
        `
          pointer-events-none absolute inset-0 z-1 border-2 border-quanta-emerald/80
          transition-opacity
        `,
        isRemove && 'border-quanta-rose/60',
      )}
      contentEditable={false}
    />
  );
}

export function BlockSuggestionCard({
  idx,
  isLast,
  suggestion,
}: {
  idx: number;
  isLast: boolean;
  suggestion: ResolvedSuggestion;
}) {
  const { api, editor } = useEditorPlugin(SuggestionPlugin);
  const { currentUserId, users } = usePlatePlugins();
  const userInfo = users[suggestion.userId];
  const canManageSuggestion = !!currentUserId;

  const accept = (suggestion: ResolvedSuggestion) => {
    api.suggestion.withoutSuggestions(() => {
      acceptSuggestion(editor, suggestion);
    });
  };

  const reject = (suggestion: ResolvedSuggestion) => {
    api.suggestion.withoutSuggestions(() => {
      rejectSuggestion(editor, suggestion);
    });
  };

  const suggestionText2Array = (text: string) => {
    if (text === BLOCK_SUGGESTION) return ['line breaks'];

    return text.split(BLOCK_SUGGESTION).filter(Boolean);
  };

  const [editingId, setEditingId] = React.useState<string | null>(null);

  return (
    <div key={`${suggestion.suggestionId}-${idx}`} className="relative">
      <div className="flex flex-col px-4 pt-[13px] pb-3.5">
        <div className="relative flex items-start gap-2.5">
          {/* === START CUSTOMIZATION ===
              Original rendered:
                <Avatar className="size-8">
                  <AvatarImage alt={userInfo?.name} src={userInfo?.avatarUrl} />
                  <AvatarFallback>{userInfo?.name?.[0]}</AvatarFallback>
                </Avatar>
                <div ...><h4>{userInfo?.name}</h4><span>{formatCommentDate(...)}</span></div>
              Replaced with PersonPill, which already renders name + subheading. */}
          <PersonPill
            fullname={userInfo?.name}
            id={userInfo?.id ?? suggestion.userId}
            portrait={userInfo?.avatarUrl}
            subheading={formatCommentDate(new Date(suggestion.createdAt))}
          />
          {/* === END CUSTOMIZATION === */}
        </div>

        <div className="relative mt-3 mb-4">
          <div className="flex flex-col gap-3">
            {suggestion.type === 'remove' && (
              <React.Fragment>
                {suggestionText2Array(suggestion.text!).map((text, index) => (
                  <div key={index} className="flex flex-col gap-2">
                    <span
                      className={`
                        flex items-center gap-1.5 text-xs leading-none font-bold tracking-wider
                        text-quanta-rose uppercase
                      `}
                    >
                      <MinusIcon className="size-3" />
                      Deletion
                    </span>

                    <p className="text-sm! leading-normal! text-foreground">
                      Suggested removing{' '}
                      <span className="font-semibold text-quanta-rose">
                        &ldquo;{text}&rdquo;
                      </span>
                    </p>
                  </div>
                ))}
              </React.Fragment>
            )}

            {suggestion.type === 'insert' && (
              <React.Fragment>
                {suggestionText2Array(suggestion.newText!).map(
                  (text, index) => (
                    <div key={index} className="flex flex-col gap-2">
                      <span
                        className={`
                          flex items-center gap-1.5 text-xs leading-none font-bold tracking-wider
                          text-quanta-emerald uppercase
                        `}
                      >
                        <PlusIcon className="size-3" />
                        Insertion
                      </span>

                      <p className="text-sm! leading-normal! text-foreground">
                        Suggested adding{' '}
                        <span className="font-semibold text-quanta-emerald">
                          &ldquo;{text || 'line breaks'}&rdquo;
                        </span>
                      </p>
                    </div>
                  ),
                )}
              </React.Fragment>
            )}

            {suggestion.type === 'replace' && (
              <div className="flex flex-col gap-2">
                {suggestionText2Array(suggestion.newText!).map(
                  (text, index) => (
                    <React.Fragment key={index}>
                      <div
                        key={index}
                        className="flex items-start gap-2 text-quanta-emerald"
                      >
                        <span className="text-sm">with:</span>
                        <span className="text-sm">{text || 'line breaks'}</span>
                      </div>
                    </React.Fragment>
                  ),
                )}

                {suggestionText2Array(suggestion.text!).map((text, index) => (
                  <React.Fragment key={index}>
                    <div key={index} className="flex items-start gap-2">
                      <span className="text-sm text-muted-foreground">
                        {index === 0 ? 'Replace:' : 'Delete:'}
                      </span>
                      <span className="text-sm">{text || 'line breaks'}</span>
                    </div>
                  </React.Fragment>
                ))}
              </div>
            )}

            {suggestion.type === 'update' && (
              <div className="flex items-center gap-2">
                {/* START CUSTOMIZATION */}
                <span className="text-sm text-muted-foreground">
                  {[
                    ...Object.keys(suggestion.properties ?? {}).map(
                      (key) => `Un${key}`,
                    ),
                    ...Object.keys(suggestion.newProperties ?? {}).map(
                      (key) => key.charAt(0).toUpperCase() + key.slice(1),
                    ),
                  ].join(', ')}
                </span>
                {/* END CUSTOMIZATION */}
                <span className="text-sm">{suggestion.newText}</span>
              </div>
            )}
          </div>
        </div>

        {suggestion.comments.map((comment, index) => (
          <Comment
            key={comment.id ?? index}
            comment={comment}
            discussionLength={suggestion.comments.length}
            documentContent="__suggestion__"
            editingId={editingId}
            index={index}
            setEditingId={setEditingId}
          />
        ))}

        {canManageSuggestion && (
          <div className="flex gap-2">
            <Button
              className={`
                h-8 flex-1 gap-1.5 rounded-md bg-quanta-emerald text-sm! font-semibold text-white
                hover:bg-quanta-turtle
              `}
              onClick={() => accept(suggestion)}
            >
              <CheckIcon className="size-3.5 stroke-2" />
              Accept
            </Button>

            <Button
              className={`
                h-8 flex-1 gap-1.5 rounded-md border border-border bg-background text-sm!
                font-semibold text-foreground
                hover:bg-muted
              `}
              onClick={() => reject(suggestion)}
            >
              <XIcon className="size-3.5 text-muted-foreground" />
              Reject
            </Button>
          </div>
        )}
      </div>

      {!isLast && <div className="h-px w-full bg-muted" />}
    </div>
  );
}

export const useResolveSuggestion = (
  suggestionNodes: NodeEntry<TElement | TSuggestionText>[],
  blockPath: Path,
) => {
  const { discussions } = usePlatePlugins();

  const { api, editor, getOption, setOption } =
    useEditorPlugin(suggestionPlugin);

  suggestionNodes.forEach(([node]) => {
    const id = api.suggestion.nodeId(node);
    const map = getOption('uniquePathMap');

    if (!id) return;

    const previousPath = map.get(id);

    // If there are no suggestion nodes in the corresponding path in the map, then update it.
    if (PathApi.isPath(previousPath)) {
      const nodes = api.suggestion.node({ id, at: previousPath, isText: true });
      const parentNode = api.node(previousPath);
      let lineBreakId: string | null = null;

      if (parentNode && ElementApi.isElement(parentNode[0])) {
        lineBreakId = api.suggestion.nodeId(parentNode[0]) ?? null;
      }

      if (!nodes && lineBreakId !== id) {
        return setOption('uniquePathMap', new Map(map).set(id, blockPath));
      }

      return;
    }
    setOption('uniquePathMap', new Map(map).set(id, blockPath));
  });

  const resolvedSuggestion: ResolvedSuggestion[] = React.useMemo(() => {
    const map = getOption('uniquePathMap');

    if (suggestionNodes.length === 0) return [];

    const suggestionIds = new Set(
      suggestionNodes
        .flatMap(([node]) => {
          if (TextApi.isText(node)) {
            const dataList = api.suggestion.dataList(node);
            const includeUpdate = dataList.some(
              (data) => data.type === 'update',
            );

            if (!includeUpdate) return api.suggestion.nodeId(node);

            return dataList
              .filter((data) => data.type === 'update')
              .map((d) => d.id);
          }
          if (ElementApi.isElement(node)) {
            return api.suggestion.nodeId(node);
          }

          // === START CUSTOMIZATION ===
          return undefined;
          // === END CUSTOMIZATION ===
        })
        .filter(Boolean),
    );

    const res: ResolvedSuggestion[] = [];

    suggestionIds.forEach((id) => {
      if (!id) return;

      const path = map.get(id);

      if (!path || !PathApi.isPath(path)) return;
      if (!PathApi.equals(path, blockPath)) return;

      const entries = [
        ...editor.api.nodes<TElement | TSuggestionText>({
          at: [],
          mode: 'all',
          match: (n) =>
            (n[KEYS.suggestion] && n[getSuggestionKey(id)]) ||
            api.suggestion.nodeId(n as TElement) === id,
        }),
      ];

      // move line break to the end
      entries.sort(([, path1], [, path2]) => {
        return PathApi.isChild(path1, path2) ? -1 : 1;
      });

      let newText = '';
      let text = '';
      let properties: any = {};
      let newProperties: any = {};

      // overlapping suggestion
      entries.forEach(([node]) => {
        if (TextApi.isText(node)) {
          const dataList = api.suggestion.dataList(node);

          dataList.forEach((data) => {
            if (data.id !== id) return;

            switch (data.type) {
              case 'insert': {
                newText += node.text;

                break;
              }
              case 'remove': {
                text += node.text;

                break;
              }
              case 'update': {
                properties = {
                  ...properties,
                  ...data.properties,
                };

                newProperties = {
                  ...newProperties,
                  ...data.newProperties,
                };

                newText += node.text;

                break;
              }
              // No default
            }
          });
        } else {
          const lineBreakData = api.suggestion.isBlockSuggestion(node)
            ? node.suggestion
            : undefined;

          if (lineBreakData?.id !== keyId2SuggestionId(id)) return;
          if (lineBreakData.type === 'insert') {
            newText += lineBreakData.isLineBreak
              ? BLOCK_SUGGESTION
              : BLOCK_SUGGESTION + TYPE_TEXT_MAP[node.type](node);
          } else if (lineBreakData.type === 'remove') {
            text += lineBreakData.isLineBreak
              ? BLOCK_SUGGESTION
              : BLOCK_SUGGESTION + TYPE_TEXT_MAP[node.type](node);
          }
        }
      });

      if (entries.length === 0) return;

      /* START CUSTOMIZATION */
      // take the data of this suggestion, not of the last one on the node
      const nodeData =
        api.suggestion
          .dataList(entries[0][0] as TSuggestionText)
          .find((data) => data.id === id) ??
        api.suggestion.suggestionData(entries[0][0]);
      /* END CUSTOMIZATION */

      if (!nodeData) return;

      const comments =
        discussions.find((s: TDiscussion) => s.id === id)?.comments || [];
      const createdAt = new Date(nodeData.createdAt);

      const keyId = getSuggestionKey(id);

      if (nodeData.type === 'update') {
        return res.push({
          comments,
          createdAt,
          keyId,
          newProperties,
          newText,
          properties,
          suggestionId: keyId2SuggestionId(id),
          type: 'update',
          userId: nodeData.userId,
        });
      }
      if (newText.length > 0 && text.length > 0) {
        return res.push({
          comments,
          createdAt,
          keyId,
          newText,
          suggestionId: keyId2SuggestionId(id),
          text,
          type: 'replace',
          userId: nodeData.userId,
        });
      }
      if (newText.length > 0) {
        return res.push({
          comments,
          createdAt,
          keyId,
          newText,
          suggestionId: keyId2SuggestionId(id),
          type: 'insert',
          userId: nodeData.userId,
        });
      }
      if (text.length > 0) {
        return res.push({
          comments,
          createdAt,
          keyId,
          suggestionId: keyId2SuggestionId(id),
          text,
          type: 'remove',
          userId: nodeData.userId,
        });
      }
    });

    return res;
  }, [
    api.suggestion,
    blockPath,
    discussions,
    editor.api,
    getOption,
    suggestionNodes,
  ]);

  return resolvedSuggestion;
};

export const isResolvedSuggestion = (
  suggestion: ResolvedSuggestion | TDiscussion,
): suggestion is ResolvedSuggestion => {
  return 'suggestionId' in suggestion;
};
