"use client";

import { useActionState, useOptimistic, useState, useTransition, type ReactNode } from "react";
import Link from "next/link";
import { FlagIcon, HomeIcon, MagnifyingGlassIcon, PencilSquareIcon, PlusIcon, SpeakerWaveIcon, TrashIcon } from "@heroicons/react/24/outline";
import { BookmarkIcon as BookmarkOutline } from "@heroicons/react/24/outline";
import { BookmarkIcon as BookmarkSolid } from "@heroicons/react/24/solid";
import clsx from "clsx";
import { toast } from "sonner";
import { reportWord, toggleSaveAction } from "@/app/lib/actions";
import { REPORT_CATEGORIES, type Definition, type DefinitionGroup, type Relation, type State, type Word, type WordDetail } from "@/app/lib/definitions";
import { Badge, Button, Card, Field, Notice, Select, Textarea, buttonClass } from "@/components/ui/neobrutalism";

const searchHref = (headword: string) => `/word/${encodeURIComponent(headword)}?from=search`;

export function WordThumb({
  src,
  headword,
  size = "lg",
}: {
  src: string | null;
  headword: string;
  size?: "sm" | "lg" | "square" | "panel";
}) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const panel = size === "panel";
  const box = panel
    ? "h-full min-h-56 w-full"
    : clsx(
        "shrink-0 overflow-hidden rounded-base border-2 border-border shadow-shadow",
        size === "square" ? "aspect-square w-full max-w-44 sm:max-w-none" : size === "lg" ? "size-28 sm:size-36" : "size-14",
      );

  if (!src || failedSrc === src) {
    return (
      <div
        aria-hidden="true"
        className={clsx(
          box,
          "flex items-center justify-center bg-main font-heading",
          panel ? "text-9xl" : size === "square" || size === "lg" ? "text-5xl" : "text-2xl",
        )}
      >
        {headword.charAt(0).toUpperCase()}
      </div>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={`Hình minh họa cho từ ${headword}`}
      loading="lazy"
      onError={() => setFailedSrc(src)}
      className={clsx(box, "bg-secondary-background object-cover")}
    />
  );
}

export function AudioButton({ text, label = "Nghe" }: { text: string; label?: string }) {
  const [speaking, setSpeaking] = useState(false);

  function speak() {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      toast.error("Trình duyệt của bạn không hỗ trợ phát âm.");
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "en-US";
    utterance.rate = 0.9;
    utterance.onstart = () => setSpeaking(true);
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);
    window.speechSynthesis.speak(utterance);
  }

  return (
    <Button type="button" variant={speaking ? "default" : "dark"} size="sm" aria-label={`${label} phát âm: ${text}`} onClick={speak}>
      <SpeakerWaveIcon />
      {label}
    </Button>
  );
}

export function TranslationPill({ translations }: { translations: string[] }) {
  if (translations.length === 0) return null;
  return (
    <p className="flex w-fit max-w-full items-center gap-3 rounded-base border-2 border-border bg-main px-4 py-2 text-lg font-heading shadow-shadow">
      <Badge tone="dark">VI</Badge>
      <span className="min-w-0 break-words">{translations.join(", ")}</span>
    </p>
  );
}

export function SaveButton({
  wordId,
  saved,
  compact = false,
  headword,
}: {
  wordId: number;
  saved: boolean;
  compact?: boolean;
  headword?: string;
}) {
  const [optimisticSaved, setOptimisticSaved] = useOptimistic(saved);
  const [pending, startTransition] = useTransition();

  function toggle() {
    startTransition(async () => {
      setOptimisticSaved(!optimisticSaved);
      const formData = new FormData();
      formData.set("wordId", String(wordId));
      const result = (await toggleSaveAction(formData)) as State | undefined;
      if (result?.message) toast.error(result.message);
      else if (result?.success) toast.success(result.success);
    });
  }

  if (compact) {
    return (
      <Button
        type="button"
        variant="danger"
        size="icon"
        disabled={pending}
        aria-label={headword ? `Bỏ lưu từ ${headword}` : "Bỏ lưu từ"}
        title="Bỏ lưu"
        onClick={toggle}
      >
        <TrashIcon />
      </Button>
    );
  }

  return (
    <Button type="button" variant={optimisticSaved ? "default" : "neutral"} disabled={pending} aria-pressed={optimisticSaved} onClick={toggle}>
      {optimisticSaved ? <BookmarkSolid /> : <BookmarkOutline />}
      {optimisticSaved ? "Đã lưu" : "Lưu từ"}
    </Button>
  );
}

