import type { Locale } from "@/lib/i18n/locales";
import type { ArticleDraft } from "@/lib/content/article-draft";
import type { LocalPhoto } from "@/lib/content/article-archive";

export type LocalRecord = {
  id: string;
  locale: Locale;
  sourceSlug?: string;
  savedAt: number;
  draft: ArticleDraft;
};

let opening: Promise<IDBDatabase> | undefined;
function database() {
  if (!opening) {
    opening = new Promise<IDBDatabase>((resolve, reject) => {
      const request = indexedDB.open("tactic-blog", 1);
      request.onupgradeneeded = () => {
        const db = request.result;
        db.createObjectStore("articles", { keyPath: "id" }).createIndex(
          "locale",
          "locale",
        );
        db.createObjectStore("photos");
      };
      request.onsuccess = () => {
        const db = request.result;
        db.onversionchange = () => {
          db.close();
          opening = undefined;
        };
        resolve(db);
      };
      request.onerror = () => reject(request.error);
    });
    opening.catch(() => {
      opening = undefined;
    });
  }
  return opening;
}

function read<T>(request: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export async function listLocal(locale: Locale) {
  const db = await database();
  const records: LocalRecord[] = await read(
    db
      .transaction("articles")
      .objectStore("articles")
      .index("locale")
      .getAll(locale),
  );
  return records.sort((a, b) => b.savedAt - a.savedAt);
}

export async function openLocal(id: string) {
  const db = await database();
  const tx = db.transaction(["articles", "photos"]);
  const [record, photos]: [LocalRecord | undefined, LocalPhoto[] | undefined] =
    await Promise.all([
      read(tx.objectStore("articles").get(id)),
      read(tx.objectStore("photos").get(id)),
    ]);
  if (!record) throw new Error("Missing draft");
  return { record, photos: photos ?? [] };
}

// One atomic commit for imports and photo changes. Typing only writes the text.
export async function writeLocal(
  id: string,
  record: LocalRecord | null,
  photos?: LocalPhoto[],
) {
  const db = await database();
  return new Promise<void>((resolve, reject) => {
    const tx = db.transaction(["articles", "photos"], "readwrite");
    tx.oncomplete = () => resolve();
    tx.onabort = () => reject(tx.error);
    try {
      const articles = tx.objectStore("articles");
      const media = tx.objectStore("photos");
      if (record) {
        articles.put(record);
        if (photos) media.put(photos, id);
      } else {
        articles.delete(id);
        media.delete(id);
      }
    } catch (error) {
      tx.abort();
      reject(error);
    }
  });
}
