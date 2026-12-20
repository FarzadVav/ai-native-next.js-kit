"use client";

import { useRef, useState } from "react";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Underline from "@tiptap/extension-underline";
import Link from "@tiptap/extension-link";
import Image from "@tiptap/extension-image";
import TextAlign from "@tiptap/extension-text-align";
import {
  AlignCenterIcon,
  AlignLeftIcon,
  AlignRightIcon,
  BoldIcon,
  Code2Icon,
  CodeIcon,
  Heading2Icon,
  Heading3Icon,
  ImageIcon,
  ItalicIcon,
  Link2Icon,
  ListIcon,
  ListOrderedIcon,
  MinusIcon,
  QuoteIcon,
  Redo2Icon,
  StrikethroughIcon,
  UnderlineIcon,
  Undo2Icon,
  UnlinkIcon,
} from "lucide-react";

import Flex from "@/shared/ui/flex";
import Container from "@/shared/ui/container";
import { Input } from "@/shared/ui/input";
import { toast } from "@/shared/ui/toast";
import { Button } from "@/shared/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/shared/ui/dialog";
import { Field, FieldLabel } from "@/shared/ui/field";
import { isSafeImageUrl } from "../articles.schemas";

type RichTextEditorProps = {
  value: string;
  onChange: (html: string) => void;
  disabled?: boolean;
};

function ToolbarButton({
  active = false,
  disabled = false,
  label,
  onClick,
  children,
}: {
  active?: boolean;
  disabled?: boolean;
  label: string;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <Button
      type="button"
      size="icon-sm"
      variant={active ? "default" : "ghost"}
      disabled={disabled}
      onClick={onClick}
      aria-label={label}
      title={label}
      aria-pressed={active}
    >
      {children}
    </Button>
  );
}