function Sense({ def, number }: { def: Definition; number: number }) {
  return (
    <li className="flex gap-4 p-5">
      <span className="flex size-7 shrink-0 items-center justify-center rounded-base border-2 border-border bg-main text-sm font-heading">{number}</span>
      <div className="flex min-w-0 flex-col gap-2">
        {def.definition_vi && (
          <p className="flex items-start gap-2">
            <Badge tone="dark" className="mt-0.5 shrink-0">
              VI
            </Badge>
            <span>{def.definition_vi}</span>
          </p>
        )}
        {def.definition_en && <p className="text-sm text-foreground/70">{def.definition_en}</p>}
        {def.examples.map((example, i) => (
          <div key={i} className="mt-1 border-t-2 border-dashed border-border/35 pt-2.5 text-sm first:mt-1">
            {example.sentence_en && <p className="font-heading">{example.sentence_en}</p>}
            {example.sentence_vi && <p className="mt-1 border-l-4 border-main pl-2.5 text-foreground/85">{example.sentence_vi}</p>}
          </div>
        ))}
      </div>
    </li>
  );
}

const SHOWN_SENSES = 3;

function DefinitionGroups({ groups }: { groups: DefinitionGroup[] }) {
  if (groups.length === 0) {
    return <p className="text-sm text-foreground/70">Từ này chưa có phần giải nghĩa.</p>;
  }

  return (
    <div className="flex flex-col gap-6">
      {groups.map((group) => {
        const hidden = group.definitions.slice(SHOWN_SENSES);
        return (
          <section key={group.pos_en} aria-label={group.pos_vi} className="flex flex-col gap-3">
            <h2 className="flex items-center gap-3 text-xl">
              {group.pos_vi}
              <Badge tone="white">{group.pos_en}</Badge>
            </h2>
            <Card>
              <ol className="divide-y-2 divide-border">
                {group.definitions.slice(0, SHOWN_SENSES).map((def, index) => (
                  <Sense key={def.id} def={def} number={index + 1} />
                ))}
              </ol>
              {hidden.length > 0 && (
                <details className="border-t-2 border-border">
                  <summary className="cursor-pointer p-4 font-heading focus-visible:bg-cyan-mid">Xem thêm {hidden.length} nghĩa</summary>
                  <ol className="divide-y-2 divide-border border-t-2 border-border">
                    {hidden.map((def, index) => (
                      <Sense key={def.id} def={def} number={SHOWN_SENSES + index + 1} />
                    ))}
                  </ol>
                </details>
              )}
            </Card>
          </section>
        );
      })}
    </div>
  );
}

function RelatedWords({ relations }: { relations: Relation[] }) {
  const byType = new Map<string, string[]>();
  for (const relation of relations) {
    byType.set(relation.type_vi, [...(byType.get(relation.type_vi) ?? []), relation.related_word]);
  }

  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-xl">Từ liên quan</h2>
      {[...byType.entries()].map(([type, words]) => (
        <div key={type} className="flex flex-wrap items-center gap-2">
          <span className="w-24 shrink-0 text-sm text-foreground/70">{type}</span>
          {words.map((word) => (
            <Link key={word} href={searchHref(word)} prefetch={false} className={buttonClass({ variant: "neutral", size: "sm" })}>
              {word}
            </Link>
          ))}
        </div>
      ))}
    </section>
  );
}

export function ReportButton({ wordId }: { wordId: number }) {
  const [state, formAction, pending] = useActionState<State, FormData>(reportWord.bind(null, wordId), {});

  return (
    <details className="w-full">
      <summary className={buttonClass({ variant: "neutral", className: "cursor-pointer" })}>
        <FlagIcon />
        Báo lỗi nghĩa
      </summary>
      <form action={formAction} className="mt-3 flex max-w-md flex-col gap-4 rounded-base border-2 border-border bg-cyan-soft p-4">
        {state.message && <Notice tone="error">{state.message}</Notice>}
        {state.success && <Notice tone="success">{state.success}</Notice>}
        <Field label="Hạng mục" htmlFor={`category-${wordId}`} errors={state.errors?.category}>
          <Select id={`category-${wordId}`} name="category" defaultValue="Nghĩa sai" aria-describedby={`category-${wordId}-error`}>
            {REPORT_CATEGORIES.map((category) => (
              <option key={category}>{category}</option>
            ))}
          </Select>
        </Field>
        <Field label="Ghi chú (không bắt buộc)" htmlFor={`note-${wordId}`} errors={state.errors?.note}>
          <Textarea id={`note-${wordId}`} name="note" maxLength={300} aria-describedby={`note-${wordId}-error`} />
        </Field>
        <div>
          <Button type="submit" disabled={pending}>
            {pending ? "Đang gửi..." : "Gửi báo lỗi"}
          </Button>
        </div>
      </form>
    </details>
  );
}

