import { useEffect, useRef, useState } from "react";
import type { Locale } from "@/lib/i18n/locales";
import type { LocalPhoto } from "@/lib/content/article-archive";
import {
  articleImagePaths,
  draftBody,
  type ArticleDraft,
} from "@/lib/content/article-draft";
import {
  listLocal,
  openLocal,
  writeLocal,
  type LocalRecord,
} from "./local-library";

type Status = "loading" | "idle" | "saving" | "saved" | "failed";
const empty: LocalPhoto[] = [];

export function useDraftLibrary(locale: Locale, example: ArticleDraft) {
  const [record, setRecord] = useState<LocalRecord>({
    id: "",
    locale,
    savedAt: 0,
    draft: example,
  });
  const [status, setStatus] = useState<Status>("loading");
  const [photos, setPhotos] = useState<LocalPhoto[]>(empty);
  const [imageUrls, setImageUrls] = useState(new Map<string, string>());
  const version = useRef(0);
  const retryPhotos = useRef(false);
  const tabKey = "tactic.blog.active." + locale;
  useEffect(
    () => () => {
      imageUrls.forEach((url) => URL.revokeObjectURL(url));
    },
    [imageUrls],
  );

  function loadPhotos(next: LocalPhoto[]) {
    setPhotos(next);
    setImageUrls(
      new Map(
        next.map(({ image, blob }) => [image.src, URL.createObjectURL(blob)]),
      ),
    );
  }

  useEffect(() => {
    let active = true;
    async function restore() {
      const oldKey = "tactic.blog.v1." + locale;
      try {
        const old = sessionStorage.getItem(oldKey);
        const id = sessionStorage.getItem(tabKey);
        if (old && !id) {
          const legacy: LocalRecord = {
            id: crypto.randomUUID(),
            locale,
            savedAt: Date.now(),
            draft: JSON.parse(old),
          };
          if (!active) return;
          setRecord(legacy);
          await writeLocal(legacy.id, legacy);
          sessionStorage.setItem(tabKey, legacy.id);
          sessionStorage.removeItem(oldKey);
        } else {
          const records = await listLocal(locale);
          const last = records.find((item) => item.id === id) ?? records[0];
          if (last) {
            const saved = await openLocal(last.id);
            if (!active) return;
            setRecord(saved.record);
            loadPhotos(saved.photos);
          } else if (active) {
            setStatus("idle");
            return;
          }
        }
        if (active) setStatus("saved");
      } catch {
        if (active) setStatus("failed");
      }
    }
    void restore();
    return () => {
      active = false;
    };
  }, [locale, tabKey]);

  function activate(next: LocalRecord, media: LocalPhoto[]) {
    version.current++;
    retryPhotos.current = false;
    setRecord(next);
    loadPhotos(media);
    setStatus(next.savedAt ? "saved" : "idle");
    try {
      sessionStorage.setItem(tabKey, next.id);
    } catch {
      /* IndexedDB is authoritative. */
    }
  }

  async function importDraft(draft: ArticleDraft, media: LocalPhoto[]) {
    const next = {
      id: crypto.randomUUID(),
      locale,
      savedAt: Date.now(),
      draft,
    };
    await writeLocal(next.id, next, media);
    activate(next, media);
  }

  function update(changes: Partial<ArticleDraft>, added?: LocalPhoto) {
    const draft = { ...record.draft, ...changes };
    const next = {
      ...record,
      id: record.id || crypto.randomUUID(),
      draft,
      savedAt: Date.now(),
    };
    let media = added ? [...photos, added] : photos;
    if (media.length && (changes.blocks || "coverImage" in changes)) {
      const used = articleImagePaths(draftBody(draft.blocks), draft.coverImage);
      const kept = media.filter((photo) => used.has(photo.image.src));
      if (kept.length !== media.length) media = kept;
    }
    if (media !== photos) {
      loadPhotos(media);
      retryPhotos.current = true;
    }
    const token = ++version.current;
    setRecord(next);
    setStatus("saving");
    void writeLocal(
      next.id,
      next,
      retryPhotos.current ? media : undefined,
    ).then(
      () => {
        if (version.current !== token) return;
        retryPhotos.current = false;
        setStatus("saved");
        try {
          sessionStorage.setItem(tabKey, next.id);
        } catch {
          /* Optional tab selection. */
        }
      },
      () => {
        if (version.current === token) setStatus("failed");
      },
    );
  }

  function start(draft: ArticleDraft, sourceSlug?: string) {
    activate(
      { id: crypto.randomUUID(), locale, savedAt: 0, draft, sourceSlug },
      empty,
    );
  }

  async function select(id: string) {
    const saved = await openLocal(id);
    activate(saved.record, saved.photos);
  }

  async function remove(id: string) {
    await writeLocal(id, null);
    if (id === record.id) start(example);
  }

  return {
    draft: record.draft,
    status,
    photos,
    imageUrls,
    update,
    importDraft,
    start,
    select,
    remove,
  };
}
