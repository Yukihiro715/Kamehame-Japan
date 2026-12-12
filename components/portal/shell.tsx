"use client";

import { NotificationBell } from "./hotel/notification-bell";
import { PasswordInput } from "./password-input";
import { LoginIdentity } from "./login-identity";
import { passwordRules, validNewPassword } from "@/lib/portal/password-policy";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { OpsFrame } from "./ops/frame";
import { Fragment, createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { ArrowUpRight, BookOpen, CalendarDays, ClipboardList, LayoutDashboard, MapPin, Menu, MessageCircle, FileText, PanelLeftClose, PanelLeftOpen, QrCode, Settings, Wallet, X } from "lucide-react";
import { partnerAccess, type PartnerSite } from "./partner-access";
import { api, errorText } from "./client";
import { asPortalLang, detectPortalLang, DICT, PORTAL_LANG_NAME, PORTAL_LANGS, setPortalLang, type PortalLang, tx } from "./i18n";
import { DEMO_EMAIL } from "@/lib/portal/demo-config";
import { Button, Loading, Notice } from "./ui";

export type Kind = "hotel" | "ops";
export interface HotelInfo extends PartnerSite { partner_type?: string; id: string; name: string; public_id: string; status: string; brochure_url: string | null }
export interface Me { mustChangePassword?: boolean; isMaster?: boolean; demo?: boolean; user: { email: string; name: string | null; lang?: string }; memberships?: { role: string; scopeType: string; scopeId: string | null }[]; hotels?: HotelInfo[]; roles?: string[] }

interface PortalState { kind: Kind; me: Me; hotel: HotelInfo | null; setHotel: (id: string) => void; refresh: () => void; lang: PortalLang; setLang: (l: PortalLang) => void }
const Ctx = createContext<PortalState | null>(null);
export const usePortal = () => { const c = useContext(Ctx); if (!c) throw new Error("usePortal outside PortalShell"); return c; };

/** Partner navigation is labelled from the dictionary; operations stay Japanese. */
const HOTEL_NAV: [string, keyof typeof DICT.ja.nav][] = [["/partner/", "dashboard"], ["/partner/experiences/", "experiences"], ["/partner/cases/", "cases"], ["/partner/chats/", "chats"], ["/partner/materials/", "materials"], ["/partner/settlement/", "settlement"], ["/partner/account/", "account"], ["/partner/guide/", "guide"]];
const NAV_ICONS = { chats: MessageCircle, account: Settings, dashboard: LayoutDashboard, experiences: MapPin, cases: ClipboardList, reservations: CalendarDays, materials: QrCode, brochures: FileText, settlement: Wallet, guide: BookOpen };
const HOTEL_KEY = "kh-portal-hotel";
const LANG_KEY = "kh-portal-lang";
/** The password set-up token from the mailed link (`#setup=`; `#password-token=` for links sent before 2026-12-12). */
function setupTokenFromHash(): string | null {
  const h = new URLSearchParams(window.location.hash.slice(1));
  return h.get("setup") ?? h.get("password-token");
}
const SIDEBAR_KEY = "kh-portal-sidebar";
const DESKTOP = "(min-width: 961px)";

/** The frame around every portal page: sign-in when there is no session, the
 *  navigation, the hotel switcher, sign-out. Everything is fetched from the
 *  API; the HTML the server sends holds nothing about any hotel. */
export function PortalShell({ kind, children, title }: { kind: Kind; children: ReactNode; title?: string }) {
  const [unreadChats,setUnreadChats] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);
  // On desktop the menu is always shown and can be folded away; on phones it is a drawer.
  const [desktop, setDesktop] = useState(true);
  const [collapsed, setCollapsed] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia(DESKTOP);
    const apply = () => setDesktop(mq.matches);
    apply(); mq.addEventListener("change", apply);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the stored choice exists only after mount
    try { setCollapsed(localStorage.getItem(SIDEBAR_KEY) === "closed"); } catch { /* ignore */ }
    return () => mq.removeEventListener("change", apply);
  }, []);
  const toggleCollapsed = useCallback(() => setCollapsed((v) => { const next = !v; try { localStorage.setItem(SIDEBAR_KEY, next ? "closed" : "open"); } catch { /* ignore */ } return next; }), []);
  const [me, setMe] = useState<Me | null | undefined>(undefined);
  const [error, setError] = useState<string | null>(null);
  const [hotelId, setHotelId] = useState<string | null>(null);
  // Language: operations is Japanese; partners start from their stored choice or browser, then from their profile.
  const [lang, setLangState] = useState<PortalLang>("ja");
  const applyLang = useCallback((l: PortalLang) => { setPortalLang(l); setLangState(l); try { localStorage.setItem(LANG_KEY, l); } catch { /* ignore */ } }, []);
  // eslint-disable-next-line react-hooks/set-state-in-effect -- the stored choice and the browser language exist only after mount
  useEffect(() => { if (kind === "hotel") applyLang(detectPortalLang()); else applyLang("ja"); }, [kind, applyLang]);
  const load = useCallback(() => api<Me & { ok: boolean }>("GET", `${kind}/me`)
    .then((data) => {
      setMe(data); setError(null);
      if (kind === "hotel") {
        if (!data.demo && (data.user.lang === "en" || data.user.lang === "ja" || data.user.lang === "es")) applyLang(asPortalLang(data.user.lang));
        let stored: string | null = null;
        try { stored = localStorage.getItem(HOTEL_KEY); } catch { stored = null; }
        const hotels = data.hotels ?? [];
        setHotelId(hotels.find((h) => h.id === stored)?.id ?? hotels[0]?.id ?? null);
      }
    })
    .catch((e: unknown) => {
      const status = (e as { status?: number }).status;
      setMe(null);
      if (status !== 401) setError(errorText(e));
    }), [kind, applyLang]);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- synchronize the incoming reset link after hydration
    if (setupTokenFromHash()) setMe(null);
    else void load();
  }, [load, kind]);
  const closeMenu = useCallback(() => {
    setMenuOpen(false);
    requestAnimationFrame(() => document.getElementById("partner-menu-toggle")?.focus());
  }, []);
  const drawerOpen = !desktop && menuOpen;
  useEffect(() => {
    if (!drawerOpen) return;
    const drawer = document.getElementById("partner-navigation");
    const focusables = () => Array.from(drawer?.querySelectorAll<HTMLElement>('a[href],button:not([disabled])') ?? []);
    focusables()[0]?.focus();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") { e.preventDefault(); closeMenu(); }
      if (e.key === "Tab") {
        const items = focusables(), first = items[0], last = items[items.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last?.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first?.focus(); }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => { document.body.style.overflow = previousOverflow; window.removeEventListener("keydown", onKey); };
  }, [drawerOpen, closeMenu]);
  const rootClass = kind === "hotel" ? "pt-root pt-partner" : "pt-root pt-ops-login";
  const path = usePathname() ?? "";
  const router = useRouter();
  const isLogin = path.endsWith("/login/") || path.endsWith("/login");

  useEffect(() => {
    if (!me || !isLogin || (kind === "ops" && me.mustChangePassword)) return;
    if (kind === "hotel") router.replace("/partner/");
    else window.location.replace("/ops/");
  }, [me, isLogin, kind, router]);

  // On the sign-in routes the operator identity is part of the server-rendered HTML (see login-identity.tsx).
  const identity = isLogin ? <LoginIdentity kind={kind} /> : null;
  if (me === undefined) return kind === "hotel"
    ? <><div className="pt-root pt-portal-start" role="status" aria-busy="true"><strong>KAMEHAME JAPAN</strong><Loading /></div>{identity}</>
    : <><div className={rootClass}><Loading /></div>{identity}</>;
  if (me === null) {
    if (error) return <div className={rootClass}><div className="pt-login"><div className="pt-login-box"><Notice tone="bad">{error}</Notice><Button onClick={() => void load()}>{tx("再読み込み", "Try again", "Reintentar")}</Button></div></div></div>;
    return <><div className={rootClass} lang={lang}><Login kind={kind} onDone={load} lang={lang} onLang={applyLang} /></div>{identity}</>;
  }
  if (kind === "ops" && me.mustChangePassword) return <div className={rootClass}><InitialPassword onDone={load} /></div>;
  if (isLogin) return <div className={rootClass}><Loading /></div>;
  const hotel = kind === "hotel" ? (me.hotels ?? []).find((h) => h.id === hotelId) ?? null : null;
  const setHotel = (id: string) => { setHotelId(id); try { localStorage.setItem(HOTEL_KEY, id); } catch { /* ignore */ } };
  // A partner's choice is saved on their profile so mails follow it too.
  const setLang = (l: PortalLang) => { applyLang(l); if (kind === "hotel" && !me.demo) void api("POST", "hotel/lang", { lang: l }).catch(() => {}); };
  const T = DICT[lang];
  const access = partnerAccess(hotel, me.memberships);
  const hotelNav = HOTEL_NAV.filter(([, key]) => {
    if (key === "chats") return access.cases;
    if (key === "materials") return access.refer || (hotel?.partner_type === "agency" && hotel?.features?.cases);
    if (key === "settlement") return access.settlement;
    return true;
  });
  const menuPath = path.replace(/^\/partner\/brochures\//, "/partner/materials/").replace(/^\/partner\/reservations\//, "/partner/cases/");
  const active = (href: string) => menuPath.replace(/\/$/, "") === href.replace(/\/$/, "") || (href !== `/${kind === "hotel" ? "partner" : "ops"}/` && menuPath.startsWith(href));
  if (kind === "ops") return <Ctx.Provider value={{kind, me, hotel, setHotel, refresh:load, lang, setLang}}><OpsFrame me={me} title={title}>{children}</OpsFrame></Ctx.Provider>;
  return (
    <Ctx.Provider value={{ kind, me, hotel, setHotel, refresh: load, lang, setLang }}>
      <div className={`${rootClass}${drawerOpen ? " pt-menu-open" : ""}${path.startsWith("/partner/chats") ? " pt-chat-workspace" : ""}${desktop && collapsed ? " pt-sidebar-collapsed" : ""}`} lang={lang}>
        {kind === "hotel" && <>
          <a className="pt-skip" href="#partner-main">{tx("本文へ移動", "Skip to content", "Ir al contenido")}</a>
          {drawerOpen && <button className="pt-menu-backdrop" type="button" tabIndex={-1} aria-label={tx("メニューを閉じる", "Close menu", "Cerrar menú")} onClick={closeMenu} />}
          {(desktop ? !collapsed : menuOpen) && <aside className="pt-sidebar" id="partner-navigation" role={drawerOpen ? "dialog" : undefined} aria-modal={drawerOpen ? "true" : undefined} aria-label={tx("メインメニュー", "Main menu", "Menú principal")}>
            {desktop
              ? <button className="pt-drawer-close pt-sidebar-collapse" type="button" onClick={toggleCollapsed} aria-label={tx("メニューをたたむ", "Hide menu", "Ocultar menú")} title={tx("メニューをたたむ", "Hide menu", "Ocultar menú")}><PanelLeftClose size={20} /></button>
              : <button className="pt-drawer-close" type="button" onClick={closeMenu} aria-label={tx("メニューを閉じる", "Close menu", "Cerrar menú")}><X size={22} /></button>}
            <Link className="pt-partner-brand" onClick={drawerOpen ? closeMenu : undefined} href="/partner/"><span className="pt-brand-symbol">K<span>+</span></span><span>KAMEHAME<small>JAPAN / PARTNER</small></span></Link>
            <p className="pt-nav-label">{tx("パートナーワークスペース", "YOUR WORKSPACE", "SU ESPACIO DE TRABAJO")}</p>
            <nav aria-label={tx("メインメニュー", "Main menu", "Menú principal")}>
              {hotelNav.map(([href, key]) => { const Icon = NAV_ICONS[key]; return <Link data-guide={key === "guide" || undefined} aria-label={T.nav[key] + (key === "chats" && unreadChats ? " ("+unreadChats+")" : "")} title={T.nav[key]} key={href} href={href} onClick={drawerOpen ? closeMenu : undefined} className={active(href) ? "on" : ""} aria-current={active(href) ? "page" : undefined}><Icon size={18} aria-hidden="true"/><span>{T.nav[key]}</span>{key === "chats" && unreadChats>0 && <b className="pt-nav-count" aria-label={tx("未読","Unread","Sin leer")}>{unreadChats>99 ? "99+" : unreadChats}</b>}</Link>; })}
            </nav>
            <div className="pt-sidebar-bottom"><span>KAMEHAME JAPAN</span><p>{tx("日本の体験を、お客様へ。", "Bring Japan closer to your guests.", "Acerque Japón a sus huéspedes.")}</p><a href="mailto:hello@kamehame-japan.com">{tx("運営に問い合わせる", "Contact our team", "Contactar con nuestro equipo")}<ArrowUpRight size={15} aria-hidden="true"/></a></div>
          </aside>}
        </>}
        <header className="pt-top" inert={drawerOpen}>
          {kind === "hotel" && (desktop
            ? collapsed && <button id="partner-menu-toggle" type="button" className="pt-menu-toggle" aria-expanded={!collapsed} aria-controls="partner-navigation" aria-label={lang !== "ja" ? (collapsed ? "Show menu" : "Hide menu") : (collapsed ? "メニューを表示" : "メニューをたたむ")} title={lang !== "ja" ? (collapsed ? "Show menu" : "Hide menu") : (collapsed ? "メニューを表示" : "メニューをたたむ")} onClick={toggleCollapsed}>{collapsed ? <PanelLeftOpen size={22}/> : <PanelLeftClose size={22}/>}</button>
            : <button id="partner-menu-toggle" type="button" className="pt-menu-toggle" aria-expanded={menuOpen} aria-controls="partner-navigation" aria-label={lang !== "ja" ? (menuOpen ? "Close menu" : "Open menu") : (menuOpen ? "メニューを閉じる" : "メニューを開く")} onClick={() => setMenuOpen((v) => !v)}>{menuOpen ? <X size={22}/> : <Menu size={22}/>}</button>)}
          <Link className="pt-brand" href={`/${kind === "hotel" ? "partner" : "ops"}/`}>KAMEHAME JAPAN <span>{kind === "hotel" ? T.brand.partner : T.brand.ops}</span></Link>
          {hotel && <NotificationBell key={hotel.id} site={hotel.id} onCount={setUnreadChats} />}
          <div className="pt-user">
            {kind === "hotel" && (me.hotels?.length ?? 0) > 1 && (
              <select value={hotelId ?? ""} onChange={(e) => setHotel(e.target.value)} aria-label={T.shell.chooseSite}>{me.hotels!.map((h) => <option key={h.id} value={h.id}>{h.name}</option>)}</select>
            )}
            {kind === "hotel" && <LangSwitch lang={lang} onChange={setLang} />}
            <span className="pt-user-mail">{me.user.name ?? me.user.email}</span>
            <Button kind="link" small onClick={async () => { await api("POST", "auth/signout", { kind }); window.location.href = `/${kind === "hotel" ? "partner" : "ops"}/login/`; }}>{T.shell.signOut}</Button>
          </div>
        </header>
        <main className="pt-main" id="partner-main" tabIndex={-1} inert={drawerOpen}>
          {me.demo && <Notice tone="info">{tx("デモ画面：実績・予約情報はサンプルです。案件登録はこのタブ内で試せます。", "Demo · Sample bookings and results. You can try creating a case in this tab.", "Demo · Reservas y resultados de muestra. Puede probar a registrar un caso en esta pestaña.")}</Notice>}
          {kind === "hotel" && !hotel ? <Notice tone="warn">{T.shell.noSite}</Notice> : <Fragment key={hotel?.id ?? kind}>{children}</Fragment>}
        </main>
        <footer className="pt-foot" inert={drawerOpen}>{T.shell.footer}</footer>
      </div>
    </Ctx.Provider>
  );
}

export function PartnerPage({ titleKey, children }: { titleKey: string; children: ReactNode }) {
  const { lang } = usePortal();
  const [section, key] = titleKey.split(".");
  const labels = DICT[lang][section as keyof typeof DICT.ja] as Record<string, unknown>;
  const title = labels[key];
  return <>{typeof title === "string" && <div className="pt-page-heading"><h1 className="pt-h1">{title}</h1></div>}{children}</>;
}

function LangSwitch({ lang, onChange }: { lang: PortalLang; onChange: (l: PortalLang) => void }) {
  return <select className="pt-lang" value={lang} onChange={(e) => onChange(asPortalLang(e.target.value))} aria-label={DICT[lang].shell.language}>{PORTAL_LANGS.map((l) => <option key={l} value={l}>{PORTAL_LANG_NAME[l]}</option>)}</select>;
}

function InitialPassword({onDone}:{onDone:()=>void}) {
  const [currentPassword,setCurrent]=useState(""),[password,setPassword]=useState(""),[confirm,setConfirm]=useState(""),[error,setError]=useState(""),[busy,setBusy]=useState(false);
  return <div className="pt-login"><div className="pt-login-box"><h1>初回パスワード変更</h1><p>{passwordRules(false)}</p>{error&&<Notice tone="bad">{error}</Notice>}<form className="pt-form" onSubmit={async e=>{e.preventDefault();if(!validNewPassword(password)){setError(passwordRules(false));return}if(password!==confirm){setError("確認用パスワードが一致しません。");return}setBusy(true);setError("");try{await api("POST","auth/password-change-initial",{currentPassword,password});onDone()}catch(e){setError(errorText(e))}finally{setBusy(false)}}}>
    <label className="pt-field">仮パスワード<PasswordInput autoComplete="current-password" required maxLength={128} value={currentPassword} onChange={e=>setCurrent(e.target.value)}/></label>
    <label className="pt-field">新しいパスワード<PasswordInput autoComplete="new-password" required minLength={8} maxLength={128} value={password} onChange={e=>setPassword(e.target.value)}/></label>
    <label className="pt-field">新しいパスワード（確認）<PasswordInput autoComplete="new-password" required minLength={8} maxLength={128} value={confirm} onChange={e=>setConfirm(e.target.value)}/></label>
    <Button type="submit" disabled={busy}>変更してログインに戻る</Button><Button kind="link" onClick={async()=>{await api("POST","auth/signout",{kind:"ops"});onDone()}}>ログアウト</Button>
  </form></div></div>;
}

function Login({ kind, onDone, lang, onLang }: { kind: Kind; onDone: () => void; lang: PortalLang; onLang: (l: PortalLang) => void }) {
  const L = DICT[lang].login;
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false), [msg, setMsg] = useState<string | null>(null), [err, setErr] = useState<string | null>(null);
  const [password, setPassword] = useState("");
  const [resetMode, setResetMode] = useState(false), [resetToken, setResetToken] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  useEffect(() => {
    const token = setupTokenFromHash();
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the fragment is available only in the browser
    if (token) { setResetToken(token); window.history.replaceState(null, "", window.location.pathname + window.location.search); }
  }, [kind]);
  const demoLogin = kind === "hotel" && email.trim().toLowerCase() === DEMO_EMAIL;
  const request = async () => {
    if (busy) return;
    setBusy(true); setErr(null); setMsg(null);
    try {
      if (demoLogin && !resetMode && !resetToken) {
        await api("POST", "auth/demo-login", { email, password, kind });
        setPassword(""); onDone(); return;
      }
      {
        if (resetToken) {
          if (!validNewPassword(password)) { setErr(passwordRules(lang !== "ja")); return; }
          if (password !== confirmPassword) { setErr(tx("確認用パスワードが一致しません。", "Passwords do not match.", "Las contraseñas no coinciden.")); return; }
          await api("POST", "auth/password-set", { kind, token: resetToken, password });
          setResetToken(""); setPassword(""); setConfirmPassword("");
          setMsg(tx("パスワードを設定しました。メールアドレスとパスワードでログインしてください。", "Password saved. Sign in with your email and password.", "Contraseña guardada. Inicie sesión con su correo y contraseña."));
        } else if (resetMode) {
          await api("POST", "auth/password-request", { kind, email });
          setMsg(tx("登録済みのメールアドレスに設定用リンクを送信します。メールをご確認ください（有効期限30分）。", "If this address is registered, a setup link will arrive by email. It expires in 30 minutes.", "Si la dirección está registrada, recibirá un enlace de configuración por correo. Caduca en 30 minutos."));
        } else { await api("POST", "auth/password-login", { kind, email, password }); setPassword(""); onDone(); }
        return;
      }
    } catch (e) { setErr(errorText(e)); } finally { setBusy(false); }
  };
  return (
    <div className="pt-login">
      <div className="pt-login-box">
        <div className="pt-row" style={{ justifyContent: "space-between" }}>
          <p className="pt-brand" style={{ margin: 0 }}>KAMEHAME JAPAN <span>{kind === "hotel" ? DICT[lang].brand.loginPartner : DICT[lang].brand.loginOps}</span></p>
          {kind === "hotel" && <LangSwitch lang={lang} onChange={onLang} />}
        </div>
        <h1>{resetToken ? (tx("パスワードを設定", "Set password", "Crear contraseña")) : resetMode ? (tx("パスワード再設定", "Reset password", "Restablecer contraseña")) : L.h}</h1>
        {msg && <Notice tone="info">{msg}</Notice>}
        {(
          <form onSubmit={(e) => { e.preventDefault(); void request(); }}>
            {!resetToken && <label className="pt-field"><span className="pt-field-l">{L.email}</span><input type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoFocus /></label>}
            {!resetMode && <label className="pt-field"><span className="pt-field-l">{tx("パスワード", "Password", "Contraseña")}</span><PasswordInput autoComplete={resetToken ? "new-password" : "current-password"} minLength={resetToken ? 8 : undefined} required maxLength={128} value={password} onChange={e => setPassword(e.target.value)} /></label>}
            {resetToken && <label className="pt-field"><span className="pt-field-l">{tx("パスワード（確認）", "Confirm password", "Confirmar contraseña")}</span><PasswordInput autoComplete="new-password" minLength={8} maxLength={128} required value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} /></label>}
            <p className="pt-login-note">{(resetToken ? passwordRules(lang !== "ja") : tx("管理者が発行したアカウントでログインしてください。", "Use your personal email address and password.", "Use su correo electrónico personal y su contraseña."))}</p>
            <Button type="submit" disabled={busy}>{(resetToken ? (tx("パスワードを設定", "Save password", "Guardar contraseña")) : resetMode ? (tx("設定用リンクを送る", "Send setup link", "Enviar enlace de configuración")) : L.signIn)}</Button>
            {<Button kind="link" onClick={() => { setResetMode(!resetMode && !resetToken); setResetToken(""); setEmail(""); setPassword(""); setErr(null); setMsg(null); }}>{resetMode || resetToken ? (tx("ログインに戻る", "Back to sign-in", "Volver al inicio de sesión")) : (tx("パスワードを忘れた方", "Forgot password", "¿Olvidó su contraseña?"))}</Button>}
          </form>
        )}
        {err && <Notice tone="bad">{err}</Notice>}
      </div>
    </div>
  );
}
