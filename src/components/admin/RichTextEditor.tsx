"use client";

import { useEditor, EditorContent, useEditorState, type Editor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Image from "@tiptap/extension-image";
import Placeholder from "@tiptap/extension-placeholder";
import { TableKit } from "@tiptap/extension-table";
import { useState } from "react";
import MediaPicker from "./MediaPicker";

export interface LinkTarget {
  id: number;
  title: string;
  path: string;
  keyword: string;
}

interface Props {
  value: string;
  onChange: (html: string) => void;
  placeholder?: string;
  /** Published posts offered as internal link suggestions. */
  linkTargets?: LinkTarget[];
}

function Btn({ onClick, active, label, children, disabled }: { onClick: () => void; active?: boolean; label: string; children: React.ReactNode; disabled?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      aria-pressed={active}
      title={label}
      className={`grid h-8 min-w-8 place-items-center rounded-md px-1.5 text-sm font-semibold disabled:opacity-40 ${active ? "bg-ink text-white" : "text-ink-2 hover:bg-surface hover:text-ink"}`}
    >
      {children}
    </button>
  );
}

const Icon = ({ d }: { d: string }) => (
  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={d} />
  </svg>
);

const chip = "h-7 rounded-md border border-line bg-white px-2 text-xs font-semibold text-ink-2 hover:border-ink-3 hover:text-ink";

function Toolbar({ editor, onImage, source, toggleSource, linkTargets }: { editor: Editor; onImage: () => void; source: boolean; toggleSource: () => void; linkTargets: LinkTarget[] }) {
  const st = useEditorState({
    editor,
    selector: ({ editor: e }) => ({
      h2: e.isActive("heading", { level: 2 }),
      h3: e.isActive("heading", { level: 3 }),
      h4: e.isActive("heading", { level: 4 }),
      bold: e.isActive("bold"),
      italic: e.isActive("italic"),
      underline: e.isActive("underline"),
      strike: e.isActive("strike"),
      code: e.isActive("code"),
      link: e.isActive("link"),
      ul: e.isActive("bulletList"),
      ol: e.isActive("orderedList"),
      quote: e.isActive("blockquote"),
      codeBlock: e.isActive("codeBlock"),
      table: e.isActive("table"),
      image: e.isActive("image"),
      imageAlt: (e.getAttributes("image").alt as string) ?? "",
      canUndo: e.can().undo(),
      canRedo: e.can().redo(),
      href: (e.getAttributes("link").href as string) ?? "",
      rel: (e.getAttributes("link").rel as string) ?? "",
      selectedText: e.state.doc.textBetween(e.state.selection.from, e.state.selection.to, " "),
    }),
  });
  const [linkOpen, setLinkOpen] = useState(false);
  const [href, setHref] = useState("");
  const [nofollow, setNofollow] = useState(false);
  const [sponsored, setSponsored] = useState(false);
  const c = () => editor.chain().focus();

  const openLink = () => {
    setHref(st.href);
    setNofollow(/\bnofollow\b/.test(st.rel));
    setSponsored(/\bsponsored\b/.test(st.rel));
    setLinkOpen((v) => !v);
  };

  const applyLink = (value = href) => {
    const v = value.trim();
    if (!v) c().extendMarkRange("link").unsetLink().run();
    else {
      const rel = [nofollow ? "nofollow" : "", sponsored ? "sponsored" : ""].filter(Boolean).join(" ") || null;
      c()
        .extendMarkRange("link")
        .setLink({ href: /^(https?:|mailto:|tel:|\/|#)/i.test(v) ? v : `https://${v}`, rel })
        // Put the cursor after the link so the next keystroke does not overwrite the linked words.
        .command(({ tr, commands }) => commands.setTextSelection(tr.selection.to))
        .run();
    }
    setLinkOpen(false);
  };

  // Suggest posts to link to: match what is typed in the URL box, or the selected words.
  const needle = (href && !/^(https?:|\/)/i.test(href) ? href : st.selectedText).toLowerCase().trim();
  const suggestions = linkOpen
    ? linkTargets
        .filter((t) => !needle || t.title.toLowerCase().includes(needle) || t.keyword.toLowerCase().includes(needle) || needle.split(/\s+/).some((w) => w.length > 3 && t.title.toLowerCase().includes(w)))
        .slice(0, 5)
    : [];
  const isExternal = /^https?:\/\//i.test(href);

  return (
    <div className="sticky top-[57px] z-10 border-b border-line bg-white/95 backdrop-blur">
      <div className="flex flex-wrap items-center gap-0.5 px-2 py-1.5">
        <Btn label="Paragraph" active={false} onClick={() => c().setParagraph().run()} disabled={source}>P</Btn>
        <Btn label="Heading 2" active={st.h2} onClick={() => c().toggleHeading({ level: 2 }).run()} disabled={source}>H2</Btn>
        <Btn label="Heading 3" active={st.h3} onClick={() => c().toggleHeading({ level: 3 }).run()} disabled={source}>H3</Btn>
        <Btn label="Heading 4" active={st.h4} onClick={() => c().toggleHeading({ level: 4 }).run()} disabled={source}>H4</Btn>
        <span className="mx-1 h-5 w-px bg-line" />
        <Btn label="Bold" active={st.bold} onClick={() => c().toggleBold().run()} disabled={source}><b>B</b></Btn>
        <Btn label="Italic" active={st.italic} onClick={() => c().toggleItalic().run()} disabled={source}><i className="font-serif">I</i></Btn>
        <Btn label="Underline" active={st.underline} onClick={() => c().toggleUnderline().run()} disabled={source}><u>U</u></Btn>
        <Btn label="Strikethrough" active={st.strike} onClick={() => c().toggleStrike().run()} disabled={source}><s>S</s></Btn>
        <Btn label="Inline code" active={st.code} onClick={() => c().toggleCode().run()} disabled={source}><Icon d="m8 7-5 5 5 5M16 7l5 5-5 5" /></Btn>
        <Btn label="Link" active={st.link || linkOpen} disabled={source} onClick={openLink}>
          <Icon d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" />
        </Btn>
        <span className="mx-1 h-5 w-px bg-line" />
        <Btn label="Bulleted list" active={st.ul} onClick={() => c().toggleBulletList().run()} disabled={source}><Icon d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01" /></Btn>
        <Btn label="Numbered list" active={st.ol} onClick={() => c().toggleOrderedList().run()} disabled={source}><Icon d="M10 6h10M10 12h10M10 18h10M4 4v4M3 18h3l-3 3h3" /></Btn>
        <Btn label="Quote" active={st.quote} onClick={() => c().toggleBlockquote().run()} disabled={source}><Icon d="M7 7h4v4c0 3-2 5-4 5M14 7h4v4c0 3-2 5-4 5" /></Btn>
        <Btn label="Code block" active={st.codeBlock} onClick={() => c().toggleCodeBlock().run()} disabled={source}><Icon d="M4 4h16v16H4zM9 9l-2 3 2 3M15 9l2 3-2 3" /></Btn>
        <Btn label="Insert table" active={st.table} onClick={() => c().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()} disabled={source || st.table}><Icon d="M3 5h18v14H3zM3 10h18M3 15h18M9 5v14M15 5v14" /></Btn>
        <Btn label="Divider" onClick={() => c().setHorizontalRule().run()} disabled={source}><Icon d="M3 12h18" /></Btn>
        <Btn label="Insert image" onClick={onImage} disabled={source}><Icon d="M4 5h16v14H4zM4 15l4-4 4 4 3-3 5 5M15 9h.01" /></Btn>
        <span className="mx-1 h-5 w-px bg-line" />
        <Btn label="Undo" onClick={() => c().undo().run()} disabled={source || !st.canUndo}><Icon d="M9 14 4 9l5-5M4 9h11a5 5 0 0 1 0 10h-3" /></Btn>
        <Btn label="Redo" onClick={() => c().redo().run()} disabled={source || !st.canRedo}><Icon d="m15 14 5-5-5-5M20 9H9a5 5 0 0 0 0 10h3" /></Btn>
        <div className="ml-auto">
          <Btn label={source ? "Back to visual editor" : "Edit HTML"} active={source} onClick={toggleSource}>
            <span className="px-1 text-xs">HTML</span>
          </Btn>
        </div>
      </div>

      {linkOpen && !source ? (
        <div className="space-y-2 border-t border-line px-3 py-2.5">
          <div className="flex items-center gap-2">
            <input
              autoFocus
              value={href}
              onChange={(e) => setHref(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  applyLink();
                }
                if (e.key === "Escape") setLinkOpen(false);
              }}
              placeholder="Paste a URL, or type to search your posts"
              aria-label="Link URL"
              className="h-9 flex-1 rounded-md border border-line px-3 text-sm focus:border-brand focus:outline-none"
            />
            <button type="button" onClick={() => applyLink()} className="h-9 rounded-md bg-brand px-3 text-sm font-semibold text-white">Apply</button>
            {st.link ? (
              <button type="button" onClick={() => { c().extendMarkRange("link").unsetLink().run(); setLinkOpen(false); }} className="h-9 rounded-md px-3 text-sm font-semibold text-bad hover:bg-bad/10">
                Remove link
              </button>
            ) : null}
          </div>
          {suggestions.length ? (
            <div>
              <p className="mb-1 text-xs font-semibold text-ink-3">Link to one of your posts</p>
              <ul className="flex flex-col gap-1">
                {suggestions.map((t) => (
                  <li key={t.id}>
                    <button type="button" onClick={() => applyLink(t.path)} className="flex w-full items-center justify-between gap-3 rounded-md px-2 py-1.5 text-left text-sm hover:bg-surface">
                      <span className="truncate font-medium">{t.title}</span>
                      <span className="shrink-0 text-xs text-ink-3">{t.path}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
          {isExternal ? (
            <div className="flex flex-wrap gap-x-5 gap-y-1 text-xs text-ink-2">
              <label className="flex items-center gap-1.5">
                <input type="checkbox" checked={nofollow} onChange={(e) => setNofollow(e.target.checked)} className="accent-[var(--color-brand)]" />
                nofollow (you don&rsquo;t vouch for this site)
              </label>
              <label className="flex items-center gap-1.5">
                <input type="checkbox" checked={sponsored} onChange={(e) => setSponsored(e.target.checked)} className="accent-[var(--color-brand)]" />
                sponsored (paid or affiliate link)
              </label>
            </div>
          ) : null}
        </div>
      ) : null}

      {st.image && !source ? (
        <div className="flex items-center gap-2 border-t border-line px-3 py-2">
          <label htmlFor="img-alt" className="text-xs font-semibold text-ink-2">Alt text</label>
          <input
            id="img-alt"
            value={st.imageAlt}
            onChange={(e) => editor.chain().updateAttributes("image", { alt: e.target.value }).run()}
            placeholder="Describe what this image shows"
            className="h-8 flex-1 rounded-md border border-line px-2.5 text-sm focus:border-brand focus:outline-none"
          />
          <button type="button" className={chip} onClick={() => c().deleteSelection().run()}>Remove image</button>
        </div>
      ) : null}

      {st.table && !source ? (
        <div className="flex flex-wrap items-center gap-1.5 border-t border-line px-3 py-2">
          <span className="mr-1 text-xs font-semibold text-ink-2">Table</span>
          <button type="button" className={chip} onClick={() => c().addRowAfter().run()}>Add row</button>
          <button type="button" className={chip} onClick={() => c().addColumnAfter().run()}>Add column</button>
          <button type="button" className={chip} onClick={() => c().deleteRow().run()}>Delete row</button>
          <button type="button" className={chip} onClick={() => c().deleteColumn().run()}>Delete column</button>
          <button type="button" className={chip} onClick={() => c().toggleHeaderRow().run()}>Toggle header row</button>
          <button type="button" className={`${chip} text-bad`} onClick={() => c().deleteTable().run()}>Delete table</button>
        </div>
      ) : null}
    </div>
  );
}

export default function RichTextEditor({ value, onChange, placeholder = "Start writing…", linkTargets = [] }: Props) {
  const [source, setSource] = useState(false);
  const [html, setHtml] = useState(value);
  const [picker, setPicker] = useState(false);

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3, 4] },
        link: { openOnClick: false, autolink: true, defaultProtocol: "https", HTMLAttributes: { rel: null, target: null } },
      }),
      Image.configure({ inline: false, allowBase64: false }),
      TableKit.configure({ table: { resizable: false, HTMLAttributes: {} } }),
      Placeholder.configure({ placeholder }),
    ],
    content: value,
    editorProps: { attributes: { class: "article-body" } },
    onUpdate: ({ editor: e }) => {
      const out = e.getHTML();
      setHtml(out);
      onChange(out === "<p></p>" ? "" : out);
    },
  });

  if (!editor) {
    return <div className="min-h-[480px] rounded-xl border border-line bg-white" />;
  }

  return (
    <div className="editor-content rounded-xl border border-line bg-white focus-within:border-brand">
      <Toolbar
        editor={editor}
        onImage={() => setPicker(true)}
        source={source}
        linkTargets={linkTargets}
        toggleSource={() => {
          if (source) editor.commands.setContent(html, { emitUpdate: true });
          else setHtml(editor.getHTML());
          setSource((v) => !v);
        }}
      />
      {source ? (
        <textarea
          value={html}
          onChange={(e) => {
            setHtml(e.target.value);
            onChange(e.target.value);
          }}
          spellCheck={false}
          className="block min-h-[480px] w-full resize-y rounded-b-xl p-5 font-mono text-sm leading-relaxed focus:outline-none"
          aria-label="HTML source"
        />
      ) : (
        <EditorContent editor={editor} />
      )}
      <MediaPicker
        open={picker}
        onClose={() => setPicker(false)}
        title="Insert image"
        onSelect={(img) => editor.chain().focus().setImage({ src: img.url, alt: img.alt }).run()}
      />
    </div>
  );
}
