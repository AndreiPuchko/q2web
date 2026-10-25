import { Q2Form, Q2FormInput } from './Q2Form';
import { Q2App } from './Q2App';
// import cloneDeep from "lodash/cloneDeep";

export function showDialog(q2form: Q2FormInput) {
    Q2App.instance?.showDialog(q2form);

}

export function closeDialog(zIndex: string) {
    Q2App.instance?.closeDialog(zIndex);
}

export function GetQ2AppInstance() {
    const Q2AppInstance = Q2App.instance;
    return Q2AppInstance;
}

export async function apiRequest(path: string, options: RequestInit = {}) {
    const res = await fetch(`${Q2App.apiUrl}${path}`, {
        ...options,
        credentials: "include",
        headers: {
            "Content-Type": "application/json",
            ...(options.headers || {}),
        },
    });

    if (!res.ok) throw new Error("Request failed");
    return res.json();
}
export function generateRandomKey() {
    const id = (crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).substring(2, 15))
        .split("-")
        .join("");
    return "uid_" + id;
}

export function cloneForm<T extends Q2Form>(q2form: T): T {
    if (!q2form) throw new Error("cloneForm: q2form is undefined");
    return q2form;
    // const cloned = cloneDeep(q2form);

    // Object.setPrototypeOf(cloned, Object.getPrototypeOf(q2form));

    // const hookNames = [
    //     "hookShow",
    //     "hookSubmit",
    //     "hookCancel",
    //     "hookInputChanged",
    //     "hookFocusChanged",
    //     "hookClosed",
    // ];

    // for (const hook of hookNames) {
    //     if (typeof (q2form as any)[hook] === "function") {
    //         (cloned as any)[hook] = (q2form as any)[hook];
    //     }
    // }

    // return cloned;
}


export function injectCssText(id: string, cssText: string) {
    const el = document.getElementById(id);
    if (!el) return;

    // find or create <style>
    let style = el.firstElementChild;
    if (!style || style.tagName.toLowerCase() !== 'style') {
        style = document.createElement('style');
        el.prepend(style);
    }

    // Split CSS into rules safely (based on curly braces)
    const scopedParts = [];
    const ruleRegex = /([^{}]+)\{([^}]*)\}/g;
    let match;
    while ((match = ruleRegex.exec(cssText))) {
        let [_, selector, body] = match;
        selector = selector.trim();
        if (selector.startsWith('@')) {
            // keep @-rules untouched (or handle recursively if needed)
            scopedParts.push(`${selector} {${body}}`);
            continue;
        }
        const prefixedSelector = selector
            .split(',')
            .map(s => `[id="${id}"] ${s.trim()}`)
            .join(', ');
        scopedParts.push(`${prefixedSelector} {${body}}`);
    }

    style.textContent = scopedParts.join('\n');
}

export function waitForClose(elementId: string): Promise<void> {
    return new Promise((resolve) => {
        const el = document.getElementById(elementId);
        if (!el) {
            // Already removed
            resolve();
            return;
        }

        const observer = new MutationObserver(() => {
            if (!document.getElementById(elementId)) {
                observer.disconnect();
                resolve();
            }
        });

        observer.observe(document.body, { childList: true, subtree: true });
    });
}

export function resolveForm(input: Q2FormInput): Q2Form {
    return typeof input === "function"
        ? input()   // пробный инстанс
        : input;
};
