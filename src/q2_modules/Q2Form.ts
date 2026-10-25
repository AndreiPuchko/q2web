import Q2FrontForm from '../components/Q2FrontForm';
import { Q2DataList } from '../components/widgets/DataList';
import { showDialog, closeDialog } from './Q2Api';
import { generateRandomKey, GetQ2AppInstance } from "../q2_modules/Q2Api";
import React from "react";

export class Q2Control {
    column: string;
    label?: string;
    datalen?: number;
    datadec: number;
    datatype: string;
    size: string;
    stretch?: number;
    alignment?: number;
    control: string;
    readonly: boolean;
    disabled: boolean;
    key: string;
    valid: any;
    data?: any;
    pic: string;
    check?: boolean | string | number;
    checkChecked?: boolean | string | number;
    checkDisabled?: boolean | string | number;
    tag?: string;
    range?: string;
    style?: {};
    class?: string;

    constructor(
        column: string,
        label?: string,
        options: Partial<Q2Control> = {},
        key: string = "0"
    ) {
        this.column = column;
        this.label = label;
        this.datalen = options.datalen;
        this.datadec = options.datadec !== undefined ? options.datadec : 0;
        this.datatype = options.datatype !== undefined ? options.datatype : "";
        this.stretch = options.stretch !== undefined ? options.stretch : 1;
        this.size = options.size !== undefined ? options.size : "";
        this.alignment = options.alignment;
        this.control = options.control ?? 'line';
        this.readonly = options.readonly ?? false;
        this.disabled = options.disabled ?? false;
        this.key = key;
        this.valid = options.valid ?? (() => true);
        this.data = options.data;
        this.pic = options?.pic || "";
        this.check = options.check;
        this.checkChecked = options.checkChecked;
        this.checkDisabled = options.checkDisabled;
        this.tag = options.tag;
        this.range = options.range;
        this.style = options?.style || {};
        this.class = options?.class || "";

        if (this.control === "check") {
            this.stretch = 0
            this.size = "max"
        }
    }

    getStyle() {
        // console.log(this.control, this.label, this.stretch)
        if (this.datalen)
            return { flex: `0 1 auto`, maxWidth: `${this.datalen}rem` }
        else
            return { flex: `${this.stretch} ${this.stretch}`, width: "100%" }
    }
}

export class Q2Action {
    text: string;
    worker?: any;
    icon?: string;
    mess?: string;
    hotkey?: string;
    tag?: string;
    eof_disabled?: boolean;
    child_form?: any;
    child_where?: string;
    child_copy_mode?: boolean;
    child_noshow?: boolean;
    constructor(
        text: string,
        worker?: any,
        icon?: string,
        mess?: string,
        hotkey?: string,
        tag?: string,
        eof_disabled?: boolean,
        child_form?: any,
        child_where?: string,
        child_copy_mode?: boolean,
        child_noshow?: boolean
    ) {
        this.text = text
        this.worker = worker
        this.icon = icon
        this.mess = mess
        this.hotkey = hotkey
        this.tag = tag
        this.eof_disabled = eof_disabled
        this.child_form = child_form
        this.child_where = child_where
        this.child_copy_mode = child_copy_mode
        this.child_noshow = child_noshow
    }
}


type DataGridParams = {
    showCurrentRow?: boolean,
    showHeaders?: boolean,
    resizeColumns?: boolean,
    reorderColumns?: boolean,
    loader?: () => any,
    row_renderer?: (row: any, rowIndex: number) => React.ReactNode,
}

const defaultDataGridParams: DataGridParams = {
    showHeaders: true,
    showCurrentRow: true,
    resizeColumns: true,
    reorderColumns: true,
}

export class Q2Form {
    key: string;
    columns: any[];
    actions: any[];
    data: any[] | (() => void);
    loader: undefined | (() => any);
    hasCancelButton: boolean;
    hasOkButton: boolean;
    hasMaxButton: boolean;
    description: string;
    menubarpath: string;
    menutoolbar: boolean | number;
    subForm: boolean;
    title: string;
    icon: string;
    width: number | string;
    height: number | string;
    left: number | string;
    top: number | string;
    resizeable: boolean;
    moveable: boolean;
    frameless: boolean;
    x: number;
    y: number;
    s: Record<string, any> = {};
    w: Record<string, any> = {};
    c: Record<string, any> = {};
    hookInputChanged?: (form: Q2FrontForm) => void;
    hookFocusChanged?: (form: Q2FrontForm) => void;
    hookShow?: (form: Q2FrontForm) => void;
    hookSubmit?: (form: Q2FrontForm) => boolean | Promise<boolean>;
    hookCancel?: (form: Q2FrontForm) => boolean | Promise<boolean>;
    hookClosed?: (form: Q2FrontForm) => void;
    hookDataGridRowClicked?: (form: Q2DataList) => void;
    dialogIndex: string;
    formKey: string;
    frontForm: Q2FrontForm | undefined;
    class: string;
    dataGridParams: DataGridParams;
    cssText: string;
    restoreGeometry: boolean;
    payload: any;
    escapeEnabled: boolean;