function RichTextEditor({ value, onChange, disabled = false }: RichTextEditorProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [linkDialogOpen, setLinkDialogOpen] = useState(false);
  const [linkUrl, setLinkUrl] = useState("");

  const editor = useEditor({
    immediatelyRender: false,
    editable: !disabled,
    extensions: [
      // StarterKit v3 already ships link and underline; disable them here to configure explicitly.
      StarterKit.configure({
        link: false,
        underline: false,
        heading: {
          levels: [2, 3, 4],
        },
      }),
      Underline,
      Link.configure({
        openOnClick: false,
        autolink: true,
        HTMLAttributes: {
          rel: "noopener noreferrer",
        },
      }),
      Image.configure({
        allowBase64: false,
      }),
      TextAlign.configure({
        types: ["heading", "paragraph"],
      }),
    ],
    content: value,
    editorProps: {
      attributes: {
        class: "article-prose min-h-80 px-space-md py-space-md",
        dir: "rtl",
      },
    },
    onUpdate: ({ editor: currentEditor }) => {
      onChange(currentEditor.getHTML());
    },
  });

  const handleOpenLinkDialog = () => {
    if (!editor) {
      return;
    }
    const existingHref = editor.getAttributes("link").href as string | undefined;
    setLinkUrl(existingHref ?? "https://");
    setLinkDialogOpen(true);
  };

  const handleApplyLink = () => {
    if (!editor) {
      return;
    }

    const trimmed = linkUrl.trim();
    if (!trimmed) {
      editor.chain().focus().extendMarkRange("link").unsetLink().run();
      setLinkDialogOpen(false);
      return;
    }

    if (
      !trimmed.startsWith("/") &&
      !trimmed.startsWith("https://") &&
      !trimmed.startsWith("http://") &&
      !trimmed.startsWith("mailto:")
    ) {
      toast.add({
        title: "نشانی لینک نامعتبر است",
        description: "لینک باید با https://، http://، mailto: یا / شروع شود.",
        type: "error",
      });
      return;
    }

    editor.chain().focus().extendMarkRange("link").setLink({ href: trimmed }).run();
    setLinkDialogOpen(false);
  };

  const handleImageFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file || !editor) {
      return;
    }

    setUploadingImage(true);
    try {
      const formData = new FormData();
      formData.append("file", file);

      const response = await fetch("/api/uploads/articles", {
        method: "POST",
        body: formData,
      });

      const payload = (await response.json()) as {
        success?: boolean;
        message?: string;
        data?: { url?: string };
      };

      if (!response.ok || !payload.success || !payload.data?.url) {
        toast.add({
          title: "آپلود تصویر ناموفق بود",
          description: payload.message ?? "امکان آپلود تصویر در متن مقاله وجود نداشت.",
          type: "error",
        });
        return;
      }

      if (isSafeImageUrl(payload.data.url)) {
        editor.chain().focus().setImage({ src: payload.data.url, alt: file.name }).run();
      }
    } catch {
      toast.add({
        title: "خطا در آپلود تصویر",
        description: "لطفاً اتصال خود را بررسی کرده و دوباره تلاش کنید.",
        type: "error",
      });
    } finally {
      setUploadingImage(false);
    }
  };

  if (!editor) {
    return (
      <Container className="border-input bg-background/40 min-h-80 rounded-lg border p-4 text-sm">
        در حال آماده‌سازی ویرایشگر...
      </Container>
    );
  }

  return (
    <Container className="border-input bg-background/40 overflow-hidden rounded-lg border">
      <Container className="bg-card/80 border-border p-space-sm border-b">
        <Flex alignItems="center" gap="sm" wrap="wrap">
          <ToolbarButton
            label="درشت (Bold)"
            active={editor.isActive("bold")}
            disabled={disabled}
            onClick={() => editor.chain().focus().toggleBold().run()}
          >
            <BoldIcon className="size-4" />
          </ToolbarButton>
          <ToolbarButton
            label="کج (Italic)"
            active={editor.isActive("italic")}
            disabled={disabled}
            onClick={() => editor.chain().focus().toggleItalic().run()}
          >
            <ItalicIcon className="size-4" />
          </ToolbarButton>
          <ToolbarButton
            label="زیرخط (Underline)"
            active={editor.isActive("underline")}
            disabled={disabled}
            onClick={() => editor.chain().focus().toggleUnderline().run()}
          >
            <UnderlineIcon className="size-4" />
          </ToolbarButton>
          <ToolbarButton
            label="خط‌خورده"
            active={editor.isActive("strike")}
            disabled={disabled}
            onClick={() => editor.chain().focus().toggleStrike().run()}
          >
            <StrikethroughIcon className="size-4" />
          </ToolbarButton>

          <ToolbarButton
            label="تیتر بزرگ (H2)"
            active={editor.isActive("heading", { level: 2 })}
            disabled={disabled}
            onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
          >
            <Heading2Icon className="size-4" />
          </ToolbarButton>
          <ToolbarButton
            label="تیتر متوسط (H3)"
            active={editor.isActive("heading", { level: 3 })}
            disabled={disabled}
            onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
          >
            <Heading3Icon className="size-4" />
          </ToolbarButton>

          <ToolbarButton
            label="لیست نقطه‌ای"
            active={editor.isActive("bulletList")}
            disabled={disabled}
            onClick={() => editor.chain().focus().toggleBulletList().run()}
          >
            <ListIcon className="size-4" />
          </ToolbarButton>
          <ToolbarButton
            label="لیست شماره‌دار"
            active={editor.isActive("orderedList")}
            disabled={disabled}
            onClick={() => editor.chain().focus().toggleOrderedList().run()}
          >
            <ListOrderedIcon className="size-4" />
          </ToolbarButton>

          <ToolbarButton
            label="نقل‌قول"
            active={editor.isActive("blockquote")}
            disabled={disabled}
            onClick={() => editor.chain().focus().toggleBlockquote().run()}
          >
            <QuoteIcon className="size-4" />
          </ToolbarButton>
          <ToolbarButton
            label="کد درون‌خطی"
            active={editor.isActive("code")}
            disabled={disabled}
            onClick={() => editor.chain().focus().toggleCode().run()}
          >
            <CodeIcon className="size-4" />
          </ToolbarButton>
          <ToolbarButton
            label="بلوک کد"
            active={editor.isActive("codeBlock")}
            disabled={disabled}
            onClick={() => editor.chain().focus().toggleCodeBlock().run()}
          >
            <Code2Icon className="size-4" />
          </ToolbarButton>
          <ToolbarButton
            label="خط جداکننده"
            disabled={disabled}
            onClick={() => editor.chain().focus().setHorizontalRule().run()}
          >
            <MinusIcon className="size-4" />
          </ToolbarButton>

          <ToolbarButton
            label="چینش راست"
            active={editor.isActive({ textAlign: "right" })}
            disabled={disabled}
            onClick={() => editor.chain().focus().setTextAlign("right").run()}
          >
            <AlignRightIcon className="size-4" />
          </ToolbarButton>
          <ToolbarButton
            label="چینش وسط"
            active={editor.isActive({ textAlign: "center" })}
            disabled={disabled}
            onClick={() => editor.chain().focus().setTextAlign("center").run()}
          >
            <AlignCenterIcon className="size-4" />
          </ToolbarButton>
          <ToolbarButton
            label="چینش چپ"
            active={editor.isActive({ textAlign: "left" })}
            disabled={disabled}
            onClick={() => editor.chain().focus().setTextAlign("left").run()}
          >
            <AlignLeftIcon className="size-4" />
          </ToolbarButton>

          <ToolbarButton
            label="افزودن یا ویرایش لینک"
            active={editor.isActive("link")}
            disabled={disabled}
            onClick={handleOpenLinkDialog}
          >
            <Link2Icon className="size-4" />
          </ToolbarButton>
          {editor.isActive("link") ? (
            <ToolbarButton
              label="حذف لینک"
              disabled={disabled}
              onClick={() => editor.chain().focus().unsetLink().run()}
            >
              <UnlinkIcon className="size-4" />
            </ToolbarButton>
          ) : null}

          <ToolbarButton
            label="آپلود تصویر داخل متن"
            disabled={disabled || uploadingImage}
            onClick={() => fileInputRef.current?.click()}
          >
            <ImageIcon className="size-4" />
          </ToolbarButton>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            className="hidden"
            onChange={handleImageFileChange}
          />

          <ToolbarButton
            label="واگرد (Undo)"
            disabled={disabled || !editor.can().undo()}
            onClick={() => editor.chain().focus().undo().run()}
          >
            <Undo2Icon className="size-4" />
          </ToolbarButton>
          <ToolbarButton
            label="از نو (Redo)"
            disabled={disabled || !editor.can().redo()}
            onClick={() => editor.chain().focus().redo().run()}
          >
            <Redo2Icon className="size-4" />
          </ToolbarButton>
        </Flex>
      </Container>

      <EditorContent editor={editor} />

      <Dialog open={linkDialogOpen} onOpenChange={setLinkDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>درج لینک</DialogTitle>
            <DialogDescription>نشانی اینترنتی مقصد را وارد کنید.</DialogDescription>
          </DialogHeader>
          <Field>
            <FieldLabel htmlFor="editor-link-url">نشانی لینک</FieldLabel>
            <Input
              id="editor-link-url"
              type="url"
              dir="ltr"
              value={linkUrl}
              onChange={(event) => setLinkUrl(event.currentTarget.value)}
              placeholder="https://example.com"
            />
          </Field>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setLinkDialogOpen(false)}>
              انصراف
            </Button>
            <Button type="button" onClick={handleApplyLink}>
              اعمال لینک
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Container>
  );
}

export default RichTextEditor;
