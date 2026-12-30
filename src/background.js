var background = (function() {
    function e(e) {
        return e == null || typeof e == `function` ? {
            main: e
        } : e
    }
    var t = globalThis.browser?.runtime?.id ? globalThis.browser : globalThis.chrome,
        n = `open-in-basic-window`,
        r = [`link`, `image`, `video`, `audio`, `frame`, `page`],
        i = [`tab`],
        a = [`bookmark`],
        o = {
            link: `menuTargetLink`,
            image: `menuTargetImage`,
            video: `menuTargetVideo`,
            audio: `menuTargetAudio`,
            frame: `menuTargetFrame`,
            page: `menuTargetPage`,
            tab: `menuTargetTab`,
            bookmark: `menuTargetBookmark`
        };
    function s(e, t) {
        let n = f(e),
            r = () => c(e, t);
        e.runtime.onInstalled.addListener(r), e.runtime.onStartup.addListener(r), n.onClicked.addListener((t, n) => l(e, t, n))
    }
    async function c(e, t) {
        let n = f(e);
        await n.removeAll();
        let r = p(t);
        for (let t of r) try {
            await m(e, n, t)
        } catch (e) {
            if (t !== `tab`) throw e
        }
    }
    async function l(e, t, n) {
        let r = g(t.menuItemId);
        if (!r) return;
        let i = await u(e, t, n, r);
        if (!y(i)) return;
        let a = {
                url: i,
                type: `popup`,
                focused: !0
            },
            o = await d(e, t, n);
        o && (a.cookieStoreId = o), await e.windows.create(a)
    }
    async function u(e, t, n, r = g(t.menuItemId)) {
        switch (r) {
            case `link`:
                return t.linkUrl;
            case `image`:
            case `video`:
            case `audio`:
                return t.srcUrl;
            case `frame`:
                return t.frameUrl;
            case `bookmark`: {
                if (!t.bookmarkId) return;
                let [n] = await e.bookmarks.get(t.bookmarkId);
                return n.url
            }
            case `page`:
                return t.pageUrl;
            case `tab`:
                return n?.url;
            default:
                return t.linkUrl ?? t.srcUrl ?? t.frameUrl ?? n?.url ?? t.pageUrl
        }
    }
    async function d(e, t, n) {
        if (!(!n?.id || t.bookmarkId)) try {
            return (await e.tabs.get(n.id))
                .cookieStoreId
        } catch {
            return
        }
    }
    function f(e) {
        return e.menus ?? e.contextMenus
    }
    function p(e) {
        return e === `firefox` ? [...r, ...i, ...a] : [...r, ...i]
    }
    function m(e, t, n) {
        return t.create({
            id: h(n),
            title: _(e, n),
            contexts: [n]
        })
    }
    function h(e) {
        return `${n}:${e}`
    }
    function g(e) {
        if (e === `open-in-basic-window` || typeof e != `string`) return;
        let t = e.slice(`${n}:`.length);
        if (e === h(t) && v(t)) return t
    }
    function _(e, t) {
        let n = e.i18n.getMessage(o[t]);
        return e.i18n.getMessage(`menuOpenInBasicWindow`, n)
    }
    function v(e) {
        return e in o
    }
    function y(e) {
        return typeof e == `string` && /^https?:\/\//i.test(e)
    }
    var b = e(() => {
            s(t, `firefox`)
        }),
        x = class {
            constructor(e) {
                if (e === `<all_urls>`) this.isAllUrls = !0, this.protocolMatches = [...x.PROTOCOLS], this.hostnameMatch = `*`, this.pathnameMatch = `*`;
                else {
                    let t = /(.*):\/\/(.*?)(\/.*)/.exec(e);
                    if (t == null) throw new C(e, `Incorrect format`);
                    let [n, r, i, a] = t;
                    w(e, r), T(e, i), this.protocolMatches = r === `*` ? [`http`, `https`] : [r], this.hostnameMatch = i, this.pathnameMatch = a
                }
            }
            includes(e) {
                if (this.isAllUrls) return !0;
                let t = typeof e == `string` ? new URL(e) : e instanceof Location ? new URL(e.href) : e;
                return !!this.protocolMatches.find(e => {
                    if (e === `http`) return this.isHttpMatch(t);
                    if (e === `https`) return this.isHttpsMatch(t);
                    if (e === `file`) return this.isFileMatch(t);
                    if (e === `ftp`) return this.isFtpMatch(t);
                    if (e === `urn`) return this.isUrnMatch(t)
                })
            }
            isHttpMatch(e) {
                return e.protocol === `http:` && this.isHostPathMatch(e)
            }
            isHttpsMatch(e) {
                return e.protocol === `https:` && this.isHostPathMatch(e)
            }
            isHostPathMatch(e) {
                if (!this.hostnameMatch || !this.pathnameMatch) return !1;
                let t = [this.convertPatternToRegex(this.hostnameMatch), this.convertPatternToRegex(this.hostnameMatch.replace(/^\*\./, ``))],
                    n = this.convertPatternToRegex(this.pathnameMatch);
                return !!t.find(t => t.test(e.hostname)) && n.test(e.pathname)
            }
            isFileMatch(e) {
                throw Error(`Not implemented: file:// pattern matching. Open a PR to add support`)
            }
            isFtpMatch(e) {
                throw Error(`Not implemented: ftp:// pattern matching. Open a PR to add support`)
            }
            isUrnMatch(e) {
                throw Error(`Not implemented: urn:// pattern matching. Open a PR to add support`)
            }
            convertPatternToRegex(e) {
                let t = this.escapeForRegex(e)
                    .replace(/\\\*/g, `.*`);
                return RegExp(`^${t}$`)
            }
            escapeForRegex(e) {
                return e.replace(/[.*+?^${}()|[\]\\]/g, `\\$&`)
            }
        },
        S = x;
    S.PROTOCOLS = [`http`, `https`, `file`, `ftp`, `urn`];
    var C = class extends Error {
        constructor(e, t) {
            super(`Invalid match pattern "${e}": ${t}`)
        }
    };
    function w(e, t) {
        if (!S.PROTOCOLS.includes(t) && t !== `*`) throw new C(e, `${t} not a valid protocol (${S.PROTOCOLS.join(`, `)})`)
    }
    function T(e, t) {
        if (t.includes(`:`)) throw new C(e, `Hostname cannot include a port`);
        if (t.includes(`*`) && t.length > 1 && !t.startsWith(`*.`)) throw new C(e, `If using a wildcard (*), it must go at the start of the hostname`)
    }
    var E = {
            debug: (...e) => ([...e], void 0),
            log: (...e) => ([...e], void 0),
            warn: (...e) => ([...e], void 0),
            error: (...e) => ([...e], void 0)
        },
        D;
    try {
        D = b.main(), D instanceof Promise && console.warn(`The background's main() function return a promise, but it must be synchronous`)
    } catch (e) {
        throw E.error(`The background crashed on startup!`), e
    }
    return D
})();
