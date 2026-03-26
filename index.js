(function (global, factory) {
    typeof exports === 'object' && typeof module !== 'undefined'
        ? module.exports = factory(require('siyuan'))
        : typeof define === 'function' && define.amd
            ? define(['siyuan'], factory)
            : (global = typeof globalThis !== 'undefined' ? globalThis : global || self,
               global.MultiThemePlugin = factory(global.siyuan));
}(this, function (siyuan) {
    'use strict';

    const { Plugin, showMessage, Menu, Setting } = siyuan;

const THEMES = [
    { id: "default", name: "默认模式 (Default)" },
    { id: "nature", name: "养眼模式 (Nature)" },
    { id: "sepia", name: "护眼模式 (Sepia)" },
    { id: "high-contrast", name: "高对比模式 (High Contrast)" },
    { id: "vscode", name: "VS Code 模式 (VS Code)" },
    { id: "notion", name: "Notion 模式 (Notion)" },
    { id: "ruled-lines", name: "线条模式 (Ruled Lines)" },
    { id: "minimalist", name: "简洁模式 (Minimalist)" },
    { id: "dark", name: "暗黑模式 (Pure Dark)" },
    { id: "parchment", name: "羊皮纸模式 (Parchment)" },
    { id: "cyberpunk", name: "赛博朋克模式 (Cyberpunk)" },
    { id: "aurora", name: "极光模式 (Aurora)" },
    { id: "typewriter", name: "打字机模式 (Typewriter)" }
];

class MultiThemePlugin extends Plugin {
    onload() {
        this.currentTheme = "default";
        this.customColors = {
            enableCustom: false,
            primary: "#388e3c",
            background: "#ffffff",
            text: "#333333"
        };
        
        // Load saved theme and custom colors
        this.loadData("theme-config").then((data) => {
            if (data) {
                if (data.theme) this.currentTheme = data.theme;
                if (data.customColors) this.customColors = data.customColors;
            }
            this.applyTheme(this.currentTheme);
            this.applyCustomColors();
        });

        // Add top bar icon
        this.addTopBar({
            icon: "iconTheme",
            title: "百变主题 (Multi-Theme)",
            position: "right",
            callback: (event) => {
                this.showThemeMenu(event);
            }
        });
        
        this.initSetting();

        console.log("Multi Theme Plugin loaded.");
    }

    onunload() {
        this.applyTheme("default");
        this.removeCustomColors();
        console.log("Multi Theme Plugin unloaded.");
    }

    initSetting() {
        this.setting = new Setting({
            confirmCallback: () => {
                this.saveData("theme-config", {
                    theme: this.currentTheme,
                    customColors: this.customColors
                });
                this.applyCustomColors();
                showMessage("主题自定义设置已保存并生效");
            }
        });

        // Enable custom colors checkbox
        const enableCustomEl = document.createElement("input");
        enableCustomEl.type = "checkbox";
        enableCustomEl.className = "b3-switch fn__flex-center";
        enableCustomEl.checked = this.customColors.enableCustom;
        enableCustomEl.addEventListener("change", () => {
            this.customColors.enableCustom = enableCustomEl.checked;
        });

        this.setting.addItem({
            title: "启用自定义颜色",
            description: "开启后，下方设置的自定义颜色将覆盖当前主题的默认颜色。",
            createActionElement: () => enableCustomEl
        });

        // Primary color
        const primaryColorEl = document.createElement("input");
        primaryColorEl.type = "color";
        primaryColorEl.className = "b3-text-field";
        primaryColorEl.style.width = "50px";
        primaryColorEl.style.padding = "0";
        primaryColorEl.value = this.customColors.primary;
        primaryColorEl.addEventListener("input", () => {
            this.customColors.primary = primaryColorEl.value;
        });

        this.setting.addItem({
            title: "主色调 (Primary Color)",
            description: "设置主题的主色调（如光标、选中背景色、主要按钮等）。",
            createActionElement: () => primaryColorEl
        });

        // Background color
        const bgColorEl = document.createElement("input");
        bgColorEl.type = "color";
        bgColorEl.className = "b3-text-field";
        bgColorEl.style.width = "50px";
        bgColorEl.style.padding = "0";
        bgColorEl.value = this.customColors.background;
        bgColorEl.addEventListener("input", () => {
            this.customColors.background = bgColorEl.value;
        });

        this.setting.addItem({
            title: "背景色 (Background Color)",
            description: "设置编辑器和主界面的背景色。",
            createActionElement: () => bgColorEl
        });

        // Text color
        const textColorEl = document.createElement("input");
        textColorEl.type = "color";
        textColorEl.className = "b3-text-field";
        textColorEl.style.width = "50px";
        textColorEl.style.padding = "0";
        textColorEl.value = this.customColors.text;
        textColorEl.addEventListener("input", () => {
            this.customColors.text = textColorEl.value;
        });

        this.setting.addItem({
            title: "文字颜色 (Text Color)",
            description: "设置正文的主要文字颜色。",
            createActionElement: () => textColorEl
        });
    }

    applyCustomColors() {
        this.removeCustomColors();
        if (!this.customColors.enableCustom) return;

        const style = document.createElement("style");
        style.id = "plugin-multi-theme-custom-colors";
        style.innerHTML = `
            body {
                --b3-theme-primary: ${this.customColors.primary} !important;
                --b3-theme-background: ${this.customColors.background} !important;
                --b3-theme-surface: ${this.customColors.background} !important;
                --b3-theme-on-background: ${this.customColors.text} !important;
                --b3-theme-on-surface: ${this.customColors.text} !important;
            }
        `;
        document.head.appendChild(style);
    }

    removeCustomColors() {
        const style = document.getElementById("plugin-multi-theme-custom-colors");
        if (style) {
            style.remove();
        }
    }

    showThemeMenu(event) {
        const menu = new Menu("multi-theme-menu");
        THEMES.forEach((theme) => {
            menu.addItem({
                icon: this.currentTheme === theme.id ? "iconSelect" : "",
                label: theme.name,
                click: () => {
                    this.applyTheme(theme.id);
                    this.currentTheme = theme.id;
                    this.saveData("theme-config", { 
                        theme: theme.id,
                        customColors: this.customColors 
                    });
                    showMessage(`已切换至：${theme.name}`);
                }
            });
        });
        
        if (this.isMobile) {
            menu.fullscreen();
        } else {
            let rect = event.currentTarget.getBoundingClientRect();
            menu.open({
                x: rect.right,
                y: rect.bottom,
                isLeft: true,
            });
        }
    }

    applyTheme(themeId) {
        // Set a data attribute on the body to activate CSS
        document.body.setAttribute("data-plugin-multi-theme", themeId);
    }
}

return MultiThemePlugin;

}));