export function WordCard({
  word,
  detail,
  saved,
  currentUserId,
  canEdit,
  thumb,
}: {
  word: Word;
  detail: WordDetail;
  saved: boolean;
  currentUserId: number | null;
  canEdit: boolean;
  thumb: ReactNode;
}) {
  const isOwner = currentUserId !== null && word.created_by === currentUserId;
  const source = word.created_by === null ? "Từ điển" : isOwner ? "Từ của bạn" : "Từ của quản trị viên";

  return (
    <div className="flex flex-col gap-8">
      <Card className="grid overflow-hidden md:grid-cols-[1fr_auto]">
        <div className="flex min-w-0 flex-col gap-4 p-6 sm:p-8">
          <Badge tone="white" className="w-fit">
            {source}
          </Badge>
          <h1 className="break-words text-6xl sm:text-7xl">{word.headword}</h1>

          <div className="flex flex-wrap items-center gap-2">
            <AudioButton text={word.headword} />
            {detail.pronunciations.map((pron, i) => (
              <Badge key={i} tone="white" className="font-mono">
                {pron.ipa}
                {pron.region && ` · ${pron.region}`}
              </Badge>
            ))}
          </div>

          <TranslationPill translations={detail.translations} />

          <div className="flex flex-wrap items-start gap-3">
            {currentUserId !== null ? (
              <SaveButton wordId={word.id} saved={saved} />
            ) : (
              <Link href="/login" className={buttonClass({ variant: "neutral" })}>
                <BookmarkOutline />
                Đăng nhập để lưu từ
              </Link>
            )}
            {canEdit && (
              <Link href={`/words/${word.id}/edit`} className={buttonClass({ variant: "neutral" })}>
                <PencilSquareIcon />
                Chỉnh sửa
              </Link>
            )}
            {currentUserId !== null && !canEdit && <ReportButton wordId={word.id} />}
          </div>
        </div>

        <div className="border-t-2 border-border md:w-72 md:border-l-2 md:border-t-0 lg:w-80">{thumb}</div>
      </Card>

      <DefinitionGroups groups={detail.groups} />

      {detail.relations.length > 0 && <RelatedWords relations={detail.relations} />}
    </div>
  );
}

export function WordNotFound({ keyword, suggestions }: { keyword: string; suggestions: string[] }) {
  return (
    <Card tone="soft" className="flex flex-col items-center gap-5 p-8 text-center">
      <span className="flex size-16 items-center justify-center rounded-base border-2 border-border bg-status-danger shadow-shadow">
        <MagnifyingGlassIcon className="size-8" aria-hidden="true" />
      </span>

      <h1 className="break-all text-3xl">{keyword ? `Không tìm thấy “${keyword}”` : "Không tìm thấy từ"}</h1>
      <p className="max-w-xl">
        {keyword
          ? "Từ này chưa có trong từ điển. Hãy kiểm tra lại chính tả hoặc chọn một gợi ý bên dưới."
          : "Hãy nhập một từ tiếng Anh hợp lệ để tra cứu."}
      </p>

      {suggestions.length > 0 && (
        <div className="flex flex-wrap justify-center gap-2">
          {suggestions.map((suggestion) => (
            <Link key={suggestion} href={searchHref(suggestion)} prefetch={false} className={buttonClass({ variant: "neutral", size: "sm" })}>
              {suggestion}
            </Link>
          ))}
        </div>
      )}

      <div className="flex flex-wrap justify-center gap-3">
        <Link href={keyword ? `/words/new?headword=${encodeURIComponent(keyword)}` : "/words/new"} className={buttonClass()}>
          <PlusIcon />
          Thêm từ mới
        </Link>
        <Link href="/" className={buttonClass({ variant: "neutral" })}>
          <HomeIcon />
          Về trang chủ
        </Link>
      </div>
    </Card>
  );
}
