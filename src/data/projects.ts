import {
  Apple,
  Brain,
  FileText,
  FileUp,
  Gamepad2,
  HardDrive,
  Utensils,
  type LucideIcon,
} from "lucide-react";
import type { Lang } from "@/lib/lang";
import { drive, github } from "./site";

export type Project = {
  name: string;
  icon: LucideIcon;
  live?: string;
  repo?: string;
  programmingLanguage?: string | string[];
  text: Record<Lang, string>;
};

export const projects: Project[] = [
  {
    name: "BeyinMaketi",
    icon: Brain,
    repo: github + "/BeyinMaketi",
    programmingLanguage: "Python",
    text: {
      tr: "FreeSurfer korteks yüzeyini A4’e basılıp katlanabilen üç boyutlu bir beyin maketine dönüştüren Python aracı. Kesim şablonlarını, 30 adımlı kurulum rehberini ve anatomi haritasını birlikte üretiyor.",
      en: "A Python tool that turns the FreeSurfer cortical surface into a printable 3D papercraft brain model. It generates A4 cutout sheets, a 30-step assembly guide and an anatomy map.",
    },
  },
  {
    name: "SivasYemek",
    icon: Utensils,
    live: "https://yemek.geekhan.com",
    repo: github + "/SivasYemek",
    text: {
      tr: "Bugün yemekhanede ne var? Sivas’ta yurt, üniversite ve hastane menüleri için üç ayrı yere bakıyordum. Şimdi hepsi tek bir hızlı ve reklamsız sayfada toplanıyor.",
      en: "What’s for lunch? In Sivas, I used to check three different sites for dorm, campus and hospital menus. Now they all come together on one fast, ad-free page.",
    },
  },
  {
    name: "TelegramDrive",
    icon: HardDrive,
    live: drive,
    repo: github + "/telegramdrive",
    programmingLanguage: "Go",
    text: {
      tr: "Telegram kanallarını arka uç olarak kullanan, Go ile yazdığım kişisel bulut sürücü. Web arayüzünün yanında S3 uyumlu API ve WebDAV desteğiyle rclone ve medya oynatıcılarla doğrudan çalışıyor.",
      en: "A self-hosted cloud drive written in Go that uses Telegram channels for storage. Alongside its web UI, it exposes S3-compatible and WebDAV endpoints for rclone and media players.",
    },
  },
  {
    name: "GeekGameLibrary",
    icon: Gamepad2,
    live: "https://games.geekhan.com",
    repo: github + "/GeekGameLibrary",
    text: {
      tr: "Steam, Epic, GOG ve Amazon kütüphanelerini tek katalogda birleştiren, yakın arkadaş grubumla kimde hangi oyun var diye bakmak için yazdığım davetiye tabanlı web uygulaması.",
      en: "An invite-only web app that merges Steam, Epic, GOG and Amazon libraries into one searchable catalog so close friends can see what games they share.",
    },
  },
  {
    name: "CaloriX",
    icon: Apple,
    live: "https://calorix.geekhan.com",
    programmingLanguage: "Dart",
    text: {
      tr: "Öğünleri tek tek yazmak yerine fotoğraftan veya kısa nottan tanıyan kişisel beslenme günlüğü. Kalori, makro ve su takibini Android için Flutter uygulamasıyla bir araya getiriyor.",
      en: "A personal nutrition diary that logs meals from a photo or short note instead of manual entry. Tracks daily calories, macros and water intake in a Flutter app for Android.",
    },
  },
  {
    name: "DropFile",
    icon: FileUp,
    live: "https://tmp.geekhan.com",
    repo: github + "/DropFile",
    text: {
      tr: "Birine dosya gönderdiğimde bağlantının yıllarca açık kalmasına gerek yok. DropFile dosyayı sunucuda AES-256-GCM ile şifreleyip kısa bir bağlantı ve QR kod üretiyor, süre dolunca kendiliğinden siliyor.",
      en: "When I send someone a file, the link rarely needs to last forever. DropFile encrypts uploads server-side with AES-256-GCM, generates a short link and QR code, and deletes them when time runs out.",
    },
  },
  {
    name: "Distilla",
    icon: FileText,
    live: "https://distilla.geekhan.com",
    repo: github + "/Distilla",
    programmingLanguage: ["Rust", "Svelte"],
    text: {
      tr: "PDF, Office belgeleri, görsel, ses ve video dosyalarını temiz Markdown notlarına ve baskıya hazır A4 PDF özetlerine dönüştüren, Rust ve Svelte ile yazdığım hafif çalışma alanı.",
      en: "A lightweight workspace built with Rust and Svelte that turns PDFs, Office files, images, audio and video into clean Markdown notes and print-ready A4 PDF summaries.",
    },
  },
];
