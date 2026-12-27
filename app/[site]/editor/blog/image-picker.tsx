import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { useLocale } from "@/app/_components/locale-provider";
import type { ProjectImage } from "@/lib/content/types";
import type { LocalPhoto } from "@/lib/content/article-archive";
import { newPhoto } from "./local-photos";
import { Icon, Tool } from "./controls";

export function ImagePicker({
  images,
  imageUrls,
  initial,
  choose,
  close,
}: {
  images: ProjectImage[];
  imageUrls: Map<string, string>;
  initial?: ProjectImage;
  choose: (image: ProjectImage, photo?: LocalPhoto) => void;
  close: () => void;
}) {
  const fa = useLocale() === "fa";
  const ref = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const [pending, setPending] = useState<{ photo: LocalPhoto; url: string }>();
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);
  useEffect(
    () => () => {
      if (pending) URL.revokeObjectURL(pending.url);
    },
    [pending],
  );
  async function add(file: File) {
    setLoading(true);
    setFailed(false);
    try {
      const photo = await newPhoto(file);
      if (!ref.current?.open) return;
      setPending({ photo, url: URL.createObjectURL(photo.blob) });
      setSelected(photo.image);
      ref.current.scrollTop = 0;
      ref.current.querySelector(".image-options")?.scrollTo(0, 0);
    } catch {
      setFailed(true);
    } finally {
      setLoading(false);
    }
  }
  const [selected, setSelected] = useState(initial);
  useEffect(() => {
    ref.current?.showModal();
  }, []);
  return (
    <dialog
      ref={ref}
      onClose={close}
      aria-labelledby="gallery-title"
      data-clarity-mask="true"
      className="blog-editor fixed inset-0 m-auto max-h-[85dvh] w-[min(90%,38rem)] rounded-3xl bg-white p-6 text-studio-ink backdrop:bg-studio-ink/40"
    >
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-xl font-bold" id="gallery-title">
          {fa ? "تصاویر بلاگ" : "Blog images"}
        </h2>
        <Tool icon="close" label={fa ? "بستن" : "Close"} onClick={close} />
      </div>
      <input
        hidden
        ref={input}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onChange={(event) => {
          const file = event.target.files?.[0];
          event.target.value = "";
          if (file) void add(file);
        }}
      />
      <button
        className="mb-3 flex items-center gap-2 rounded-full border border-border px-4 py-2 text-sm font-semibold hover:bg-canvas"
        disabled={loading}
        type="button"
        onClick={() => input.current?.click()}
      >
        <Icon name="plus" />
        {loading
          ? fa
            ? "در حال تبدیل…"
            : "Converting…"
          : fa
            ? "افزودن از دستگاه"
            : "Add from device"}
      </button>
      {failed && (
        <p className="mb-3 text-sm text-red-800" role="alert">
          {fa
            ? "تصویر خوانده نشد. یک فایل JPG، PNG یا WebP تا ۲۴ مگابایت انتخاب کنید."
            : "Choose a valid JPG, PNG or WebP up to 24 MB."}
        </p>
      )}
      <div className="image-options grid max-h-[36dvh] grid-cols-3 gap-3 overflow-y-auto p-1 sm:grid-cols-4">
        {(pending ? [pending.photo.image, ...images] : images).map((image) => (
          <button
            type="button"
            className="overflow-hidden rounded-xl aria-pressed:ring-2 aria-pressed:ring-studio-focus aria-pressed:ring-offset-2"
            key={image.src}
            aria-pressed={selected?.src === image.src}
            onClick={() =>
              setSelected(selected?.src === image.src ? selected : image)
            }
          >
            <Image
              {...image}
              src={
                pending?.photo.image.src === image.src
                  ? pending.url
                  : (imageUrls.get(image.src) ?? image.src)
              }
              alt={image.src.split("/").pop() ?? ""}
              sizes="135px"
              className="aspect-4/3 w-full object-cover"
            />
          </button>
        ))}
      </div>
      <form
        className="mt-4 grid gap-3"
        onSubmit={(event) => {
          event.preventDefault();
          if (selected?.alt.trim())
            choose(
              selected,
              pending?.photo.image.src === selected.src
                ? pending.photo
                : undefined,
            );
        }}
      >
        <label>
          {fa ? "متن جایگزین تصویر" : "Image alt text"}
          <input
            className="mt-1 block w-full rounded-xl border border-border p-3"
            value={selected?.alt ?? ""}
            required
            disabled={!selected}
            onChange={(event) => {
              if (selected)
                setSelected({ ...selected, alt: event.target.value });
            }}
          />
        </label>
        <button
          className="editor-primary justify-self-end"
          disabled={loading || !selected?.alt.trim()}
        >
          {fa ? "درج تصویر" : "Insert image"}
        </button>
      </form>
    </dialog>
  );
}
