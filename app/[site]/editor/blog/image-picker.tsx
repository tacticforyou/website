import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { useLocale } from "@/app/_components/locale-provider";
import type { ProjectImage } from "@/lib/content/types";
import { Tool } from "./controls";

export function ImagePicker({
  images,
  initial,
  choose,
  close,
}: {
  images: ProjectImage[];
  initial?: ProjectImage;
  choose: (image: ProjectImage) => void;
  close: () => void;
}) {
  const fa = useLocale() === "fa";
  const ref = useRef<HTMLDialogElement>(null);
  const [selected, setSelected] = useState(initial);
  useEffect(() => {
    ref.current?.showModal();
  }, []);
  return (
    <dialog
      ref={ref}
      onClose={close}
      aria-labelledby="gallery-title"
      className="blog-editor fixed inset-0 m-auto max-h-[85dvh] w-[min(90%,38rem)] rounded-3xl bg-white p-6 text-studio-ink backdrop:bg-studio-ink/40"
    >
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-xl font-bold" id="gallery-title">
          {fa ? "تصاویر بلاگ" : "Blog images"}
        </h2>
        <Tool icon="close" label={fa ? "بستن" : "Close"} onClick={close} />
      </div>
      <div className="grid max-h-[40dvh] grid-cols-3 gap-3 overflow-y-auto p-1 sm:grid-cols-4">
        {images.map((image) => (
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
              alt={image.src.split("/").pop() ?? ""}
              sizes="135px"
              className="aspect-4/3 w-full object-cover"
            />
          </button>
        ))}
      </div>
      <p className="mt-4 text-sm text-muted">
        {fa
          ? "برای عکس جدید، فایل WebP را با نام انگلیسی کوچک و خط تیره در پوشهٔ زیر بگذارید و صفحه را تازه کنید."
          : "For new photos, put a WebP file with a lowercase, hyphenated name in this folder and refresh."}{" "}
        <bdi dir="ltr">public/images/blog/</bdi>
      </p>
      <form
        className="mt-4 grid gap-3"
        onSubmit={(event) => {
          event.preventDefault();
          if (selected?.alt.trim()) choose(selected);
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
          disabled={!selected?.alt.trim()}
        >
          {fa ? "درج تصویر" : "Insert image"}
        </button>
      </form>
    </dialog>
  );
}
