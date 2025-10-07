"use client";

import { useEffect, useState } from "react";
import { supabase } from "../lib/supabaseClient";

export default function Page() {
  const [mounted, setMounted] = useState(false);
  const [todos, setTodos] = useState([]);
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => { setMounted(true); }, []);

  useEffect(() => {
    if (!mounted) return;
    (async () => {
      setLoading(true);
      const { data, error } = await supabase.from("todos").select("*").order("id", { ascending: false });
      if (error) { alert("読み込みに失敗しました: " + error.message); } else { setTodos(data ?? []); }
      setLoading(false);
    })();
  }, [mounted]);

  async function addTodo(e) {
    e.preventDefault();
    const title = text.trim();
    if (!title) return;
    const { data, error } = await supabase.from("todos").insert([{ title, is_complete: false }]).select();
    if (error) { alert("追加に失敗しました: " + error.message); return; }
    setTodos((cur) => [...(data ?? []), ...cur]);
    setText("");
  }

  async function toggleTodo(todo) {
    const { data, error } = await supabase.from("todos").update({ is_complete: !todo.is_complete }).eq("id", todo.id).select();
    if (error) { alert("更新に失敗しました: " + error.message); return; }
    const updated = data?.[0];
    if (updated) { setTodos((cur) => cur.map((t) => (t.id === updated.id ? updated : t))); }
  }

  async function deleteTodo(id) {
    const { error } = await supabase.from("todos").delete().eq("id", id);
    if (error) { alert("削除に失敗しました: " + error.message); return; }
    setTodos((cur) => cur.filter((t) => t.id !== id));
  }

  if (!mounted) return null;

  const incompleteTodos = todos.filter(t => !t.is_complete);
  const completedTodos = todos.filter(t => t.is_complete);

  return (
    <main style={{ maxWidth: 600, margin: "40px auto", padding: 24, fontFamily: "sans-serif" }}>
      <h1 style={{ fontSize: 28, marginBottom: 24, color: "#333" }}>📝 TODOリスト</h1>

      <form onSubmit={addTodo} style={{ display: "flex", gap: 12, marginBottom: 32 }}>
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="新しいタスクを入力..."
          style={{ flex: 1, padding: "12px 16px", fontSize: 16, border: "2px solid #ddd", borderRadius: 8 }}
        />
        <button
          type="submit"
          style={{ padding: "12px 24px", fontSize: 16, fontWeight: "bold", color: "#fff", backgroundColor: "#4CAF50", border: "none", borderRadius: 8, cursor: "pointer" }}
        >
          追加
        </button>
      </form>

      <div>
        <h2 style={{ fontSize: 20, marginBottom: 16, color: "#333" }}>未完了のタスク ({incompleteTodos.length})</h2>
        {loading ? (
          <p style={{ textAlign: "center", color: "#999" }}>読み込み中...</p>
        ) : incompleteTodos.length === 0 ? (
          <p style={{ textAlign: "center", color: "#999", padding: 20 }}>未完了のタスクはありません</p>
        ) : (
          <ul style={{ listStyle: "none", padding: 0, marginBottom: 40 }}>
            {incompleteTodos.map((todo) => (
              <li
                key={todo.id}
                style={{ display: "flex", alignItems: "center", gap: 12, padding: "16px", marginBottom: 8, backgroundColor: "#f9f9f9", borderRadius: 8, border: "1px solid #eee" }}
              >
                <input
                  type="checkbox"
                  checked={false}
                  onChange={() => toggleTodo(todo)}
                  style={{ width: 20, height: 20, cursor: "pointer" }}
                />
                <span style={{ flex: 1, fontSize: 16, color: "#333" }}>{todo.title}</span>
                <button
                  onClick={() => deleteTodo(todo.id)}
                  style={{ padding: "8px 16px", fontSize: 14, fontWeight: "bold", color: "#fff", backgroundColor: "#f44336", border: "none", borderRadius: 6, cursor: "pointer" }}
                >
                  削除
                </button>
              </li>
            ))}
          </ul>
        )}

        <h2 style={{ fontSize: 20, marginBottom: 16, color: "#666" }}>完了したタスク ({completedTodos.length})</h2>
        {completedTodos.length === 0 ? (
          <p style={{ textAlign: "center", color: "#999", padding: 20 }}>完了したタスクはありません</p>
        ) : (
          <ul style={{ listStyle: "none", padding: 0 }}>
            {completedTodos.map((todo) => (
              <li
                key={todo.id}
                style={{ display: "flex", alignItems: "center", gap: 12, padding: "16px", marginBottom: 8, backgroundColor: "#f0f0f0", borderRadius: 8, border: "1px solid #ddd" }}
              >
                <input
                  type="checkbox"
                  checked={true}
                  onChange={() => toggleTodo(todo)}
                  style={{ width: 20, height: 20, cursor: "pointer" }}
                />
                <span style={{ flex: 1, fontSize: 16, textDecoration: "line-through", color: "#999" }}>{todo.title}</span>
                <span style={{ padding: "4px 12px", fontSize: 12, backgroundColor: "#4CAF50", color: "#fff", borderRadius: 12, fontWeight: "bold" }}>完了</span>
                <button
                  onClick={() => deleteTodo(todo.id)}
                  style={{ padding: "8px 16px", fontSize: 14, fontWeight: "bold", color: "#fff", backgroundColor: "#f44336", border: "none", borderRadius: 6, cursor: "pointer" }}
                >
                  削除
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </main>
  );
}
