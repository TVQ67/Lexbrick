// "use client": tệp có state, nút bấm và Web Speech API nên chạy trên trình duyệt
"use client";

// các hook của React: useOptimistic (đổi nút Lưu ngay), useState, useTransition (đang gọi Server Action)
import { useActionState, useOptimistic, useState, useTransition, type ReactNode } from "react";
// Link: liên kết chuyển trang
import Link from "next/link";
// biểu tượng Heroicons: dạng viền (outline) và dạng đặc (solid, dùng khi đã lưu)
import { FlagIcon, MagnifyingGlassIcon, PencilSquareIcon, SpeakerWaveIcon } from "@heroicons/react/24/outline";
import { BookmarkIcon as BookmarkOutline } from "@heroicons/react/24/outline";
import { BookmarkIcon as BookmarkSolid } from "@heroicons/react/24/solid";
// clsx: ghép tên class
import clsx from "clsx";
// toast: hiện thông báo nổi
import { toast } from "sonner";
// toggleSaveAction: Server Action lưu hoặc bỏ lưu từ
import { reportWord, toggleSaveAction } from "@/app/lib/actions";
// các kiểu dữ liệu của từ
import { REPORT_CATEGORIES, type Definition, type DefinitionGroup, type Relation, type State, type Word, type WordDetail } from "@/app/lib/definitions";
// các thành phần giao diện neobrutalism
import { Badge, Button, Card, Field, Notice, Select, Textarea, buttonClass } from "@/components/ui/neobrutalism";

// searchHref: liên kết có ?from=search sẽ ghi lịch sử, nên mọi Link dùng nó đều tắt prefetch để không ghi khi chưa bấm
const searchHref = (headword: string) => `/word/${encodeURIComponent(headword)}?from=search`;

/* ---------- Ảnh minh họa ---------- */

// WordThumb: ảnh minh họa của từ; không có ảnh hoặc ảnh lỗi thì hiện ô màu với chữ cái đầu
export function WordThumb({ src, headword, size = "lg" }: { src: string | null; headword: string; size?: "sm" | "lg" }) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null); // địa chỉ ảnh đã tải lỗi
  // class của khung ảnh theo kích thước
  const box = clsx(
    "shrink-0 overflow-hidden rounded-base border-2 border-border shadow-shadow",
    size === "lg" ? "size-28 sm:size-36" : "size-16",
  );

  // không có ảnh, hoặc ảnh này đã lỗi: hiện chữ cái đầu
  if (!src || failedSrc === src) {
    return (
      <div aria-hidden="true" className={clsx(box, "flex items-center justify-center bg-main font-heading", size === "lg" ? "text-5xl" : "text-2xl")}>
        {headword.charAt(0).toUpperCase()}
      </div>
    );
  }

  return (
    // ảnh nhỏ từ Wikipedia nên dùng thẻ img thường, không qua next/image
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={`Hình minh họa cho từ ${headword}`}
      loading="lazy" // chỉ tải khi cuộn tới
      onError={() => setFailedSrc(src)} // ảnh lỗi thì nhớ lại để hiện ô chữ cái
      className={clsx(box, "bg-secondary-background object-cover")}
    />
  );
}

/* ---------- Phát âm (Web Speech API) ---------- */

// AudioButton: nút nghe phát âm bằng giọng đọc có sẵn của trình duyệt
export function AudioButton({ text, label = "Nghe phát âm" }: { text: string; label?: string }) {
  const [speaking, setSpeaking] = useState(false); // đang đọc hay không

  // speak: đọc chữ thành tiếng
  function speak() {
    // trình duyệt không hỗ trợ thì báo lỗi
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      toast.error("Trình duyệt của bạn không hỗ trợ phát âm.");
      return;
    }

    window.speechSynthesis.cancel(); // dừng lần đọc trước nếu còn

    const utterance = new SpeechSynthesisUtterance(text); // câu cần đọc
    utterance.lang = "en-US"; // giọng tiếng Anh Mỹ
    utterance.rate = 0.9; // đọc chậm hơn một chút cho dễ nghe
    utterance.onstart = () => setSpeaking(true); // bắt đầu đọc
    utterance.onend = () => setSpeaking(false); // đọc xong
    utterance.onerror = () => setSpeaking(false); // lỗi cũng coi như xong

    window.speechSynthesis.speak(utterance); // bắt đầu đọc
  }

  return (
    <Button
      type="button"
      variant={speaking ? "default" : "neutral"} // đang đọc thì đổi màu
      size="icon"
      aria-label={`${label}: ${text}`}
      title={label}
      onClick={speak}
    >
      <SpeakerWaveIcon />
    </Button>
  );
}

