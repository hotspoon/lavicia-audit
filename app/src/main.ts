import "./styles/main.css";
import "./styles/motion.css";
import "./styles/typography.css";
import "./styles/guest-refinement.css";
import { render } from "lit";
import {
  setupInvitationMotion,
  setupHeroZoom,
  setupReadingMotion,
  animateChapter,
} from "./motion/invitation-motion";
import { shell } from "./components/shell";
import { sections } from "./components/sections";
import { invitation } from "./data/invitation";
import {
  bindImageLoadState,
  updateImage,
  imageSizes,
  loadDeferredBackgrounds,
} from "./utils/images";
import { supabase, RsvpError } from "./utils/supabase";
import { applyLanguage, getLocale, localizedChapter, setLocale, t, type Locale } from "./i18n";

const root = document.querySelector<HTMLDivElement>("#app")!;
render(shell(sections()), root);
document
  .querySelectorAll<HTMLImageElement>(".image-placeholder")
  .forEach(bindImageLoadState);
loadDeferredBackgrounds();
const el = <T extends HTMLElement = HTMLElement>(id: string) =>
  document.getElementById(id) as T;
applyLanguage(root);
const languageToggle = el<HTMLButtonElement>("language-toggle");
languageToggle.addEventListener("click", () => {
  const next: Locale = getLocale() === "en" ? "id" : "en";
  const url = new URL(location.href);
  if (url.searchParams.has("lang") || url.searchParams.has("locale")) {
    url.searchParams.set("lang", next);
    url.searchParams.delete("locale");
    history.replaceState(null, "", url);
  }
  setLocale(next);
  location.reload();
});
const params = new URLSearchParams(location.search);
const guestParam = params.get("to")?.trim().slice(0, 100);
const guest = guestParam || t("Our Guest");
document.querySelectorAll<HTMLElement>("[data-guest]").forEach((node) => {
  node.textContent = guest;
});
if (params.has("to")) el<HTMLInputElement>("guest-name").value = guest;
const music = el<HTMLAudioElement>("music"),
  musicControl = el<HTMLButtonElement>("music-control");
if (invitation.audioUrl) {
  music.src = invitation.audioUrl;
  musicControl.title = invitation.audioTitle;
  musicControl.addEventListener("click", () => {
    if (music.paused) void music.play().catch(() => {});
    else music.pause();
  });
  music.addEventListener("play", () => {
    musicControl.setAttribute("aria-label", "Pause music");
    musicControl.textContent = "♫";
  });
  music.addEventListener("pause", () => {
    musicControl.setAttribute("aria-label", "Play music");
    musicControl.textContent = "♪";
  });
}
setupHeroZoom();
setupReadingMotion();
setupInvitationMotion(() => {
  void loadWishes(true);
  // Warm only the immediate hero layers during the cover transition.
  document
    .querySelectorAll<HTMLImageElement>(".opened-hero img")
    .forEach((image) => {
      image.loading = "eager";
    });
  if (invitation.audioUrl) {
    musicControl.hidden = false;
    void music.play().catch(() => {});
  }
});
let chapter = 0;
function setChapter(index: number) {
  const previousChapter = chapter;
  chapter = Math.max(0, Math.min(invitation.chapters.length - 1, index));
  const item = invitation.chapters[chapter];
  const localized = localizedChapter(item);
  if (chapter !== previousChapter)
    updateImage(
      el<HTMLImageElement>("story-image"),
      item.image,
      imageSizes.story,
      true,
    );
  el("story-title").textContent = localized.title;
  el("story-copy").textContent = localized.text;
  document
    .querySelectorAll<HTMLButtonElement>("[data-chapter]")
    .forEach((button, i) => {
      button.setAttribute("aria-selected", String(i === chapter));
      button.tabIndex = i === chapter ? 0 : -1;
    });
  el<HTMLButtonElement>("story-prev").disabled = chapter === 0;
  el<HTMLButtonElement>("story-next").disabled =
    chapter === invitation.chapters.length - 1;
  if (chapter !== previousChapter)
    animateChapter(chapter > previousChapter ? 1 : -1);
}
el("story-prev").addEventListener("click", () => setChapter(chapter - 1));
el("story-next").addEventListener("click", () => setChapter(chapter + 1));
document
  .querySelectorAll<HTMLButtonElement>("[data-chapter]")
  .forEach((button) => {
    button.addEventListener("click", () =>
      setChapter(Number(button.dataset.chapter)),
    );
    button.addEventListener("keydown", (event) => {
      if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
        event.preventDefault();
        setChapter(chapter + (event.key === "ArrowRight" ? 1 : -1));
        document
          .querySelector<HTMLButtonElement>(`[data-chapter="${chapter}"]`)
          ?.focus();
      }
    });
  });
setChapter(0);
const dialog = el<HTMLDialogElement>("lightbox"),
  dialogImage = el<HTMLImageElement>("lightbox-image");
