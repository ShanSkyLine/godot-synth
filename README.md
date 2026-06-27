# ⬡ GODOT SYNTH

> GDScript → C# переводчик для Godot 4 · Работает локально через Ollama · Без API ключей

---

## 🇷🇺 Русский

### Что это такое

**GODOT SYNTH** — веб-инструмент, который переводит GDScript код на C# (GodotSharp) для Godot 4.
Работает **полностью локально** через [Ollama](https://ollama.com) — никаких API ключей, никаких платежей, никакого интернета во время перевода.

### Принцип работы

```
[GDScript код]
      ↓
[Godot Synth UI]
      ↓
[Ollama API — localhost:11434]
      ↓
[Локальная LLM модель]
      ↓
[C# код для Godot 4]
```

1. Пользователь вставляет GDScript в левую панель
2. Выбирает модель из списка
3. Нажимает **Translate →**
4. Запрос уходит на локальный Ollama сервер (`/api/chat`)
5. Модель получает системный промпт с правилами перевода и возвращает **только** C# код
6. Результат отображается в правой панели

### Установка и запуск

**1. Установи Ollama**

```bash
# macOS / Linux
curl -fsSL https://ollama.com/install.sh | sh

# Windows — скачай установщик с https://ollama.com
```

**2. Скачай модель**

| Модель | Команда | RAM | Ссылка |
|--------|---------|-----|--------|
| Qwen2.5-Coder 7B ⭐ | `ollama pull qwen2.5-coder:7b` | ~5 GB | [HuggingFace](https://huggingface.co/bartowski/Qwen2.5-Coder-7B-Instruct-GGUF) |
| DeepSeek-Coder V2 Lite | `ollama pull deepseek-coder-v2:lite` | ~9 GB | [HuggingFace](https://huggingface.co/bartowski/DeepSeek-Coder-V2-Lite-Instruct-GGUF) |
| Gemma 3 12B | `ollama pull gemma3:12b` | ~8 GB | [HuggingFace](https://huggingface.co/unsloth/gemma-3-12b-it-GGUF) |
| Gemma 3 4B | `ollama pull gemma3:4b` | ~3 GB | [HuggingFace](https://huggingface.co/unsloth/gemma-3-12b-it-GGUF) |

> **Совет:** Qwen2.5-Coder 7B — лучший выбор. Заточен под код, быстрый, работает на 8 GB RAM.

**3. Запусти сервер**

```bash
ollama serve
```

**4. Запусти Godot Synth**

```bash
git clone https://github.com/your-username/godot-synth.git
cd godot-synth
npm install
npm run dev
```

Открой `http://localhost:5173` в браузере.

### Что умеет переводить

- Узлы (`Node`, `CharacterBody2D`, `Area2D` и др.)
- Сигналы (`signal`, `emit_signal`, `connect`)
- Экспортируемые переменные (`@export`)
- Автозагрузки / Singletons
- Встроенные методы (`_ready`, `_process`, `_physics_process` и др.)
- Входные события (`Input.is_action_pressed` и др.)

### Стек

| Что | Чем |
|-----|-----|
| UI | React (JSX) |
| Стили | Inline CSS |
| AI | Ollama (локальный LLM сервер) |
| Протокол | Ollama `/api/chat` REST API |
| Хостинг фронта | Vite / любой статический хостинг |

---

## 🇬🇧 English

### What is this

**GODOT SYNTH** is a web tool that translates GDScript code to C# (GodotSharp) for Godot 4.
Runs **100% locally** via [Ollama](https://ollama.com) — no API keys, no payments, no internet required during translation.

### How it works

```
[GDScript code]
      ↓
[Godot Synth UI]
      ↓
[Ollama API — localhost:11434]
      ↓
[Local LLM model]
      ↓
[C# code for Godot 4]
```

1. User pastes GDScript into the left panel
2. Selects a model from the dropdown
3. Clicks **Translate →**
4. The request is sent to the local Ollama server (`/api/chat`)
5. The model receives a system prompt with translation rules and returns **only** C# code
6. The result appears in the right panel

### Installation & Setup

**1. Install Ollama**

```bash
# macOS / Linux
curl -fsSL https://ollama.com/install.sh | sh

# Windows — download the installer from https://ollama.com
```

**2. Pull a model**

| Model | Command | RAM | Link |
|-------|---------|-----|------|
| Qwen2.5-Coder 7B ⭐ | `ollama pull qwen2.5-coder:7b` | ~5 GB | [HuggingFace](https://huggingface.co/bartowski/Qwen2.5-Coder-7B-Instruct-GGUF) |
| DeepSeek-Coder V2 Lite | `ollama pull deepseek-coder-v2:lite` | ~9 GB | [HuggingFace](https://huggingface.co/bartowski/DeepSeek-Coder-V2-Lite-Instruct-GGUF) |
| Gemma 3 12B | `ollama pull gemma3:12b` | ~8 GB | [HuggingFace](https://huggingface.co/unsloth/gemma-3-12b-it-GGUF) |
| Gemma 3 4B | `ollama pull gemma3:4b` | ~3 GB | [HuggingFace](https://huggingface.co/unsloth/gemma-3-12b-it-GGUF) |

> **Tip:** Qwen2.5-Coder 7B is the best choice. Code-focused, fast, runs on 8 GB RAM.

**3. Start the server**

```bash
ollama serve
```

**4. Run Godot Synth**

```bash
git clone https://github.com/your-username/godot-synth.git
cd godot-synth
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.

### What it can translate

- Nodes (`Node`, `CharacterBody2D`, `Area2D`, etc.)
- Signals (`signal`, `emit_signal`, `connect`)
- Exported variables (`@export`)
- Autoloads / Singletons
- Built-in engine methods (`_ready`, `_process`, `_physics_process`, etc.)
- Input events (`Input.is_action_pressed`, etc.)

### Tech stack

| What | With |
|------|------|
| UI | React (JSX) |
| Styles | Inline CSS |
| AI | Ollama (local LLM server) |
| Protocol | Ollama `/api/chat` REST API |
| Frontend hosting | Vite / any static host |

---

## License

MIT — do whatever you want with it.
