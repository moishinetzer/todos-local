export async function clientAction() {
  // Get the todos from localStorage
  const storageTodos = localStorage.getItem("todos");

  const todos = storageTodos ? JSON.parse(storageTodos) : [];

  // Create a new todo
  const newTodo = {
    id: todos.length + 1,
    text: "ok",
    completed: false,
  };

  // Add the new todo to the todos array
  todos.push(newTodo);

  // Save the todos to localStorage
  localStorage.setItem("todos", JSON.stringify(todos));

  return null;
}
