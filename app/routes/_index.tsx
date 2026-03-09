import type { MetaFunction } from "@remix-run/node";
import {
  ClientActionFunctionArgs,
  Form,
  json,
  useLoaderData,
  useSubmit,
} from "@remix-run/react";
import { useState } from "react";

export const meta: MetaFunction = () => {
  return [
    { title: "New Remix App" },
    { name: "description", content: "Welcome to Remix!" },
  ];
};

type Todo = {
  id: number;
  text: string;
  completed: boolean;
};

export function HydrateFallback() {
  return <Index />;
}

export async function loader() {
  return json({
    todos: [],
  });
}

export async function clientLoader() {
  // Try getting the todos from localStorage
  const storageTodos = localStorage.getItem("todos");

  const todos = storageTodos ? (JSON.parse(storageTodos) as Todo[]) : [];

  return json({
    todos,
  });
}
clientLoader.hydrate = true;

export async function clientAction({ request }: ClientActionFunctionArgs) {
  const formData = await request.formData();
  const intent = String(formData.get("intent")!);
  const todos = getTodos();

  console.log(intent);

  switch (intent) {
    case "create":
      createTodoAction(todos, formData);
      break;
    case "update":
      updateTodoAction(todos, formData);
      break;
    case "delete":
      deleteTodoAction(todos, formData);
      break;
    default:
      throw new Error(`Unknown intent: ${intent}`);
  }

  return null;
}

function getTodos() {
  // Try getting the todos from localStorage
  const storageTodos = localStorage.getItem("todos");

  return storageTodos ? (JSON.parse(storageTodos) as Todo[]) : [];
}

function setTodos(todos: Todo[]) {
  localStorage.setItem("todos", JSON.stringify(todos));
}

function createTodoAction(todos: Todo[], formData: FormData) {
  const text = String(formData.get("text")!);
  // Create a new todo
  const newTodo: Todo = {
    id: todos.length + 1,
    text,
    completed: false,
  };

  // Add the new todo to the todos array
  todos.push(newTodo);

  // Save the todos to localStorage
  setTodos(todos);
}

function updateTodoAction(todos: Todo[], formData: FormData) {
  const id = Number(formData.get("id")!);
  console.log(formData.get("completed")!);
  const completed = formData.get("completed")! === "true";

  const todo = todos.find((todo) => todo.id === id);
  if (!todo) {
    throw new Error(`No todo found with id: ${id}`);
  }

  todo.completed = completed;

  // Save the todos to localStorage
  setTodos(todos);
}

function deleteTodoAction(todos: Todo[], formData: FormData) {
  const id = Number(formData.get("id")!);

  const todoIndex = todos.findIndex((todo) => todo.id === id);
  if (todoIndex === -1) {
    throw new Error(`No todo found with id: ${id}`);
  }

  todos.splice(todoIndex, 1);

  // Save the todos to localStorage
  setTodos(todos);
}

export default function Index() {
  const { todos } = useLoaderData<typeof loader>();
  const [input, setInput] = useState("");
  const submit = useSubmit();

  return (
    <div style={{ fontFamily: "system-ui, sans-serif", lineHeight: "1.8" }}>
      <h1>Welcome to Remix</h1>
      <Form navigate={false} method="post" onSubmit={() => {}}>
        <input
          type="text"
          name="text"
          placeholder="New Todo"
          value={input}
          onChange={(e) => setInput(e.target.value)}
        />
        <button type="submit" name="intent" value="create">
          Add Todo
        </button>
      </Form>

      {todos.length > 0 &&
        todos.map((todo, idx) => (
          <div key={idx}>
            <button
              type="button"1
              onClick={() => {
                submit(
                  {
                    id: todo.id,
                    intent: "delete",
                  },
                  { navigate: false, method: "post" }
                );
              }}
            >
              Delete
            </button>

            <input
              type="checkbox"
              checked={todo.completed}
              onChange={(e) => {
                submit(
                  {
                    id: todo.id,
                    intent: "update",
                    completed: e.target.checked,
                  },
                  { navigate: false, method: "post" }
                );
              }}
            />
            <span>{todo.text}</span>
          </div>
        ))}
      <ul>
        <li>
          <a
            target="_blank"
            href="https://remix.run/tutorials/blog"
            rel="noreferrer"
          >
            15m Quickstart Blog Tutorial
          </a>
        </li>
        <li>
          <a
            target="_blank"
            href="https://remix.run/tutorials/jokes"
            rel="noreferrer"
          >
            Deep Dive Jokes App Tutorial
          </a>
        </li>
        <li>
          <a target="_blank" href="https://remix.run/docs" rel="noreferrer">
            Remix Docs
          </a>
        </li>
      </ul>
    </div>
  );
}