/* ---------- Lưu từ ---------- */

// SaveButton: nút lưu hoặc bỏ lưu từ, đổi giao diện ngay rồi mới chờ máy chủ
export function SaveButton({ wordId, saved }: { wordId: number; saved: boolean }) {
  const [optimisticSaved, setOptimisticSaved] = useOptimistic(saved); // trạng thái hiển thị tạm thời
  const [pending, startTransition] = useTransition(); // đang gọi máy chủ

  // toggle: đổi trạng thái lưu
  function toggle() {
    startTransition(async () => {
      setOptimisticSaved(!optimisticSaved); // đổi giao diện ngay

      const formData = new FormData(); // dữ liệu gửi lên Server Action
      formData.set("wordId", String(wordId)); // mã từ cần lưu

      const result = (await toggleSaveAction(formData)) as State | undefined; // gọi Server Action
      if (result?.message) toast.error(result.message); // message là lỗi
      else if (result?.success) toast.success(result.success); // báo thành công
    });
  }

  return (
    <Button type="button" variant={optimisticSaved ? "default" : "neutral"} disabled={pending} aria-pressed={optimisticSaved} onClick={toggle}>
      {/* đã lưu thì hiện dấu trang đặc, chưa lưu thì hiện dấu trang viền */}
      {optimisticSaved ? <BookmarkSolid /> : <BookmarkOutline />}
      {optimisticSaved ? "Đã lưu" : "Lưu từ"}
    </Button>
  );
}

/* ---------- Báo lỗi nghĩa ---------- */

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

/* ---------- Thẻ chi tiết từ ---------- */

function DefinitionItem({ def, number }: { def: Definition; number: number }) {
  return (
    <li className="flex gap-3">
      <span className="mt-0.5 w-6 shrink-0 text-right font-mono text-sm text-foreground/60">{number}.</span>
      <div className="flex min-w-0 flex-col gap-1.5">
        {def.definition_vi && <p>{def.definition_vi}</p>}
        {def.definition_en && <p className="text-sm text-foreground/70">{def.definition_en}</p>}
        {def.examples.map((example, i) => (
          <div key={i} className="border-l-2 border-cyan-deep pl-3 text-sm">
            {example.sentence_en && <p className="italic">{example.sentence_en}</p>}
            {example.sentence_vi && <p className="text-foreground/70">{example.sentence_vi}</p>}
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
            <h2 className="text-lg">
              <Badge tone="soft" className="text-sm">
                {group.pos_vi}
              </Badge>
            </h2>
            <ol className="flex flex-col gap-4">
              {group.definitions.slice(0, SHOWN_SENSES).map((def, index) => (
                <DefinitionItem key={def.id} def={def} number={index + 1} />
              ))}
            </ol>
            {hidden.length > 0 && (
              <details>
                <summary className="cursor-pointer font-heading">Xem thêm {hidden.length} nghĩa</summary>
                <ol className="mt-4 flex flex-col gap-4">
                  {hidden.map((def, index) => (
                    <DefinitionItem key={def.id} def={def} number={SHOWN_SENSES + index + 1} />
                  ))}
                </ol>
              </details>
            )}
          </section>
        );
      })}
    </div>
  );
}

