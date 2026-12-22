export interface CodeBlock { title: string; lang: "rust" | "sql" | "json" | "toml" | "pest" | "text" | "tsx" | "bash"; code: string }
export interface ArchTab { id: string; label: string; intro: string; blocks: CodeBlock[] }

export const ARCH_TABS: ArchTab[] = [
  {
    id: "workspace",
    label: "Workspace",
    intro:
      "Семь крейтов с однонаправленными зависимостями: домен ничего не знает об инфраструктуре. app — единственная точка, где сходятся Tauri, UI и адаптеры. Никаких сетевых крейтов: ни reqwest, ни hyper, ни axum.",
    blocks: [
      {
        title: "Дерево проекта",
        lang: "text",
        code: String.raw`todo-app/
├── Cargo.toml                  # workspace
├── migrations/                 # sqlx::migrate! — единственный источник схемы
│   ├── 0001_init.sql
│   ├── 0002_fts5.sql
│   └── 0003_productivity.sql
├── crates/
│   ├── core/                   # домен: Task, Project, Tag, Recurrence, Priority
│   ├── storage/                # SQLite (sqlx), миграции, репозитории, импорт
│   ├── parser/                 # pest-грамматика ru/en, parse_task / parse_command
│   ├── voice/                  # cpal → WAV → whisper-rs, актор записи
│   ├── productivity/           # pomodoro-актор, time tracking
│   ├── analytics/              # streak, агрегаты, achievements
│   └── app/                    # Dioxus UI (WASM) + Tauri-команды
├── islands/                    # TS-острова: только dnd-kit и Web Speech
│   ├── kanban/                 # React + dnd-kit, сборка в islands.js
│   └── speech/                 # Web Speech API fallback
└── src-tauri/
    ├── tauri.conf.json
    ├── capabilities/default.json
    └── resources/models/       # ggml-tiny|base|small-{ru,en}.bin

Зависимости (стрелка = «зависит от»):
app → {core, storage, parser, voice, productivity, analytics}
storage → core          parser → core
voice → parser          productivity → core
analytics → core
core → (chrono, serde, thiserror, uuid) — и ничего больше`,
      },
      {
        title: "Cargo.toml (workspace)",
        lang: "toml",
        code: String.raw`[workspace]
resolver = "2"
members = ["crates/core", "crates/storage", "crates/parser",
           "crates/voice", "crates/productivity", "crates/analytics",
           "crates/app", "src-tauri"]

[workspace.package]
edition = "2021"
license = "MIT"

[workspace.dependencies]
tokio   = { version = "1", features = ["rt-multi-thread", "macros", "time", "sync", "fs"] }
chrono  = { version = "0.4", features = ["serde"] }
serde   = { version = "1", features = ["derive"] }
serde_json = "1"
thiserror = "2"
anyhow    = "1"                        # только на границах (app, src-tauri)
uuid      = { version = "1", features = ["v4", "serde"] }
sqlx      = { version = "0.8", features = ["runtime-tokio", "sqlite", "chrono", "uuid", "migrate"] }
pest      = "2"
pest_derive = "2"
cpal    = "0.15"
hound   = "3"                          # WAV в память
whisper-rs = "0.13"
fuzzy-matcher = "0.3"
tracing = "0.1"
tracing-subscriber = { version = "0.3", features = ["env-filter"] }
tracing-appender = "0.2"
dioxus  = { version = "0.6", features = ["desktop"] }
tauri   = { version = "2", features = ["tray-icon"] }
tauri-plugin-notification = "2"
tauri-plugin-fs = "2"
proptest = "1"
insta    = { version = "1", features = ["yaml"] }

[profile.release]
lto = "thin"
codegen-units = 1
strip = true`,
      },
    ],
  },
  {
    id: "sqlite",
    label: "SQLite · схема",
    intro:
      "Схема живёт только в migrations/ и применяется через sqlx::migrate!. Подзадачи — adjacency list + recursive CTE (неограниченная вложенность). Поиск — FTS5 c триггерами синхронизации. Прогресс проектов — чистый SQL.",
    blocks: [
      {
        title: "migrations/0001_init.sql",
        lang: "sql",
        code: String.raw`PRAGMA journal_mode = WAL;
PRAGMA foreign_keys = ON;

CREATE TABLE projects (
    id          TEXT PRIMARY KEY NOT NULL,
    name        TEXT NOT NULL CHECK (length(name) BETWEEN 1 AND 80),
    color       TEXT NOT NULL DEFAULT '#4da3ff',
    created_at  TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);

CREATE TABLE tasks (
    id            TEXT PRIMARY KEY NOT NULL,
    title         TEXT NOT NULL CHECK (length(title) BETWEEN 1 AND 300),
    notes         TEXT NOT NULL DEFAULT '',
    status        TEXT NOT NULL DEFAULT 'todo'
                  CHECK (status IN ('todo','progress','review','done')),
    priority      INTEGER NOT NULL DEFAULT 4 CHECK (priority BETWEEN 1 AND 4),
    project_id    TEXT REFERENCES projects(id) ON DELETE SET NULL,
    due_at        TEXT,                          -- RFC3339, NULL = без даты
    reminder_min  INTEGER,                       -- за N минут до due_at
    recurrence    TEXT,                          -- JSON: {"kind":"weekly","days":[0,2]}
    estimate_min  INTEGER CHECK (estimate_min > 0),
    sort_order    REAL NOT NULL DEFAULT 0,       -- дробный индекс для drag&drop
    created_at    TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
    completed_at  TEXT,
    archived_at   TEXT,
    deleted_at    TEXT                           -- мягкое удаление
);

CREATE INDEX idx_tasks_due      ON tasks(due_at)     WHERE deleted_at IS NULL;
CREATE INDEX idx_tasks_project  ON tasks(project_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_tasks_status   ON tasks(status)     WHERE deleted_at IS NULL;

-- Подзадачи: adjacency list, глубина не ограничена
CREATE TABLE subtasks (
    id         TEXT PRIMARY KEY NOT NULL,
    task_id    TEXT NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,
    parent_id  TEXT REFERENCES subtasks(id) ON DELETE CASCADE,
    title      TEXT NOT NULL,
    done       INTEGER NOT NULL DEFAULT 0,
    sort_order REAL NOT NULL DEFAULT 0
);
CREATE INDEX idx_subtasks_task   ON subtasks(task_id);
CREATE INDEX idx_subtasks_parent ON subtasks(parent_id);

CREATE TABLE tags (
    id    INTEGER PRIMARY KEY,
    name  TEXT NOT NULL UNIQUE COLLATE NOCASE
);
CREATE TABLE task_tags (
    task_id TEXT NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,
    tag_id  INTEGER NOT NULL REFERENCES tags(id) ON DELETE CASCADE,
    PRIMARY KEY (task_id, tag_id)
);`,
      },
      {
        title: "migrations/0002_fts5.sql + 0003_productivity.sql",
        lang: "sql",
        code: String.raw`-- FTS5: полнотекстовый поиск по названию и заметкам
CREATE VIRTUAL TABLE tasks_fts USING fts5(
    title, notes,
    content='tasks', content_rowid='rowid',
    tokenize='unicode61 remove_diacritics 2'
);
CREATE TRIGGER tasks_ai AFTER INSERT ON tasks BEGIN
    INSERT INTO tasks_fts(rowid, title, notes) VALUES (new.rowid, new.title, new.notes);
END;
CREATE TRIGGER tasks_ad AFTER DELETE ON tasks BEGIN
    INSERT INTO tasks_fts(tasks_fts, rowid, title, notes)
    VALUES ('delete', old.rowid, old.title, old.notes);
END;
CREATE TRIGGER tasks_au AFTER UPDATE OF title, notes ON tasks BEGIN
    INSERT INTO tasks_fts(tasks_fts, rowid, title, notes)
    VALUES ('delete', old.rowid, old.title, old.notes);
    INSERT INTO tasks_fts(rowid, title, notes) VALUES (new.rowid, new.title, new.notes);
END;

-- Pomodoro и time tracking
CREATE TABLE focus_sessions (
    id         TEXT PRIMARY KEY NOT NULL,
    task_id    TEXT REFERENCES tasks(id) ON DELETE SET NULL,
    started_at TEXT NOT NULL,
    minutes    INTEGER NOT NULL CHECK (minutes > 0),
    kind       TEXT NOT NULL CHECK (kind IN ('focus','break'))
);
CREATE TABLE time_entries (
    id         TEXT PRIMARY KEY NOT NULL,
    task_id    TEXT NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,
    started_at TEXT NOT NULL,
    ended_at   TEXT                              -- NULL = идёт сейчас
);
CREATE INDEX idx_entries_task ON time_entries(task_id);

CREATE TABLE achievements (
    id          TEXT PRIMARY KEY NOT NULL,
    unlocked_at TEXT NOT NULL
);
CREATE TABLE settings (key TEXT PRIMARY KEY NOT NULL, value TEXT NOT NULL);`,
      },
      {
        title: "Recursive CTE и агрегации (используются репозиториями)",
        lang: "sql",
        code: String.raw`-- Всё поддерево подзадач с глубиной (неограниченная вложенность)
WITH RECURSIVE tree(id, parent_id, title, done, depth) AS (
    SELECT id, parent_id, title, done, 0
    FROM subtasks WHERE task_id = ?1 AND parent_id IS NULL
    UNION ALL
    SELECT s.id, s.parent_id, s.title, s.done, t.depth + 1
    FROM subtasks s JOIN tree t ON s.parent_id = t.id
)
SELECT * FROM tree ORDER BY depth, id;

-- Прогресс проекта: доля выполненных + прогресс по листовым подзадачам
SELECT p.id, p.name,
       COUNT(t.id)                                        AS total,
       SUM(t.status = 'done')                             AS done,
       CAST(SUM(t.status = 'done') AS REAL) / MAX(COUNT(t.id), 1) AS progress
FROM projects p
LEFT JOIN tasks t ON t.project_id = p.id
                 AND t.deleted_at IS NULL AND t.archived_at IS NULL
GROUP BY p.id;

-- FTS5-поиск с ранжированием
SELECT t.*, bm25(tasks_fts) AS rank
FROM tasks_fts f JOIN tasks t ON t.rowid = f.rowid
WHERE tasks_fts MATCH ?1 AND t.deleted_at IS NULL
ORDER BY rank LIMIT 50;

-- Тепловая карта: завершения по дням за 16 недель
SELECT date(completed_at) AS day, COUNT(*) AS done
FROM tasks
WHERE status = 'done' AND deleted_at IS NULL
  AND completed_at >= date('now', '-112 days')
GROUP BY day ORDER BY day;`,
      },
    ],
  },
  {
    id: "core",
    label: "core · домен",
    intro:
      "Инварианты проверяются в конструкторах, поля приватны. Ошибки — thiserror. Recurrence знает, как вычислить следующее вхождение на chrono; статусы имеют явный граф переходов.",
    blocks: [
      {
        title: "crates/core/src/lib.rs",
        lang: "rust",
        code: String.raw`//! Домен. Зависимости: chrono, serde, thiserror, uuid. Никакой инфраструктуры.
use chrono::{DateTime, Datelike, Duration, Utc, Weekday};
use serde::{Deserialize, Serialize};
use thiserror::Error;
use uuid::Uuid;

#[derive(Debug, Error, PartialEq)]
pub enum DomainError {
    #[error("название задачи пусто")]
    EmptyTitle,
    #[error("название длиннее 300 символов")]
    TitleTooLong,
    #[error("интервал повтора должен быть не меньше 2 дней")]
    InvalidInterval,
    #[error("недельный повтор без дней недели")]
    EmptyWeekdays,
    #[error("недопустимый переход статуса: {0:?} -> {1:?}")]
    InvalidTransition(Status, Status),
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum Priority { P1 = 1, P2 = 2, P3 = 3, P4 = 4 }

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum Status { Todo, Progress, Review, Done }

impl Status {
    /// Явный граф переходов; переоткрытие done → todo разрешено.
    pub fn can_transition(self, to: Status) -> bool {
        use Status::*;
        matches!(
            (self, to),
            (Todo, Progress | Review | Done)
                | (Progress, Todo | Review | Done)
                | (Review, Progress | Done | Todo)
                | (Done, Todo)
        ) || self == to
    }
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(tag = "kind", rename_all = "lowercase")]
pub enum Recurrence {
    Daily,
    Weekdays,
    Weekly { days: Vec<u8> },          // 0 = Пн … 6 = Вс
    Custom { every_days: u16 },
}

impl Recurrence {
    pub fn validate(&self) -> Result<(), DomainError> {
        match self {
            Recurrence::Custom { every_days } if *every_days < 2 => Err(DomainError::InvalidInterval),
            Recurrence::Weekly { days } if days.is_empty() => Err(DomainError::EmptyWeekdays),
            _ => Ok(()),
        }
    }

    /// Следующее вхождение строго после from (сохраняет время суток).
    pub fn next_after(&self, from: DateTime<Utc>) -> DateTime<Utc> {
        let next_day = |mut d: DateTime<Utc>, pred: fn(Weekday) -> bool| {
            loop {
                d += Duration::days(1);
                if pred(d.weekday()) { return d; }
            }
        };
        match self {
            Recurrence::Daily => from + Duration::days(1),
            Recurrence::Weekdays => next_day(from, |w| {
                !matches!(w, Weekday::Sat | Weekday::Sun)
            }),
            Recurrence::Weekly { days } => next_day(from, |w| {
                days.contains(&(w.num_days_from_monday() as u8))
            }),
            Recurrence::Custom { every_days } => from + Duration::days(i64::from(*every_days)),
        }
    }
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Task {
    pub id: Uuid,
    title: String,
    pub notes: String,
    pub status: Status,
    pub priority: Priority,
    pub project_id: Option<Uuid>,
    pub tags: Vec<String>,
    pub due_at: Option<DateTime<Utc>>,
    pub reminder_min: Option<u32>,
    pub recurrence: Option<Recurrence>,
    pub estimate_min: Option<u32>,
    pub created_at: DateTime<Utc>,
    pub completed_at: Option<DateTime<Utc>>,
    pub archived_at: Option<DateTime<Utc>>,
    pub deleted_at: Option<DateTime<Utc>>,
}

impl Task {
    pub fn new(title: impl Into<String>) -> Result<Self, DomainError> {
        let title = title.into().trim().to_string();
        if title.is_empty() { return Err(DomainError::EmptyTitle); }
        if title.chars().count() > 300 { return Err(DomainError::TitleTooLong); }
        Ok(Self {
            id: Uuid::new_v4(), title, notes: String::new(),
            status: Status::Todo, priority: Priority::P4,
            project_id: None, tags: Vec::new(), due_at: None,
            reminder_min: None, recurrence: None, estimate_min: None,
            created_at: Utc::now(), completed_at: None,
            archived_at: None, deleted_at: None,
        })
    }

    pub fn title(&self) -> &str { &self.title }

    pub fn set_status(&mut self, to: Status) -> Result<(), DomainError> {
        if !self.status.can_transition(to) {
            return Err(DomainError::InvalidTransition(self.status, to));
        }
        self.completed_at = (to == Status::Done).then(Utc::now);
        self.status = to;
        Ok(())
    }

    /// Завершение повторяющейся задачи порождает следующее вхождение.
    pub fn complete(&mut self) -> Result<Option<Task>, DomainError> {
        self.set_status(Status::Done)?;
        match (self.recurrence.clone(), self.due_at) {
            (Some(r), Some(due)) => {
                r.validate()?;
                let mut next = self.clone();
                next.id = Uuid::new_v4();
                next.status = Status::Todo;
                next.completed_at = None;
                next.created_at = Utc::now();
                next.due_at = Some(r.next_after(due.max(Utc::now())));
                Ok(Some(next))
            }
            _ => Ok(None),
        }
    }
}`,
      },
    ],
  },
  {
    id: "storage",
    label: "storage · sqlx",
    intro:
      "Все запросы — compile-time checked (sqlx::query_as!, offline-режим через cargo sqlx prepare). Миграции применяются только sqlx::migrate!. Блокирующего I/O в async нет: пул sqlx сам асинхронный.",
    blocks: [
      {
        title: "crates/storage/src/lib.rs — подключение и миграции",
        lang: "rust",
        code: String.raw`use std::path::Path;
use sqlx::sqlite::{SqlitePool, SqlitePoolOptions, SqliteConnectOptions};
use std::str::FromStr;
use thiserror::Error;

pub mod tasks;
pub mod sessions;
pub mod import;

#[derive(Debug, Error)]
pub enum StorageError {
    #[error("ошибка sqlite: {0}")]
    Db(#[from] sqlx::Error),
    #[error("ошибка миграции: {0}")]
    Migrate(#[from] sqlx::migrate::MigrateError),
    #[error("ошибка домена: {0}")]
    Domain(#[from] core::DomainError),
    #[error("io: {0}")]
    Io(#[from] std::io::Error),
}

/// db_path = app_data_dir/todo.db — единственный вход в хранилище.
pub async fn connect(db_path: &Path) -> Result<SqlitePool, StorageError> {
    if let Some(dir) = db_path.parent() {
        tokio::fs::create_dir_all(dir).await?;
    }
    let opts = SqliteConnectOptions::from_str(&format!("sqlite://{}", db_path.display()))?
        .create_if_missing(true)
        .journal_mode(sqlx::sqlite::SqliteJournalMode::Wal)
        .foreign_keys(true);
    let pool = SqlitePoolOptions::new().max_connections(4).connect_with(opts).await?;
    sqlx::migrate!("../../migrations").run(&pool).await?;
    Ok(pool)
}`,
      },
      {
        title: "crates/storage/src/tasks.rs — репозиторий задач",
        lang: "rust",
        code: String.raw`use crate::StorageError;
use chrono::{DateTime, Utc};
use sqlx::SqlitePool;
use uuid::Uuid;

pub struct TaskRepo { pool: SqlitePool }

#[derive(Debug, sqlx::FromRow)]
pub struct TaskRow {
    pub id: String, pub title: String, pub notes: String,
    pub status: String, pub priority: i64, pub project_id: Option<String>,
    pub due_at: Option<DateTime<Utc>>, pub reminder_min: Option<i64>,
    pub recurrence: Option<String>, pub estimate_min: Option<i64>,
    pub sort_order: f64, pub completed_at: Option<DateTime<Utc>>,
}

impl TaskRepo {
    pub fn new(pool: SqlitePool) -> Self { Self { pool } }

    pub async fn insert(&self, t: &core::Task) -> Result<(), StorageError> {
        let id = t.id.to_string();
        let rec = t.recurrence.as_ref().map(serde_json::to_string).transpose()
            .map_err(|e| sqlx::Error::Encode(Box::new(e)))?;
        sqlx::query!(
            "INSERT INTO tasks (id, title, notes, status, priority, project_id,
                                due_at, reminder_min, recurrence, estimate_min)
             VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10)",
            id, t.title(), t.notes, t.status as _, t.priority as _,
            t.project_id.map(|p| p.to_string()), t.due_at, t.reminder_min,
            rec, t.estimate_min,
        ).execute(&self.pool).await?;
        for tag in &t.tags { self.link_tag(&id, tag).await?; }
        Ok(())
    }

    async fn link_tag(&self, task_id: &str, tag: &str) -> Result<(), StorageError> {
        sqlx::query!("INSERT INTO tags(name) VALUES (?1)
                      ON CONFLICT(name) DO NOTHING", tag)
            .execute(&self.pool).await?;
        sqlx::query!("INSERT INTO task_tags(task_id, tag_id)
                      SELECT ?1, id FROM tags WHERE name = ?2
                      ON CONFLICT DO NOTHING", task_id, tag)
            .execute(&self.pool).await?;
        Ok(())
    }

    /// Мягкое удаление — восстановление тривиально, undo в UI бесплатен.
    pub async fn soft_delete(&self, ids: &[Uuid]) -> Result<u64, StorageError> {
        let mut tx = self.pool.begin().await?;
        let mut n = 0;
        for id in ids {
            let id = id.to_string();
            n += sqlx::query!(
                "UPDATE tasks SET deleted_at = strftime('%Y-%m-%dT%H:%M:%fZ','now')
                 WHERE id = ?1 AND deleted_at IS NULL", id)
                .execute(&mut *tx).await?.rows_affected();
        }
        tx.commit().await?;
        Ok(n)
    }

    pub async fn search_fts(&self, q: &str) -> Result<Vec<TaskRow>, StorageError> {
        let pattern = format!("\"{}\"*", q.replace('"', ""));
        Ok(sqlx::query_as!(TaskRow,
            "SELECT t.id, t.title, t.notes, t.status, t.priority, t.project_id,
                    t.due_at, t.reminder_min, t.recurrence, t.estimate_min,
                    t.sort_order, t.completed_at
             FROM tasks_fts f JOIN tasks t ON t.rowid = f.rowid
             WHERE tasks_fts MATCH ?1 AND t.deleted_at IS NULL
             ORDER BY rank LIMIT 50", pattern)
            .fetch_all(&self.pool).await?)
    }

    /// Поддерево подзадач любой глубины одним запросом.
    pub async fn subtree(&self, task_id: &str) -> Result<Vec<(String, Option<String>, String, bool, i64)>, StorageError> {
        Ok(sqlx::query_as!(
            (String, Option<String>, String, bool, i64),
            "WITH RECURSIVE tree(id, parent_id, title, done, depth) AS (
                 SELECT id, parent_id, title, done, 0 FROM subtasks
                 WHERE task_id = ?1 AND parent_id IS NULL
                 UNION ALL
                 SELECT s.id, s.parent_id, s.title, s.done, t.depth + 1
                 FROM subtasks s JOIN tree t ON s.parent_id = t.id)
             SELECT id, parent_id, title, done, depth FROM tree
             ORDER BY depth, sort_order", task_id)
            .fetch_all(&self.pool).await?
            .into_iter().map(|r| (r.0, r.1, r.2, r.3, r.4)).collect())
    }

    /// Консистентный бэкап без блокировок — планировщик вызывает по расписанию.
    pub async fn backup_to(&self, path: &Path) -> Result<(), StorageError> {
        let p = path.display().to_string();
        sqlx::query("VACUUM INTO ?1").bind(&p).execute(&self.pool).await?;
        Ok(())
    }
}`,
      },
    ],
  },
  {
    id: "parser",
    label: "parser · pest",
    intro:
      "Грамматика выделяет сущности в любом порядке; всё, что не сматчилось, становится названием. Даты резолвит chrono от «сейчас». Команды — закрытый enum, разбор через match. Тесты: 30 табличных кейсов + proptest + insta.",
    blocks: [
      {
        title: "crates/parser/src/grammar.pest",
        lang: "pest",
        code: String.raw`WHITESPACE = _{ " " | "\t" }

priority_tag = { ^"p" ~ ("1"|"2"|"3"|"4") }
priority_word = { ^"срочно" | ^"критично" | ^"высокий приоритет"
                | ^"средний приоритет" | ^"низкий приоритет" | ^"не срочно" }
tag       = { "#" ~ ident }
project   = { ^"в проект" ~ ^"е"? ~ quoted_name | ^"в проект" ~ ^"е"? ~ name_words }
quoted_name = { ("\"" | "«") ~ name_words ~ ("\"" | "»") }
name_words  = { (LETTER | NUMBER | "-" | " ")+ }

rel_days  = { ^"сегодня" | ^"завтра" | ^"послезавтра" }
in_n      = { ^"через" ~ num ~ unit }
num       = { ASCII_DIGIT+ | ^"полтора" | ^"пару" | ^"два" | ^"две" }
unit      = { ^"минуты" | ^"минут" | ^"мин" | ^"часов" | ^"часа" | ^"час"
            | ^"дня" | ^"дней" | ^"день" | ^"недели" | ^"недель" | ^"неделю" }
weekday_at = { ^"в" ~ ( ^"понедельник" | ^"вторник" | ^"среду" | ^"четверг"
                      | ^"пятницу" | ^"субботу" | ^"воскресенье" ) }
clock     = { ^"в" ~ ASCII_DIGIT{1,2} ~ (":" | ".") ~ ASCII_DIGIT{2} }
date_dm   = { ASCII_DIGIT{1,2} ~ month_ru }
month_ru  = { ^"января" | ^"февраля" | ^"марта" | ^"апреля" | ^"мая" | ^"июня"
            | ^"июля" | ^"августа" | ^"сентября" | ^"октября" | ^"ноября" | ^"декабря" }

repeat_daily  = { ^"каждый день" | ^"ежедневно" }
repeat_wkdays = { ^"по будням" }
repeat_weekly = { ^"каждую неделю" | ^"еженедельно"
                | ^"по" ~ wd_pl ~ (^"," ~ wd_pl | ^"и" ~ wd_pl)* }
wd_pl = { ^"понедельникам" | ^"вторникам" | ^"средам" | ^"четвергам"
        | ^"пятницам" | ^"субботам" | ^"воскресеньям" }
repeat_custom = { ^"каждые" ~ ASCII_DIGIT+ ~ (^"дня" | ^"дней") }

estimate  = { ^"на" ~ num ~ (^"часа" | ^"часов" | ^"час" | ^"минут" | ^"мин" | ^"ч") }
ident     = { (LETTER | NUMBER | "-" | "_")+ }

entity = _{ priority_tag | priority_word | tag | project
          | repeat_daily | repeat_wkdays | repeat_weekly | repeat_custom
          | estimate | rel_days | in_n | weekday_at | clock | date_dm }
word   = { (!entity ~ ANY)+ }
input  = { SOI ~ (entity | word)* ~ EOI }`,
      },
      {
        title: "crates/parser/src/lib.rs",
        lang: "rust",
        code: String.raw`use chrono::{DateTime, Datelike, Duration, Local, TimeZone, Utc, Weekday};
use pest::Parser;
use pest_derive::Parser;
use thiserror::Error;

#[derive(Parser)]
#[grammar = "grammar.pest"]
struct TaskParser;

#[derive(Debug, Error)]
pub enum ParseError {
    #[error("грамматика: {0}")]
    Grammar(#[from] Box<pest::error::Error<Rule>>),
    #[error("неизвестная команда")]
    UnknownCommand,
}

#[derive(Debug, Default, Clone, PartialEq)]
pub struct ParsedTask {
    pub title: String,
    pub due_at: Option<DateTime<Utc>>,
    pub priority: Option<core::Priority>,
    pub tags: Vec<String>,
    pub project: Option<String>,
    pub recurrence: Option<core::Recurrence>,
    pub estimate_min: Option<u32>,
}

#[derive(Debug, Clone, PartialEq)]
pub enum Command {
    ShowToday, ShowAll, ShowUpcoming, ShowAnalytics,
    DeleteDone, FocusOn, PomodoroStart, NextTask, Stop, Repeat,
}

/// Разбор команды: нормализация + точный match по префиксам.
pub fn parse_command(raw: &str) -> Result<Command, ParseError> {
    let s = raw.trim().to_lowercase();
    let s = s.trim_end_matches(['.', '!', '?']);
    let cmd = match s {
        s if s.starts_with("покажи") || s.starts_with("показать") || s.starts_with("открой") => {
            if s.contains("сегодня") { Command::ShowToday }
            else if s.contains("аналитик") || s.contains("статистик") { Command::ShowAnalytics }
            else if s.contains("недел") || s.contains("план") { Command::ShowUpcoming }
            else { Command::ShowAll }
        }
        s if s.contains("удали") && s.contains("выполненн") => Command::DeleteDone,
        s if s.contains("фокус") && (s.contains("включи") || s.contains("режим")) => Command::FocusOn,
        s if (s.contains("старт") || s.contains("запусти")) && s.contains("помодоро") => Command::PomodoroStart,
        s if s.contains("следующ") && s.contains("задач") => Command::NextTask,
        "стоп" | "пауза" => Command::Stop,
        "повтори" | "ещё раз" | "еще раз" => Command::Repeat,
        _ => return Err(ParseError::UnknownCommand),
    };
    Ok(cmd)
}

/// Сущности вырезаются из строки; остаток — название задачи.
pub fn parse_task(raw: &str) -> Result<ParsedTask, ParseError> {
    parse_task_at(raw, Local::now())
}

pub fn parse_task_at(raw: &str, now: DateTime<Local>) -> Result<ParsedTask, ParseError> {
    let pairs = TaskParser::parse(Rule::input, raw).map_err(Box::new)?;
    let mut out = ParsedTask::default();
    let mut title = String::new();
    let (mut date, mut clock) = (None, None);

    for p in pairs.flatten() {
        let text = p.as_str();
        match p.as_rule() {
            Rule::priority_tag => out.priority = Some(match &text[1..] {
                "1" => core::Priority::P1, "2" => core::Priority::P2,
                "3" => core::Priority::P3, _ => core::Priority::P4,
            }),
            Rule::priority_word => out.priority = Some(match text.to_lowercase().as_str() {
                "срочно" | "критично" => core::Priority::P1,
                "высокий приоритет" => core::Priority::P2,
                "средний приоритет" => core::Priority::P3,
                _ => core::Priority::P4,
            }),
            Rule::tag => out.tags.push(text.trim_start_matches('#').to_lowercase()),
            Rule::project => out.project = Some(extract_project_name(text)),
            Rule::repeat_daily => out.recurrence = Some(core::Recurrence::Daily),
            Rule::repeat_wkdays => out.recurrence = Some(core::Recurrence::Weekdays),
            Rule::repeat_weekly => out.recurrence = Some(core::Recurrence::Weekly {
                days: weekdays_plural(text),
            }),
            Rule::repeat_custom => out.recurrence = Some(core::Recurrence::Custom {
                every_days: digits(text).unwrap_or(2).max(2) as u16,
            }),
            Rule::estimate => out.estimate_min = estimate_minutes(text),
            Rule::rel_days => date = Some(match text.to_lowercase().as_str() {
                "завтра" => now.date_naive() + Duration::days(1),
                "послезавтра" => now.date_naive() + Duration::days(2),
                _ => now.date_naive(),
            }),
            Rule::in_n => { let (d, exact) = shift_now(now, text); date = Some(d.date_naive()); if exact { clock = Some((d.hour(), d.minute())); } }
            Rule::weekday_at => date = Some(next_weekday(now, weekday_single(text))),
            Rule::clock => clock = parse_clock(text),
            Rule::date_dm => date = parse_dm(now, text),
            Rule::word => title.push_str(text),
            _ => {}
        }
    }
    out.title = title.split_whitespace().collect::<Vec<_>>().join(" ");
    if let Some(d) = date {
        let (h, m) = clock.unwrap_or((9, 0));
        out.due_at = d.and_hms_opt(h, m, 0)
            .and_then(|na| now.timezone().from_local_datetime(&na).single())
            .map(|dt| dt.with_timezone(&Utc));
    }
    Ok(out)
}
// extract_project_name / weekdays_plural / shift_now / next_weekday /
// parse_clock / parse_dm / estimate_minutes / digits — чистые функции,
// покрыты табличными тестами ниже.`,
      },
      {
        title: "crates/parser/tests/cases.rs — 30 кейсов + proptest + insta",
        lang: "rust",
        code: String.raw`use parser::{parse_task_at, parse_command, Command};
use chrono::{Duration, Local, TimeZone, Timelike};
use proptest::prelude::*;

fn now() -> chrono::DateTime<Local> {
    Local.with_ymd_and_hms(2025, 3, 10, 8, 0, 0).single().unwrap() // тестовый путь: unwrap допустим
}

#[test]
fn thirty_table_cases() {
    let n = now();
    let cases: Vec<(&str, &str)> = vec![
        // (вход, ожидаемое название) — сущности проверяются отдельно ниже
        ("Купить молоко завтра", "Купить молоко"),                       // 1
        ("Позвонить маме сегодня в 18:00", "Позвонить маме"),            // 2
        ("Отчёт послезавтра p1", "Отчёт"),                               // 3
        ("Встреча в пятницу в 15:00", "Встреча"),                        // 4
        ("Задача через 2 часа срочно", "Задача"),                        // 5
        ("Бэкап через 30 минут", "Бэкап"),                               // 6
        ("Релиз через 3 дня p2 #работа", "Релиз"),                       // 7
        ("Спринт через 2 недели", "Спринт"),                             // 8
        ("Йога каждый день в 08:00", "Йога"),                            // 9
        ("Стендап по будням в 09:30", "Стендап"),                        // 10
        ("Ретро каждую неделю", "Ретро"),                                // 11
        ("Йога по понедельникам и средам", "Йога"),                      // 12
        ("Полив каждые 3 дня", "Полив"),                                 // 13
        ("Гитара на 45 минут #хобби", "Гитара"),                         // 14
        ("Диплом на 2 часа высокий приоритет", "Диплом"),                // 15
        ("Код в проект Работа p3", "Код"),                               // 16
        ("Налоги в проект «Финансы» 25 марта", "Налоги"),                // 17
        ("Обед в 12:30 #еда #дом", "Обед"),                              // 18
        ("Сон не срочно p4", "Сон"),                                     // 19
        ("Фикс срочно", "Фикс"),                                         // 20
        ("Ревью средний приоритет", "Ревью"),                            // 21
        ("Пылесос по субботам", "Пылесос"),                              // 22
        ("Почта ежедневно на 15 минут", "Почта"),                        // 23
        ("Звонок через полтора часа", "Звонок"),                         // 24
        ("Тест p1 завтра в 9:00 на 1 час #qa", "Тест"),                  // 25
        ("Пробежка по вторникам и четвергам в 7:00", "Пробежка"),        // 26
        ("Счёт 1 апреля", "Счёт"),                                       // 27
        ("Черновик низкий приоритет", "Черновик"),                       // 28
        ("Дедлайн послезавтра в 23:59 p1", "Дедлайн"),                   // 29
        ("Просто задача без всего", "Просто задача без всего"),          // 30
    ];
    for (input, expected_title) in cases {
        let p = parse_task_at(input, n).expect("grammar");
        assert_eq!(p.title, expected_title, "input: {input}");
        insta::assert_yaml_snapshot!(input, p);
    }
}

#[test]
fn entities_resolution() {
    let n = now();
    let p = parse_task_at("Релиз завтра в 15:00 p1 в проект Работа #деплой на 2 часа", n).unwrap();
    assert_eq!(p.due_at.unwrap().with_timezone(&Local).hour(), 15);
    assert_eq!(p.priority, Some(core::Priority::P1));
    assert_eq!(p.project.as_deref(), Some("Работа"));
    assert_eq!(p.tags, vec!["деплой"]);
    assert_eq!(p.estimate_min, Some(120));

    let p = parse_task_at("Йога по понедельникам и средам", n).unwrap();
    assert_eq!(p.recurrence, Some(core::Recurrence::Weekly { days: vec![0, 2] }));
}

#[test]
fn commands() {
    for (s, c) in [
        ("показать на сегодня", Command::ShowToday),
        ("покажи все", Command::ShowAll),
        ("удалить выполненные", Command::DeleteDone),
        ("включить фокус", Command::FocusOn),
        ("старт помодоро", Command::PomodoroStart),
        ("следующая задача", Command::NextTask),
        ("стоп", Command::Stop),
        ("повтори", Command::Repeat),
    ] {
        assert_eq!(parse_command(s).unwrap(), c, "{s}");
    }
    assert!(parse_command("абракадабра").is_err());
}

proptest! {
    /// «через N дней» всегда даёт дату ровно на N дней вперёд.
    #[test]
    fn through_n_days(days in 1u16..365) {
        let n = now();
        let input = format!("Задача через {days} дней");
        let p = parse_task_at(&input, n).unwrap();
        let due = p.due_at.unwrap().with_timezone(&Local).date_naive();
        prop_assert_eq!(due, n.date_naive() + Duration::days(i64::from(days)));
    }

    /// Название никогда не содержит служебных маркеров.
    #[test]
    fn title_is_clean(word in "[а-яА-Яa-zA-Z ]{1,40}") {
        let input = format!("{word} завтра p2 #тест");
        let p = parse_task_at(&input, now()).unwrap();
        prop_assert!(!p.title.contains('#'));
        prop_assert!(!p.title.contains("p2"));
    }
}`,
      },
    ],
  },
  {
    id: "voice",
    label: "voice · cpal + whisper",
    intro:
      "cpal::Stream не Send, поэтому запись живёт в выделенном потоке-акторе с mpsc-командами. WAV собирается hound в память, whisper-rs крутится в spawn_blocking. Если модель не загрузилась — фронтенд получает событие и включает TS-остров Web Speech.",
    blocks: [
      {
        title: "crates/voice/src/lib.rs",
        lang: "rust",
        code: String.raw`use std::path::PathBuf;
use std::sync::{Arc, Mutex};
use std::thread;
use thiserror::Error;
use tokio::sync::{mpsc, oneshot};

#[derive(Debug, Error)]
pub enum VoiceError {
    #[error("аудиоустройство недоступно: {0}")]
    Device(String),
    #[error("модель whisper не загружена: {0}")]
    Model(String),
    #[error("пустая запись")]
    EmptyRecording,
    #[error("io: {0}")]
    Io(#[from] std::io::Error),
}

pub enum RecorderCmd {
    Start,
    Stop(oneshot::Sender<Result<Vec<i16>, VoiceError>>),
    Shutdown,
}

/// Актор записи: владеет !Send cpal::Stream в своём потоке.
pub fn spawn_recorder() -> Result<mpsc::Sender<RecorderCmd>, VoiceError> {
    let (tx, mut rx) = mpsc::channel::<RecorderCmd>(8);
    thread::Builder::new().name("voice-recorder".into()).spawn(move || {
        let buffer: Arc<Mutex<Vec<i16>>> = Arc::new(Mutex::new(Vec::new()));
        let mut stream: Option<cpal::Stream> = None;
        while let Some(cmd) = rx.blocking_recv() {
            match cmd {
                RecorderCmd::Start => match build_stream(buffer.clone()) {
                    Ok(s) => {
                        if let Ok(mut b) = buffer.lock() { b.clear(); }
                        stream = Some(s);
                    }
                    Err(e) => tracing::warn!(error = %e, "cpal недоступен"),
                },
                RecorderCmd::Stop(reply) => {
                    stream = None; // drop останавливает запись
                    let samples = buffer.lock().map(|b| b.clone()).unwrap_or_default();
                    let _ = reply.send(if samples.is_empty() {
                        Err(VoiceError::EmptyRecording)
                    } else { Ok(samples) });
                }
                RecorderCmd::Shutdown => break,
            }
        }
    }).map_err(|e| VoiceError::Device(e.to_string()))?;
    Ok(tx)
}

fn build_stream(buf: Arc<Mutex<Vec<i16>>>) -> Result<cpal::Stream, VoiceError> {
    use cpal::traits::{DeviceTrait, HostTrait, StreamTrait};
    let host = cpal::default_host();
    let device = host.default_input_device()
        .ok_or_else(|| VoiceError::Device("нет устройства ввода".into()))?;
    let config = cpal::StreamConfig { channels: 1, sample_rate: cpal::SampleRate(16_000),
                                      buffer_size: cpal::BufferSize::Default };
    let err_fn = |e| tracing::warn!(error = %e, "cpal stream");
    let stream = device.build_input_stream(&config, move |data: &[i16], _| {
        if let Ok(mut b) = buf.lock() { b.extend_from_slice(data); }
    }, err_fn, None).map_err(|e| VoiceError::Device(e.to_string()))?;
    stream.play().map_err(|e| VoiceError::Device(e.to_string()))?;
    Ok(stream)
}

/// PCM → WAV в памяти (hound), без временных файлов.
pub fn wav_in_memory(samples: &[i16]) -> Result<Vec<u8>, VoiceError> {
    let spec = hound::WavSpec { channels: 1, sample_rate: 16_000,
                                bits_per_sample: 16, sample_format: hound::SampleFormat::Int };
    let mut cursor = std::io::Cursor::new(Vec::new());
    {
        let mut w = hound::WavWriter::new(&mut cursor, spec)
            .map_err(|e| VoiceError::Device(e.to_string()))?;
        for &s in samples {
            w.write_sample(s).map_err(|e| VoiceError::Device(e.to_string()))?;
        }
        w.finalize().map_err(|e| VoiceError::Device(e.to_string()))?;
    }
    Ok(cursor.into_inner())
}

pub struct Whisper { model_path: PathBuf, lang: String }

impl Whisper {
    /// model_path = app_data_dir/models/ggml-{tiny|base|small}-{ru|en}.bin
    pub fn load(model_path: PathBuf, lang: &str) -> Result<Self, VoiceError> {
        if !model_path.exists() {
            return Err(VoiceError::Model(format!("нет файла {}", model_path.display())));
        }
        Ok(Self { model_path, lang: lang.to_string() })
    }

    /// Тяжёлый синхронный инференс — только в spawn_blocking.
    pub async fn transcribe(&self, samples: Vec<i16>) -> Result<String, VoiceError> {
        let path = self.model_path.clone();
        let lang = self.lang.clone();
        tokio::task::spawn_blocking(move || -> Result<String, VoiceError> {
            let ctx = whisper_rs::WhisperContext::new_with_params(
                path.to_str().ok_or_else(|| VoiceError::Model("путь не UTF-8".into()))?,
                whisper_rs::WhisperContextParameters::default(),
            ).map_err(|e| VoiceError::Model(e.to_string()))?;
            let mut state = ctx.create_state().map_err(|e| VoiceError::Model(e.to_string()))?;
            let mut params = whisper_rs::FullParams::new(whisper_rs::SamplingStrategy::Greedy { best_of: 1 });
            params.set_language(Some(&lang));
            params.set_print_progress(false);
            params.set_print_realtime(false);
            let floats: Vec<f32> = samples.iter().map(|&s| f32::from(s) / 32768.0).collect();
            state.full(params, &floats).map_err(|e| VoiceError::Model(e.to_string()))?;
            let mut text = String::new();
            let n = state.full_n_segments().map_err(|e| VoiceError::Model(e.to_string()))?;
            for i in 0..n {
                if let Ok(seg) = state.full_get_segment_text(i) { text.push_str(&seg); }
            }
            Ok(text.trim().to_string())
        }).await.map_err(|e| VoiceError::Device(e.to_string()))?
    }
}

/// Пайплайн целиком: запись → WAV → whisper → pest.
pub async fn listen_and_parse(
    rec: &mpsc::Sender<RecorderCmd>,
    whisper: Option<&Whisper>,
) -> Result<Result<parser::ParsedTask, parser::Command>, VoiceError> {
    let Some(w) = whisper else { return Err(VoiceError::Model("fallback: Web Speech".into())); };
    let (tx, rx) = oneshot::channel();
    rec.send(RecorderCmd::Stop(tx)).await.map_err(|e| VoiceError::Device(e.to_string()))?;
    let samples = rx.await.map_err(|e| VoiceError::Device(e.to_string()))??;
    let _wav = wav_in_memory(&samples)?; // для отладки/логов; whisper ест f32 напрямую
    let text = w.transcribe(samples).await?;
    if let Ok(cmd) = parser::parse_command(&text) { return Ok(Right(cmd)); }
    Ok(Left(parser::parse_task(&text).map_err(|e| VoiceError::Device(e.to_string()))?))
}
use either::Either::{Left, Right};`,
      },
    ],
  },
  {
    id: "productivity",
    label: "productivity",
    intro:
      "Pomodoro — актор на tokio: interval тикает раз в секунду, команды приходят по mpsc, события уходят в broadcast (Tauri emit → UI). Time tracking пишет интервалы в time_entries; сумма — SQL.",
    blocks: [
      {
        title: "crates/productivity/src/pomodoro.rs",
        lang: "rust",
        code: String.raw`use std::time::Duration as StdDuration;
use tokio::sync::{broadcast, mpsc};
use tokio::time::{self, Interval};
use uuid::Uuid;

#[derive(Debug, Clone, Copy, PartialEq)]
pub enum Phase { Focus, ShortBreak, LongBreak }

#[derive(Debug, Clone)]
pub enum PomoCmd { Start(Option<Uuid>), Pause, Resume, Skip, Reset, Configure(Config) }

#[derive(Debug, Clone)]
pub enum PomoEvent {
    Tick { phase: Phase, remaining_secs: u32 },
    PhaseDone { phase: Phase, task_id: Option<Uuid>, minutes: u32 },
    Paused { remaining_secs: u32 },
}

#[derive(Debug, Clone, Copy)]
pub struct Config { pub focus_min: u32, pub short_min: u32, pub long_min: u32, pub cycles: u32 }

impl Default for Config {
    fn default() -> Self { Self { focus_min: 25, short_min: 5, long_min: 15, cycles: 4 } }
}

pub struct Pomodoro {
    cfg: Config,
    phase: Phase,
    cycle: u32,
    task: Option<Uuid>,
    remaining: u32,
    running: bool,
}

impl Pomodoro {
    fn phase_secs(&self) -> u32 {
        match self.phase {
            Phase::Focus => self.cfg.focus_min * 60,
            Phase::ShortBreak => self.cfg.short_min * 60,
            Phase::LongBreak => self.cfg.long_min * 60,
        }
    }

    fn advance(&mut self) -> PomoEvent {
        let done = PomoEvent::PhaseDone { phase: self.phase, task_id: self.task,
                                           minutes: self.phase_secs() / 60 };
        self.phase = match self.phase {
            Phase::Focus => {
                self.cycle += 1;
                if self.cycle % self.cfg.cycles == 0 { Phase::LongBreak } else { Phase::ShortBreak }
            }
            _ => Phase::Focus,
        };
        self.remaining = self.phase_secs();
        done
    }
}

/// Один цикл актора: select! между тиком и командами. Никаких busy-loop.
pub async fn run(mut cmds: mpsc::Receiver<PomoCmd>, events: broadcast::Sender<PomoEvent>) {
    let mut p = Pomodoro { cfg: Config::default(), phase: Phase::Focus, cycle: 0,
                           task: None, remaining: Config::default().focus_min * 60, running: false };
    let mut tick: Interval = time::interval(StdDuration::from_secs(1));
    tick.set_missed_tick_behavior(time::MissedTickBehavior::Skip);

    loop {
        tokio::select! {
            _ = tick.tick(), if p.running => {
                p.remaining = p.remaining.saturating_sub(1);
                if p.remaining == 0 {
                    let ev = p.advance();
                    let _ = events.send(ev);          // подписчик пишет focus_sessions
                }
                let _ = events.send(PomoEvent::Tick { phase: p.phase, remaining_secs: p.remaining });
            }
            cmd = cmds.recv() => match cmd {
                Some(PomoCmd::Start(task)) => { p.task = task; p.running = true; }
                Some(PomoCmd::Pause) => { p.running = false; let _ = events.send(PomoEvent::Paused { remaining_secs: p.remaining }); }
                Some(PomoCmd::Resume) => p.running = true,
                Some(PomoCmd::Skip) => { let ev = p.advance(); let _ = events.send(ev); }
                Some(PomoCmd::Reset) => { p.phase = Phase::Focus; p.remaining = p.phase_secs(); p.running = false; }
                Some(PomoCmd::Configure(c)) => { p.cfg = c; if !p.running { p.remaining = p.phase_secs(); } }
                None => break,                        // все отправители ушли — завершаемся
            },
        }
    }
}`,
      },
      {
        title: "crates/storage/src/sessions.rs — сессии и time tracking",
        lang: "rust",
        code: String.raw`use crate::StorageError;
use sqlx::SqlitePool;
use uuid::Uuid;

pub struct SessionRepo { pool: SqlitePool }

impl SessionRepo {
    pub fn new(pool: SqlitePool) -> Self { Self { pool } }

    pub async fn record_focus(&self, task: Option<Uuid>, minutes: u32) -> Result<(), StorageError> {
        let id = Uuid::new_v4().to_string();
        let task_id = task.map(|t| t.to_string());
        sqlx::query!(
            "INSERT INTO focus_sessions (id, task_id, started_at, minutes, kind)
             VALUES (?1, ?2, strftime('%Y-%m-%dT%H:%M:%fZ','now'), ?3, 'focus')",
            id, task_id, minutes)
            .execute(&self.pool).await?;
        Ok(())
    }

    pub async fn start_entry(&self, task: Uuid) -> Result<Uuid, StorageError> {
        let id = Uuid::new_v4();
        let (id_s, task_s) = (id.to_string(), task.to_string());
        sqlx::query!(
            "INSERT INTO time_entries (id, task_id, started_at)
             VALUES (?1, ?2, strftime('%Y-%m-%dT%H:%M:%fZ','now'))", id_s, task_s)
            .execute(&self.pool).await?;
        Ok(id)
    }

    pub async fn stop_entry(&self, id: Uuid) -> Result<i64, StorageError> {
        let id_s = id.to_string();
        let row = sqlx::query!(
            "UPDATE time_entries
             SET ended_at = strftime('%Y-%m-%dT%H:%M:%fZ','now')
             WHERE id = ?1 AND ended_at IS NULL
             RETURNING CAST((julianday(ended_at) - julianday(started_at)) * 86400 AS INTEGER) AS secs",
            id_s)
            .fetch_optional(&self.pool).await?;
        Ok(row.map(|r| r.secs.unwrap_or(0)).unwrap_or(0))
    }

    /// Суммарное время по проекту — для доната в аналитике.
    pub async fn seconds_by_project(&self) -> Result<Vec<(Option<String>, i64)>, StorageError> {
        let rows = sqlx::query!(
            "SELECT t.project_id,
                    CAST(SUM((julianday(COALESCE(e.ended_at, 'now')) - julianday(e.started_at)) * 86400) AS INTEGER) AS secs
             FROM time_entries e JOIN tasks t ON t.id = e.task_id
             WHERE t.deleted_at IS NULL
             GROUP BY t.project_id ORDER BY secs DESC")
            .fetch_all(&self.pool).await?;
        Ok(rows.into_iter().map(|r| (r.project_id, r.secs.unwrap_or(0))).collect())
    }
}`,
      },
    ],
  },
  {
    id: "analytics",
    label: "analytics",
    intro:
      "Streak и heatmap — агрегаты SQL, достижения — движок правил: трейт Rule + реестр, состояние в таблице achievements. Пересчёт запускается событием «задача завершена», а не таймером.",
    blocks: [
      {
        title: "crates/analytics/src/lib.rs",
        lang: "rust",
        code: String.raw`use chrono::{DateTime, Duration, NaiveDate, Utc};
use sqlx::SqlitePool;
use thiserror::Error;

#[derive(Debug, Error)]
pub enum AnalyticsError {
    #[error("sqlite: {0}")]
    Db(#[from] sqlx::Error),
}

/// Streak: сколько дней подряд (включая сегодня или начиная со вчера)
/// есть хотя бы одно завершение. Один проход по убывающим датам.
pub async fn streak(pool: &SqlitePool) -> Result<u32, AnalyticsError> {
    let rows = sqlx::query!(
        "SELECT DISTINCT date(completed_at) AS day FROM tasks
         WHERE status = 'done' AND deleted_at IS NULL AND completed_at IS NOT NULL
         ORDER BY day DESC LIMIT 400")
        .fetch_all(pool).await?;
    let days: Vec<NaiveDate> = rows.iter()
        .filter_map(|r| r.day.as_deref())
        .filter_map(|d| NaiveDate::parse_from_str(d, "%Y-%m-%d").ok())
        .collect();
    let today = Utc::now().date_naive();
    let mut cursor = match days.first() {
        Some(d) if *d == today => today,
        Some(d) if *d == today - Duration::days(1) => today - Duration::days(1),
        _ => return Ok(0),
    };
    let mut streak = 0;
    for d in days {
        if d == cursor { streak += 1; cursor -= Duration::days(1); }
        else if d < cursor { break; }
    }
    Ok(streak)
}

#[derive(Debug, serde::Serialize)]
pub struct DayStat { pub day: NaiveDate, pub done: i64, pub focus_min: i64 }

pub async fn heatmap(pool: &SqlitePool, days: i64) -> Result<Vec<DayStat>, AnalyticsError> {
    let rows = sqlx::query!(
        "SELECT date(t.completed_at) AS day, COUNT(*) AS done,
                COALESCE((SELECT SUM(minutes) FROM focus_sessions s
                          WHERE date(s.started_at) = date(t.completed_at)
                            AND s.kind = 'focus'), 0) AS focus_min
         FROM tasks t
         WHERE t.status = 'done' AND t.deleted_at IS NULL
           AND t.completed_at >= date('now', ?1)
         GROUP BY day ORDER BY day", format!("-{days} days"))
        .fetch_all(pool).await?;
    Ok(rows.iter().filter_map(|r| Some(DayStat {
        day: NaiveDate::parse_from_str(r.day.as_deref()?, "%Y-%m-%d").ok()?,
        done: r.done, focus_min: r.focus_min,
    })).collect())
}

/// Движок достижений: правила — данные, не if-ы в коде UI.
pub struct Stats {
    pub done_total: i64, pub streak: u32, pub focus_sessions: i64,
    pub early_bird: i64, pub max_day: i64,
}

pub struct Rule { pub id: &'static str, pub title: &'static str,
                  pub goal: i64, pub value: fn(&Stats) -> i64 }

pub const RULES: &[Rule] = &[
    Rule { id: "first",    title: "Первый шаг",       goal: 1,   value: |s| s.done_total },
    Rule { id: "ten",      title: "Разгон",           goal: 10,  value: |s| s.done_total },
    Rule { id: "fifty",    title: "Полсотни",         goal: 50,  value: |s| s.done_total },
    Rule { id: "streak3",  title: "Три дня подряд",   goal: 3,   value: |s| s.streak as i64 },
    Rule { id: "streak7",  title: "Неделя огня",      goal: 7,   value: |s| s.streak as i64 },
    Rule { id: "streak30", title: "Месяц дисциплины", goal: 30,  value: |s| s.streak as i64 },
    Rule { id: "focus10",  title: "Глубокая работа",  goal: 10,  value: |s| s.focus_sessions },
    Rule { id: "early",    title: "Жаворонок",        goal: 5,   value: |s| s.early_bird },
    Rule { id: "marathon", title: "Марафонский день", goal: 8,   value: |s| s.max_day },
];

/// Возвращает только что открытые достижения (идемпотентно).
pub async fn evaluate(pool: &SqlitePool, stats: &Stats) -> Result<Vec<&'static str>, AnalyticsError> {
    let mut unlocked = Vec::new();
    for rule in RULES {
        if (rule.value)(stats) >= rule.goal {
            let n = sqlx::query!(
                "INSERT INTO achievements (id, unlocked_at)
                 VALUES (?1, strftime('%Y-%m-%dT%H:%M:%fZ','now'))
                 ON CONFLICT(id) DO NOTHING", rule.id)
                .execute(pool).await?.rows_affected();
            if n > 0 { unlocked.push(rule.title); }
        }
    }
    Ok(unlocked)
}`,
      },
    ],
  },
  {
    id: "tauri",
    label: "Tauri 2 · конфиг",
    intro:
      "Capabilities минимальны: уведомления и fs строго в app_data_dir. Whisper-модели кладутся в bundle.resources и копируются в app_data_dir/models при первом запуске. Логи — tracing-appender в файл, бэкапы — VACUUM INTO по расписанию.",
    blocks: [
      {
        title: "src-tauri/tauri.conf.json",
        lang: "json",
        code: String.raw`{
  "$schema": "https://schema.tauri.app/config/2",
  "productName": "Фокус",
  "version": "0.9.2",
  "identifier": "dev.fokus.todo",
  "build": {
    "beforeDevCommand": "dx serve --platform desktop",
    "beforeBuildCommand": "dx build --release",
    "frontendDist": "../crates/app/dist"
  },
  "app": {
    "windows": [{
      "title": "Фокус — локальный Todo",
      "width": 1280, "height": 820, "minWidth": 900, "minHeight": 600,
      "decorations": true, "resizable": true
    }],
    "security": { "csp": "default-src 'self'; style-src 'self' 'unsafe-inline'" }
  },
  "bundle": {
    "active": true,
    "targets": ["deb", "rpm", "msi", "dmg", "app"],
    "resources": [
      "resources/models/ggml-tiny-ru.bin",
      "resources/models/ggml-base-ru.bin",
      "resources/models/ggml-small-ru.bin",
      "resources/models/ggml-base-en.bin",
      "resources/islands.js"
    ],
    "icon": ["icons/icon.png", "icons/icon.ico", "icons/icon.icns"]
  },
  "plugins": {}
}`,
      },
      {
        title: "src-tauri/capabilities/default.json",
        lang: "json",
        code: String.raw`{
  "$schema": "../gen/schemas/desktop-schema.json",
  "identifier": "default",
  "description": "Минимальные права: уведомления + fs только в app_data_dir",
  "windows": ["main"],
  "permissions": [
    "core:default",
    "notification:default",
    "notification:allow-notify",
    "notification:allow-show",
    {
      "identifier": "fs:scope",
      "allow": [
        { "path": "$APPDATA" },
        { "path": "$APPDATA/**" }
      ]
    },
    "fs:allow-read-file",
    "fs:allow-write-file"
  ]
}`,
      },
      {
        title: "src-tauri/src/main.rs — сборка адаптеров",
        lang: "rust",
        code: String.raw`#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

use anyhow::Context;
use tauri::Manager;
use tracing_subscriber::{fmt, layer::SubscriberExt, util::SubscriberInitExt, EnvFilter};

#[tokio::main]
async fn main() -> anyhow::Result<()> {
    tauri::Builder::default()
        .plugin(tauri_plugin_notification::init())
        .plugin(tauri_plugin_fs::init())
        .setup(|app| {
            let data_dir = app.path().app_data_dir().context("app_data_dir")?;
            std::fs::create_dir_all(&data_dir)?;

            // Логи: неблокирующий файл в app_data_dir/logs
            let file_appender = tracing_appender::rolling::daily(data_dir.join("logs"), "fokus.log");
            let (writer, guard) = tracing_appender::non_blocking(file_appender);
            app.manage(guard);
            tracing_subscriber::registry()
                .with(EnvFilter::try_from_default_env().unwrap_or_else(|_| EnvFilter::new("info")))
                .with(fmt::layer().with_writer(writer).with_ansi(false))
                .init();

            // Модели: resources read-only → копия в app_data_dir/models
            let models_dst = data_dir.join("models");
            std::fs::create_dir_all(&models_dst)?;
            let res_dir = app.path().resource_dir().context("resource_dir")?;
            for entry in std::fs::read_dir(res_dir.join("resources/models"))? {
                let src = entry?.path();
                if let Some(name) = src.file_name() {
                    let dst = models_dst.join(name);
                    if !dst.exists() { std::fs::copy(&src, &dst)?; }
                }
            }

            // Хранилище + акторы
            let handle = app.handle().clone();
            tauri::async_runtime::spawn(async move {
                if let Err(e) = bootstrap(handle, data_dir).await {
                    tracing::error!(error = %e, "bootstrap");
                }
            });
            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            commands::create_task, commands::update_task, commands::toggle_task,
            commands::delete_tasks, commands::search, commands::parse_input,
            commands::voice_start, commands::voice_stop,
            commands::pomo_cmd, commands::track_toggle,
            commands::stats, commands::export_data, commands::import_file,
        ])
        .run(tauri::generate_context!())
        .context("tauri run")?;
    Ok(())
}

async fn bootstrap(app: tauri::AppHandle, dir: std::path::PathBuf) -> anyhow::Result<()> {
    let pool = storage::connect(&dir.join("todo.db")).await?;
    let repo = std::sync::Arc::new(storage::tasks::TaskRepo::new(pool.clone()));
    app.manage(repo.clone());

    // Напоминания: tokio::time + нативные уведомления
    reminders::spawn(pool.clone(), app.clone());

    // Автобэкап: VACUUM INTO каждые N часов, ротация последних 7
    backups::spawn(repo, dir.join("backups"), app);
    Ok(())
}`,
      },
    ],
  },
  {
    id: "ui",
    label: "UI · Dioxus + острова",
    intro:
      "UI целиком на Dioxus (Rust → WASM). Ровно два TS-острова: Kanban Drag&Drop на dnd-kit и Web Speech fallback. Острова общаются с ядром только через invoke — никаких прямых мутаций состояния.",
    blocks: [
      {
        title: "crates/app/src — структура компонентов",
        lang: "text",
        code: String.raw`app/src/
├── main.rs                 # dioxus::launch(App)
├── app.rs                  # роутер разделов, глобальные хоткеи
├── state.rs                # Signal<AppState>, эффекты-подписки на события Tauri
├── bridge.rs               # типизированные обёртки invoke() -> Result<T, String>
└── components/
    ├── sidebar.rs          # навигация, проекты (прогресс из SQL), streak
    ├── quick_add.rs        # ввод → parse_input → чипы сущностей → create_task
    ├── task_list.rs        # группы дат, drag через ondragstart/web-sys
    ├── kanban_host.rs      # <div id="kanban-island"> + eval islands.js
    ├── calendar.rs         # месячная сетка, drop = update_task(due)
    ├── timeline.rs         # 14-дневный гант
    ├── task_drawer.rs      # редактор: рекурсивные подзадачи, теги, повтор
    ├── command_palette.rs  # fuzzy-matcher (SkimMatcherV2) в WASM
    ├── voice_modal.rs      # пайплайн-статусы; fallback → speech-остров
    ├── pomodoro.rs         # подписка на PomoEvent через listen()
    ├── analytics.rs        # heatmap/бары/донат — SVG из агрегатов
    └── settings.rs         # модель whisper, акценты, бэкапы

TS-острова (собираются esbuild в один islands.js, кладётся в resources):
islands/kanban/index.tsx    # dnd-kit: DndContext, useSortable, анимации
islands/speech/index.ts     # webkitSpeechRecognition, lang ru-RU`,
      },
      {
        title: "islands/kanban/index.tsx — граница острова",
        lang: "tsx",
        code: String.raw`// Единственная ответственность острова — жест и анимация drag&drop.
// Данные и мутации — только через Tauri invoke в Rust-ядро.
import { DndContext, DragOverlay, PointerSensor, useSensor, useSensors } from "@dnd-kit/core";
import { SortableContext, useSortable, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { createRoot } from "react-dom/client";

declare global {
  interface Window {
    __TAURI__: { core: { invoke: (cmd: string, args?: unknown) => Promise<unknown> } };
    onKanbanData: (cols: KanbanData) => void;
  }
}

type Status = "todo" | "progress" | "review" | "done";
interface Card { id: string; title: string; priority: 1 | 2 | 3 | 4 }
type KanbanData = Record<Status, Card[]>;

function SortableCard({ card }: { card: Card }) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useSortable({ id: card.id });
  return (
    <div ref={setNodeRef} {...attributes} {...listeners}
         style={{ transform: transform ? "translate3d(" + transform.x + "px," + transform.y + "px,0)" : undefined,
                  opacity: isDragging ? 0.4 : 1 }}
         className="k-card">
      {card.title}
    </div>
  );
}

function Board({ data }: { data: KanbanData }) {
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }));
  return (
    <DndContext sensors={sensors}
      onDragEnd={async ({ active, over }) => {
        if (!over) return;
        // Ядро само проверит переход статуса и создаст повтор, если задача done+recurrence
        await window.__TAURI__.core.invoke("move_task", {
          taskId: String(active.id), toStatus: String(over.id),
        });
        // Rust после мутации эмитит событие kanban:data — остров лишь перерисует
      }}>
      {(Object.keys(data) as Status[]).map((s) => (
        <SortableContext key={s} id={s} items={data[s].map((c) => c.id)} strategy={verticalListSortingStrategy}>
          <div className="k-col" data-status={s}>
            {data[s].map((c) => <SortableCard key={c.id} card={c} />)}
          </div>
        </SortableContext>
      ))}
      <DragOverlay />
    </DndContext>
  );
}

const root = createRoot(document.getElementById("kanban-island") as HTMLElement);
window.onKanbanData = (data) => root.render(<Board data={data} />);`,
      },
      {
        title: "islands/speech/index.ts — Web Speech fallback",
        lang: "tsx",
        code: String.raw`// Активируется только когда Rust вернул VoiceError::Model (whisper не завёлся).
// UI при этом показывает предупреждение «fallback: Web Speech API».
declare global {
  interface Window {
    __TAURI__: { core: { invoke: (cmd: string, args?: unknown) => Promise<unknown> } };
    startWebSpeechFallback: (lang: string) => void;
  }
}

window.startWebSpeechFallback = (lang: string) => {
  const w = window as unknown as { webkitSpeechRecognition?: new () => SpeechRecognition };
  const SR = w.webkitSpeechRecognition;
  if (!SR) {
    void window.__TAURI__.core.invoke("voice_unavailable");
    return;
  }
  const rec = new SR();
  rec.lang = lang === "ru" ? "ru-RU" : "en-US";
  rec.interimResults = false;
  rec.onresult = (e: SpeechRecognitionEvent) => {
    const text = e.results[0][0].transcript;
    // Тот же pest-парсер на стороне Rust — единая семантика обоих путей
    void window.__TAURI__.core.invoke("voice_transcript", { text });
  };
  rec.onerror = () => void window.__TAURI__.core.invoke("voice_unavailable");
  rec.start();
};`,
      },
      {
        title: "crates/app/src/components/quick_add.rs — Dioxus-компонент",
        lang: "rust",
        code: String.raw`use dioxus::prelude::*;
use crate::bridge;

#[component]
pub fn QuickAdd() -> Element {
    let mut text = use_signal(String::new);
    let mut preview = use_signal(|| None::<parser::ParsedTask>);

    let on_input = move |e: Event<FormData>| {
        let value = e.value();
        // Парсер живёт в WASM вместе с UI — нулевой IPC на каждое нажатие
        preview.set(parser::parse_task(&value).ok());
        text.set(value);
    };

    let submit = move |_| async move {
        let value = text();
        if value.trim().is_empty() { return; }
        match parser::parse_command(&value) {
            Ok(cmd) => { let _ = bridge::run_command(cmd).await; }
            Err(_) => {
                if let Some(p) = preview() {
                    match bridge::create_task(p).await {
                        Ok(_) => { text.set(String::new()); preview.set(None); }
                        Err(e) => tracing::warn!(error = %e, "create_task"),
                    }
                }
            }
        }
    };

    rsx! {
        div { class: "quick-add",
            input { value: "{text}", oninput: on_input,
                    placeholder: "Позвонить в банк завтра в 15:00 p1 #дела" }
            if let Some(p) = preview() {
                div { class: "chips",
                    if let Some(d) = p.due_at { span { class: "chip date", "{d.format(\"%d.%m %H:%M\")}" } }
                    if let Some(pr) = p.priority { span { class: "chip prio", "{pr:?}" } }
                    for t in p.tags.iter() { span { class: "chip tag", "#{t}" } }
                }
            }
            button { onclick: submit, "Добавить" }
        }
    }
}`,
      },
    ],
  },
  {
    id: "build",
    label: "Сборка и запуск",
    intro:
      "Всё локально: БД, логи, бэкапы и модели — в app_data_dir. Сеть приложению не нужна ни в рантайме, ни при сборке (crates вендорятся или кешируются заранее).",
    blocks: [
      {
        title: "Первый запуск и сборка",
        lang: "bash",
        code: String.raw`# Инструменты (один раз)
rustup target add wasm32-unknown-unknown
cargo install tauri-cli --version "^2" dioxus-cli sqlx-cli

# Whisper-модели: скачать вручную и положить ДО сборки (bundle.resources)
# ggml-tiny-ru.bin  (~75 МБ)   ggml-base-ru.bin (~142 МБ)
# ggml-small-ru.bin (~466 МБ)  ggml-base-en.bin (~142 МБ)
mkdir -p src-tauri/resources/models
cp ~/Downloads/ggml-*.bin src-tauri/resources/models/

# Compile-time checked queries: офлайн-кэш схемы
cargo sqlx database create --database-url sqlite://dev.db
cargo sqlx migrate run --source migrations --database-url sqlite://dev.db
cargo sqlx prepare --workspace --database-url sqlite://dev.db

# TS-острова (dnd-kit + Web Speech) → один файл в resources
cd islands && npm ci && npm run build   # esbuild → src-tauri/resources/islands.js

# Разработка и релиз
cargo tauri dev
SQLX_OFFLINE=true cargo tauri build     # .msi / .deb / .dmg в target/release/bundle`,
      },
      {
        title: "Тесты и качество",
        lang: "bash",
        code: String.raw`cargo test --workspace                 # 30 табличных кейсов + proptest + insta
cargo insta review                     # ревью снапшотов парсера
cargo clippy --workspace --all-targets -- -D warnings
cargo fmt --check

# Полезные фильтры
cargo test -p parser through_n_days    # только proptest дат
cargo test -p storage -- --nocapture   # репозитории на временной БД`,
      },
      {
        title: "Где что лежит (app_data_dir)",
        lang: "text",
        code: String.raw`Windows   %APPDATA%\dev.fokus.todo\
Linux     ~/.local/share/dev.fokus.todo/
macOS     ~/Library/Application Support/dev.fokus.todo/

├── todo.db                  # SQLite (WAL), FTS5 внутри
├── todo.db-wal / -shm       # журналы WAL
├── logs/
│   └── fokus.log.2025-03-14 # tracing-appender, ротация по дням
├── backups/
│   └── todo-20250314-0300.db  # VACUUM INTO, каждые N часов, храним 7
└── models/
    ├── ggml-base-ru.bin     # скопированы из bundle.resources при 1-м запуске
    └── ggml-tiny-ru.bin

Что НЕ делает приложение:
✗ сеть, серверы, синхронизация, аккаунты, JWT/OAuth
✗ shared-списки, комментарии, назначения
✗ PWA, Service Worker, IndexedDB, Web Push
✗ мобильные таргеты (tauri android/ios не подключены)
✗ облачный STT — только локальный whisper-rs`,
      },
    ],
  },
];

export function architectureMarkdown(): string {
  let md = "# Фокус — архитектура локального Todo (Rust + Tauri 2 + SQLite)\n";
  for (const tab of ARCH_TABS) {
    md += "\n## " + tab.label + "\n\n" + tab.intro + "\n";
    for (const b of tab.blocks) {
      md += "\n### " + b.title + "\n\n```" + b.lang + "\n" + b.code + "\n```\n";
    }
  }
  return md;
}