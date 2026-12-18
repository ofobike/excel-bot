<template>
  <router-view></router-view>
</template>

<script setup>
</script>

<style>
:root {
  --color-bg: #F2F2F7;
  --color-surface: #FFFFFF;
  --color-surface-elevated: rgba(255, 255, 255, 0.95);
  --color-border: rgba(0, 0, 0, 0.08);
  --color-border-light: rgba(0, 0, 0, 0.04);
  --color-text: #1C1C1E;
  --color-text-secondary: #8E8E93;
  --color-muted: #8E8E93;
  --color-primary: #007AFF;
  --color-success: #34C759;
  --color-warning: #FF9F0A;
  --color-danger: #FF3B30;
  --color-info: #5856D6;

  --shadow-sm: 0 1px 2px rgba(0, 0, 0, 0.05);
  --shadow-md: 0 4px 12px rgba(0, 0, 0, 0.08);
  --shadow-lg: 0 8px 24px rgba(0, 0, 0, 0.12);
  --shadow-elevated: 0 12px 40px rgba(0, 0, 0, 0.15);
  --shadow-elev-2: 0 8px 32px rgba(0, 0, 0, 0.12);

  --radius-sm: 8px;
  --radius-md: 12px;
  --radius-lg: 16px;
  --radius-xl: 20px;

  --spacing-xs: 4px;
  --spacing-sm: 8px;
  --spacing-md: 16px;
  --spacing-lg: 24px;
  --spacing-xl: 32px;
}

html, body, #app {
  height: 100%;
}

body {
  margin: 0;
  background: var(--color-bg);
  color: var(--color-text);
  font-family: -apple-system, BlinkMacSystemFont, 'SF Pro Text', 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  line-height: 1.5;
}

*, *::before, *::after {
  box-sizing: border-box;
}

#app {
  text-align: initial;
}

::-webkit-scrollbar {
  width: 6px;
  height: 6px;
}

::-webkit-scrollbar-track {
  background: transparent;
}

::-webkit-scrollbar-thumb {
  background: rgba(0, 0, 0, 0.15);
  border-radius: 3px;
}

::-webkit-scrollbar-thumb:hover {
  background: rgba(0, 0, 0, 0.25);
}

button, .btn {
  appearance: none;
  -webkit-appearance: none;
  border: none;
  border-radius: var(--radius-md);
  background: var(--color-surface);
  color: var(--color-text);
  font: inherit;
  font-weight: 500;
  padding: 10px 18px;
  line-height: 1.4;
  cursor: pointer;
  transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  font-size: 14px;
  position: relative;
  overflow: hidden;
}

button:focus-visible,
.btn:focus-visible {
  outline: none;
  box-shadow: 0 0 0 4px rgba(0, 122, 255, 0.3);
}

button:active:not(:disabled),
.btn:active:not(:disabled) {
  transform: scale(0.97);
}

button[disabled],
.btn[disabled] {
  opacity: 0.5;
  cursor: not-allowed;
  transform: none;
}

.btn-primary {
  background: var(--color-primary);
  color: white;
  box-shadow: 0 2px 8px rgba(0, 122, 255, 0.25);
}

.btn-primary:hover:not(:disabled) {
  background: #0066DD;
  box-shadow: 0 4px 14px rgba(0, 122, 255, 0.35);
  transform: translateY(-1px);
}

.btn-primary:active:not(:disabled) {
  transform: translateY(0) scale(0.97);
  box-shadow: 0 2px 6px rgba(0, 122, 255, 0.2);
}

.btn-secondary {
  background: rgba(0, 0, 0, 0.05);
  color: var(--color-text);
}

.btn-secondary:hover:not(:disabled) {
  background: rgba(0, 0, 0, 0.08);
}

.btn-success {
  background: var(--color-success);
  color: white;
  box-shadow: 0 2px 8px rgba(52, 199, 89, 0.25);
}

.btn-success:hover:not(:disabled) {
  background: #2DA44E;
  box-shadow: 0 4px 14px rgba(52, 199, 89, 0.35);
  transform: translateY(-1px);
}

.btn-warning {
  background: var(--color-warning);
  color: white;
  box-shadow: 0 2px 8px rgba(255, 159, 10, 0.25);
}

.btn-warning:hover:not(:disabled) {
  background: #E68A00;
  transform: translateY(-1px);
}

.btn-danger {
  background: var(--color-danger);
  color: white;
  box-shadow: 0 2px 8px rgba(255, 59, 48, 0.25);
}

.btn-danger:hover:not(:disabled) {
  background: #D63027;
  transform: translateY(-1px);
}

.btn-ghost {
  background: transparent;
  color: var(--color-primary);
}

.btn-ghost:hover:not(:disabled) {
  background: rgba(0, 122, 255, 0.08);
}

.btn-sm {
  padding: 8px 14px;
  font-size: 13px;
  border-radius: var(--radius-sm);
}

.btn-lg {
  padding: 14px 24px;
  font-size: 16px;
  border-radius: var(--radius-md);
}

input[type="text"],
input[type="email"],
input[type="password"],
input[type="number"],
input[type="search"],
input[type="url"],
input[type="tel"],
textarea,
select {
  appearance: none;
  -webkit-appearance: none;
  width: 100%;
  padding: 12px 16px;
  background: rgba(0, 0, 0, 0.03);
  border: 1.5px solid transparent;
  border-radius: var(--radius-md);
  font: inherit;
  font-size: 15px;
  color: var(--color-text);
  transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
  outline: none;
}

input:focus,
textarea:focus,
select:focus {
  background: var(--color-surface);
  border-color: var(--color-primary);
  box-shadow: 0 0 0 4px rgba(0, 122, 255, 0.12);
}

input::placeholder,
textarea::placeholder {
  color: var(--color-text-secondary);
}

::selection {
  background: rgba(0, 122, 255, 0.2);
  color: inherit;
}
</style>