const previous = dialog.querySelector<HTMLButtonElement>(".lightbox-prev")!,
  next = dialog.querySelector<HTMLButtonElement>(".lightbox-next")!;
let photoIndex = 0,
  photoList: string[] = [],
  returnFocus: HTMLElement | null = null;
function showPhoto() {
  updateImage(dialogImage, photoList[photoIndex], imageSizes.lightbox, true);
  el("lightbox-count").textContent =
    photoList.length > 1 ? `${photoIndex + 1} / ${photoList.length}` : "";
  previous.hidden = next.hidden = photoList.length < 2;
}
function openPhoto(list: string[], index: number) {
  returnFocus = document.activeElement as HTMLElement;
  photoList = list;
  photoIndex = index;
  showPhoto();
  dialog.showModal();
  document.body.classList.add("modal-open");
  dialog.querySelector<HTMLButtonElement>(".lightbox-close")?.focus();
}
let galleryAnimation: Animation | undefined;
function changePhoto(delta: number) {
  photoIndex = (photoIndex + delta + photoList.length) % photoList.length;
  showPhoto();
  galleryAnimation?.cancel();
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const requested = dialogImage.src;
  void dialogImage
    .decode()
    .catch(() => {})
    .then(() => {
      if (!dialog.open || dialogImage.src !== requested) return;
      galleryAnimation = dialogImage.animate(
        [
          {
            opacity: 0.35,
            transform: `translateX(${delta * 10}px) scale(.985)`,
          },
          { opacity: 1, transform: "translateX(0) scale(1)" },
        ],
        { duration: 350, easing: "cubic-bezier(.2,.75,.22,1)" },
      );
    });
}
function closePhoto() {
  dialog.close();
}
dialog.querySelector(".lightbox-close")!.addEventListener("click", closePhoto);
previous.addEventListener("click", () => changePhoto(-1));
next.addEventListener("click", () => changePhoto(1));
dialog.addEventListener("click", (event) => {
  if (event.target === dialog) closePhoto();
});
dialog.addEventListener("keydown", (event) => {
  if (photoList.length < 2) return;
  if (event.key === "ArrowRight") changePhoto(1);
  if (event.key === "ArrowLeft") changePhoto(-1);
});
dialog.addEventListener("close", () => {
  document.body.classList.remove("modal-open");
  returnFocus?.focus({ preventScroll: true });
});
document
  .querySelectorAll<HTMLButtonElement>("[data-photo]")
  .forEach((button) =>
    button.addEventListener("click", () =>
      openPhoto(invitation.photos, Number(button.dataset.photo)),
    ),
  );
const toggle = el<HTMLButtonElement>("gift-toggle"),
  giftContent = el("gift-content");