// RelatedWords: các từ liên quan, gom theo loại quan hệ (đồng nghĩa, trái nghĩa, ...)
function RelatedWords({ relations }: { relations: Relation[] }) {
  const byType = new Map<string, string[]>(); // loại quan hệ -> danh sách từ
  for (const relation of relations) {
    byType.set(relation.type_vi, [...(byType.get(relation.type_vi) ?? []), relation.related_word]);
  }

  return (
    <div className="flex flex-col gap-4">
      <h2 className="text-lg">Từ liên quan</h2>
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
    </div>
  );
}

// WordCard: thẻ chi tiết của một từ (ảnh, phiên âm, nghĩa, ví dụ, từ liên quan)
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
  const isOwner = currentUserId !== null && word.created_by === currentUserId; // từ này do chính người xem thêm

  return (
    <Card className="mx-auto max-w-4xl">
      <div className="flex flex-col gap-5 p-6 sm:flex-row">
        {/* ảnh minh họa do trang truyền vào (đang tải thì hiện khung chờ) */}
        {thumb}

        <div className="flex min-w-0 flex-1 flex-col gap-4">
          {/* từ khóa, nút nghe và nhãn "Từ của bạn" */}
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="break-words text-4xl sm:text-5xl">{word.headword}</h1>
            <AudioButton text={word.headword} />
            {isOwner && <Badge tone="soft">Từ của bạn</Badge>}
          </div>

          {/* các phiên âm */}
          {detail.pronunciations.length > 0 && (
            <ul className="flex flex-wrap gap-x-4 gap-y-1">
              {detail.pronunciations.map((pron, i) => (
                <li key={i} className="flex items-center gap-2">
                  <span className="font-mono text-sm">{pron.ipa}</span>
                  {pron.region && <Badge tone="white">{pron.region}</Badge>}
                </li>
              ))}
            </ul>
          )}

          {/* các nghĩa ngắn */}
          {detail.translations.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {detail.translations.map((translation) => (
                <Badge key={translation} tone="default" className="text-sm">
                  {translation}
                </Badge>
              ))}
            </div>
          )}

          {/* nút lưu từ (hoặc mời đăng nhập) và nút chỉnh sửa cho chủ từ */}
          <div className="flex flex-wrap gap-3">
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
      </div>

      {/* phần nghĩa chi tiết */}
      <div className="border-t-2 border-border p-6">
        <DefinitionGroups groups={detail.groups} />
      </div>

      {/* phần từ liên quan, chỉ hiện khi có */}
      {detail.relations.length > 0 && (
        <div className="border-t-2 border-border bg-cyan-soft p-6">
          <RelatedWords relations={detail.relations} />
        </div>
      )}
    </Card>
  );
}

/* ---------- Không tìm thấy ---------- */

// WordNotFound: trang báo không tìm thấy từ, kèm gợi ý nếu có
export function WordNotFound({ keyword, suggestions }: { keyword: string; suggestions: string[] }) {
  return (
    <Card tone="soft" className="mx-auto flex max-w-2xl flex-col items-center gap-4 p-8 text-center">
      {/* biểu tượng kính lúp trong ô đỏ */}
      <span className="flex size-16 items-center justify-center rounded-base border-2 border-border bg-status-danger shadow-shadow">
        <MagnifyingGlassIcon className="size-8" aria-hidden="true" />
      </span>

      <h1 className="text-3xl">Không tìm thấy từ</h1>
      <p className="max-w-md">
        {keyword ? (
          <>
            Từ điển chưa có từ “<strong>{keyword}</strong>”. Hãy kiểm tra chính tả hoặc thử một từ khác.
          </>
        ) : (
          "Hãy nhập một từ tiếng Anh hợp lệ để tra cứu."
        )}
      </p>

      {/* các từ gợi ý */}
      {suggestions.length > 0 && (
        <div className="flex flex-col items-center gap-3">
          <p className="text-sm">Có phải bạn muốn tìm:</p>
          <div className="flex flex-wrap justify-center gap-2">
            {suggestions.map((suggestion) => (
              <Link key={suggestion} href={searchHref(suggestion)} prefetch={false} className={buttonClass({ variant: "neutral", size: "sm" })}>
                {suggestion}
              </Link>
            ))}
          </div>
        </div>
      )}
    </Card>
  );
}