    constructor(menubarpath: string = "", title: string = "", key: string = "", options: Partial<Q2Form> = {}) {
        this.key = key;
        this.columns = [];
        this.hasCancelButton = false;
        this.hasOkButton = false;
        this.hasMaxButton = true;
        this.description = "";
        this.menubarpath = menubarpath;
        this.menutoolbar = options.menutoolbar ?? false;
        this.subForm = false;
        if (options.data) this.data = options.data; else this.data = [];
        this.actions = [];
        this.title = title;
        this.icon = "form";
        this.width = "";
        this.height = "";
        this.left = "";
        this.top = "";
        this.resizeable = true;
        this.moveable = true;
        this.frameless = false;
        this.x = 0;
        this.y = 0;
        this.dialogIndex = "";
        this.formKey = "";
        this.frontForm = undefined;
        this.class = options.class || "";
        this.dataGridParams = { ...options.dataGridParams, ...defaultDataGridParams }
        this.cssText = options.cssText ? options.cssText : "";
        this.restoreGeometry = options.restoreGeometry ? options.restoreGeometry : true;
        this.payload = {};
        this.escapeEnabled = options.escapeEnabled || true;
        if (key === "") {
            this.key = generateRandomKey();
        }
        else {
            this.key = `${this.key}_${generateRandomKey()}`
        }
        Object.assign(this, options);
        // Ensure all columns are Q2Control instances
        if (this.columns && Array.isArray(this.columns)) {
            this.columns = this.columns.map((col: any, idx: number) =>
                col instanceof Q2Control
                    ? col
                    : new Q2Control(
                        col.column,
                        col.label,
                        col,
                        col.key ?? idx.toString()
                    )
            );
        }
    }

    check_frameless() {
        if (this.frameless && this.width === "") this.width = "100%"
        if (this.frameless && this.height === "") this.height = "100%"
        if (this.frameless && this.top === "") this.top = "0"
        if (this.frameless && this.left === "") this.left = "0"
        if (this.height === "") this.height = "auto"
        if (this.width === "") this.width = "auto"
        if (typeof this.height === "number" && this.height !== 0) {
            this.height = `${this.height}px`;
        }
        if (typeof this.width === "number" && this.width !== 0) {
            this.width = `${this.width}px`;
        }
    }

    add_control(column: string, label?: string, options: any = {}) {
        // const key = this.columns.length > 0 ? this.columns.length.toString() : "0";
        const ctrl = new Q2Control(column, label, options);
        // Sync all option keys to the control instance
        for (const key in options) {
            if (options.hasOwnProperty(key)) {
                (ctrl as any)[key] = options[key];
            }
        }
        this.columns.push(ctrl);
        return ctrl;
    }

    add_action(text: string,
        worker?: any,
        icon?: string,
        mess?: string,
        hotkey?: string,
        tag?: string,
        eof_disabled?: boolean,
        child_form?: any,
        child_where?: string,
        child_copy_mode?: boolean,
        child_noshow?: boolean
    ) {
        const act = new Q2Action(text,
            worker,
            icon,
            mess,
            hotkey,
            tag,
            eof_disabled,
            child_form,
            child_where,
            child_copy_mode,
            child_noshow);
        this.actions.push(act);
        return act;
    }

    showDialog() {
        showDialog(this);
    }

    closeDialog() {
        closeDialog(this.dialogIndex);
    }

    setCssText(cssText: string) {
        this.cssText = cssText;
        if (this.frontForm) {
            this.frontForm.setCssText(cssText)
        }
        this.updateForm();
    }

    async updateForm() {
        await GetQ2AppInstance()?.updateForm(this)
    }

    async getFormInstance(): Promise<Q2FrontForm | null> {
        const app = GetQ2AppInstance();
        if (!app) return null;
        // Find the dialog instance by dialogIndex
        const formInstance: Q2Form | undefined = Object.values(app.state.dialogs as Q2Form[]).find(
            (form: Q2Form) => form.dialogIndex === this.dialogIndex
        );
        if (formInstance && formInstance.frontForm && typeof formInstance.frontForm.waitForClose === "function") {
            return formInstance.frontForm
        }
        else {
            return null
        };
    }

    async waitForClose(): Promise<void> {
        const formInstance = await this.getFormInstance();
        // if (dialogInstance && dialogInstance.frontForm && typeof dialogInstance.frontForm.waitForClose === "function") {
        if (formInstance) {
            await formInstance.waitForClose();
        }
        // Fallback: observe DOM removal if frontForm is not available
        // else {
        //     await new Promise<void>((resolve) => {
        //         const id = this.dialogIndex;
        //         const el = document.getElementById(id);
        //         if (!el) {
        //             resolve();
        //             return;
        //         }
        //         const observer = new MutationObserver(() => {
        //             if (!document.getElementById(id)) {
        //                 observer.disconnect();
        //                 resolve();
        //             }
        //         });
        //         observer.observe(document.body, { childList: true, subtree: true });
        //     });
        // }
    }
}

export type Q2FormInput = Q2Form | (() => Q2Form);