if (invitation.gift) {
  const bankContent = el("gift-bank");
  for (const gift of invitation.gift) {
    const bank = document.createElement("p");
    bank.textContent = `${t("Bank ")}${gift.bank}`;
    const account = document.createElement("p");
    account.className = "gift-account";
    account.textContent = gift.account;
    const holder = document.createElement("p");
    holder.textContent = `${gift.holder}`;
    const copy = document.createElement("button");
    copy.className = "text-link";
    copy.textContent = t("Copy account number");
    copy.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(gift.account);
        copy.textContent = t("Copied");
      } catch {
        copy.textContent = t("Unable to copy");
      }
    });
    bankContent.append(bank, account, holder, copy);
  }
}
function setGift(state: boolean) {
  giftContent.hidden = !state;
  toggle.setAttribute("aria-expanded", String(state));
}
toggle.addEventListener("click", () => setGift(giftContent.hidden));
el("gift-close").addEventListener("click", () => {
  setGift(false);
  toggle.focus();
});
function countdown() {
  let seconds = Math.max(
    0,
    Math.floor((new Date(invitation.eventDate).getTime() - Date.now()) / 1000),
  );
  const values = {
    days: Math.floor(seconds / 86400),
    hours: Math.floor(seconds / 3600) % 24,
    minutes: Math.floor(seconds / 60) % 60,
    seconds: seconds % 60,
  };
  for (const [name, value] of Object.entries(values)) {
    const node = document.querySelector(`[data-count="${name}"]`);
    if (node)
      node.textContent = String(value).padStart(name === "days" ? 3 : 2, "0");
  }
}
countdown();
setInterval(countdown, 1000);
el("remind-event").addEventListener("click", () => {
  const stamp = new Date(invitation.eventDate)
    .toISOString()
    .replace(/[-:]/g, "")
    .replace(/\.\d{3}/, "");
  const contents = `BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//Wedding Invitation//EN\r\nBEGIN:VEVENT\r\nUID:azlia-al-farisi-20270117@invitation.local\r\nDTSTAMP:${new Date()
    .toISOString()
    .replace(/[-:]/g, "")
    .replace(/\.\d{3}/, "")}\r\nDTSTART:${stamp}\r\nDTEND:${new Date(
    invitation.eventEnd,
  )
    .toISOString()
    .replace(/[-:]/g, "")
    .replace(
      /\.\d{3}/,
      "",
    )}\r\nSUMMARY:${invitation.names.join(" & ")} Wedding\r\nLOCATION:${invitation.venue}\r\nEND:VEVENT\r\nEND:VCALENDAR\r\n`;
  const url = URL.createObjectURL(
    new Blob([contents], { type: "text/calendar" }),
  );
  const link = document.createElement("a");
  link.href = url;
  link.download = "wedding.ics";
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
});
el<HTMLFormElement>("rsvp-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  const form = event.currentTarget as HTMLFormElement;
  const status = el("form-status");
  const submit = form.querySelector<HTMLButtonElement>('button[type="submit"]');
  if (submit?.disabled) return;
  const values = new FormData(form);
  const guestName = String(values.get("name") || "").trim();
  const attendance = values.get("attendance");
  const guestCountValue = values.get("guest_count");
  const guestCount = guestCountValue === "1" || guestCountValue === "2" ? Number(guestCountValue) as 1 | 2 : null;
  const wish = String(values.get("wish") || "").trim();
  const publishWish = values.has("publish_wish") && !!wish;
  const website = String(values.get("website") || "");
  if (
    !guestName ||
    (attendance !== "attending" && attendance !== "not-attending") ||
    guestCount === null
  ) {
    status.textContent = t("Please enter your name, attendance and number of guests.");
    return;
  }
  if (website) {
    status.textContent =
      t("We could not confirm your submission. Please try again.");
    return;
  }
  if (!supabase) {
    status.textContent =
      t("RSVP is currently unavailable. Please try again later.");
    return;
  }
  if (submit) submit.disabled = true;
  status.textContent = t("Sending confirmation…");
  try {
    await supabase.submit(
      {
        guest_name: guestName,
        attendance,
        guest_count: guestCount,
        wish,
        ...(publishWish ? { publish_wish: true } : {}),
      },
      website,
    );
    status.textContent = t("Thank you! Your confirmation has been received.");
    form.reset();
    if (publishWish) void loadWishes(true);
  } catch (error) {
    if (error instanceof RsvpError && error.status === 409)
      status.textContent = t("This confirmation has already been received.");
    else if (error instanceof RsvpError && error.status === 429)
      status.textContent =
        t("Please wait a few minutes before sending another confirmation.");
    else
      status.textContent =
        t("We could not confirm your submission. Please try again later.");
  } finally {
    if (submit) submit.disabled = false;
  }
});

// Public guestbook: only messages explicitly opted in to public display.
const wishList = el("wish-list"),
  wishStatus = el("wish-list-status"),
  wishMore = el<HTMLButtonElement>("wish-more");
let wishOffset = 0,
  wishLoading = false,
  wishRefreshPending = false;
const wishPageSize = 10;
async function loadWishes(reset = false) {
  if (wishLoading) {
    if (reset) wishRefreshPending = true;
    return;
  }
  if (!supabase) {
    wishStatus.textContent = t("Wedding wishes are currently unavailable.");
    return;
  }
  wishLoading = true;
  wishMore.disabled = true;
  if (reset) {
    wishOffset = 0;
    wishList.replaceChildren();
    wishMore.hidden = true;
  }
  try {
    const items = await supabase.listWishes(wishOffset, wishPageSize + 1);
    for (const item of items.slice(0, wishPageSize)) {
      const li = document.createElement("li");
      li.className = "wish-entry";
      const meta = document.createElement("div");
      meta.className = "wish-entry-meta";
      const name = document.createElement("strong");
      name.textContent = item.guest_name;
      const attendance = document.createElement("span");
      attendance.className = "wish-attendance";
      attendance.textContent =
        item.attendance === "attending"
          ? `${t("Attending · ")}${item.guest_count === 2 ? t("2 guests") : t("1 guest")}`
          : t("Unable to attend");
      meta.append(name, attendance);
      const time = document.createElement("time");
      time.dateTime = item.created_at;
      const date = new Date(item.created_at);
      time.textContent = Number.isNaN(date.getTime())
        ? ""
        : new Intl.DateTimeFormat(getLocale() === "id" ? "id-ID" : "en-GB", {
            dateStyle: "medium",
            timeStyle: "short",
            timeZone: "Asia/Jakarta",
          }).format(date);
      const message = document.createElement("p");
      message.textContent = item.wish;
      li.append(meta, time, message);
      wishList.append(li);
    }
    wishOffset += Math.min(items.length, wishPageSize);
    wishMore.hidden = items.length <= wishPageSize;
    wishStatus.textContent = wishOffset
      ? ""
      : t("Be the first to leave a wedding wish.");
  } catch {
    wishStatus.textContent = t("Wedding wishes are currently unavailable.");
    wishMore.hidden = true;
  } finally {
    wishLoading = false;
    wishMore.disabled = false;
    if (wishRefreshPending) {
      wishRefreshPending = false;
      void loadWishes(true);
    }
  }
}
wishMore.addEventListener("click", () => void loadWishes());
