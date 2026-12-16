const API_URL = "https://jsonplaceholder.typicode.com/todos"; // адрес учебного API
const STORAGE_KEY = "todo-app-data"; // имя, под которым задачи лежат в браузере

const randomBtn = document.getElementById("random-btn"); // кнопка случайной задачи
const addBtn = document.getElementById("add-btn"); // кнопка добавления
const newTodoInput = document.getElementById("new-todo-input"); // поле названия
const prioritySelect = document.getElementById("priority-select"); // список приоритетов
const deadlineInput = document.getElementById("deadline-input"); // поле даты
const todoList = document.getElementById("todo-list"); // список задач на странице
const statsEl = document.getElementById("stats"); // текст статистики
const progressEl = document.getElementById("progress"); // полоса прогресса
const statusEl = document.getElementById("status"); // строка состояния
const errorEl = document.getElementById("error"); // строка ошибки

let localTodos = []; // массив всех задач

const niceTitles = [ // понятные названия для задач из API
  "Read a book", // вариант 1
  "Do homework", // вариант 2
  "Practice English", // вариант 3
  "Write some code", // вариант 4
  "Learn JavaScript", // вариант 5
  "Plan tomorrow" // вариант 6
]; // конец списка названий

function setStatus(text) { // показывает обычное сообщение
  statusEl.textContent = text; // записываем текст на страницу
} // конец функции

function showError(text) { // показывает ошибку
  errorEl.textContent = text; // пустой текст убирает ошибку
} // конец функции

function saveToLocalStorage() { // сохраняет задачи в браузере
  try { // пробуем сохранить
    localStorage.setItem(STORAGE_KEY, JSON.stringify(localTodos)); // массив превращаем в строку и сохраняем
  } catch (e) { // если браузер запретил сохранение
    console.error("localStorage error:", e); // пишем причину в консоль
  } // конец try/catch
} // конец функции

function loadFromLocalStorage() { // загружает сохранённые задачи
  try { // пробуем прочитать
    const data = JSON.parse(localStorage.getItem(STORAGE_KEY)); // строку превращаем обратно в массив
    if (Array.isArray(data)) localTodos = data; // берём данные, только если это массив
  } catch (e) { // если данные повреждены
    console.error("localStorage parse error:", e); // пишем причину в консоль
  } // конец try/catch
  renderTodos(); // рисуем список и статистику
} // конец функции

// ФУНКЦИЯ 2: проверка дедлайна
function isOverdue(todo) { // отвечает, просрочена ли задача
  if (!todo.deadline || todo.completed) return false; // без даты или выполненная не просрочена
  const now = new Date(); // текущие дата и время
  const month = String(now.getMonth() + 1).padStart(2, "0"); // месяц из двух цифр (счёт идёт с 0)
  const day = String(now.getDate()).padStart(2, "0"); // день из двух цифр
  const today = now.getFullYear() + "-" + month + "-" + day; // сегодня в формате ГГГГ-ММ-ДД
  return todo.deadline < today; // true, если дедлайн раньше сегодняшнего дня
} // конец функции

// ФУНКЦИЯ 3: статистика
function updateDashboard() { // пересчитывает прогресс
  const total = localTodos.length; // сколько всего задач
  const done = localTodos.filter((t) => t.completed).length; // сколько выполнено
  const overdue = localTodos.filter(isOverdue).length; // сколько просрочено
  const percent = total ? Math.round((done / total) * 100) : 0; // процент (без деления на ноль)
  statsEl.textContent = done + " of " + total + " done (" + percent + "%), overdue: " + overdue; // выводим текст
  progressEl.value = percent; // заполняем полосу
} // конец функции

function renderTodos() { // рисует список задач
  todoList.innerHTML = ""; // очищаем старый список

  localTodos.forEach((todo) => { // для каждой задачи
    const li = document.createElement("li"); // создаём строку списка
    const priority = todo.priority || "medium"; // ФУНКЦИЯ 1: приоритет (по умолчанию средний)
    li.className = "todo-item " + priority; // класс задаёт цвет полоски
    if (todo.completed) li.classList.add("completed"); // отмечаем выполненную
    if (isOverdue(todo)) li.classList.add("overdue"); // выделяем просроченную

    const checkbox = document.createElement("input"); // создаём элемент ввода
    checkbox.type = "checkbox"; // делаем его галочкой
    checkbox.checked = !!todo.completed; // ставим галочку, если выполнено
    checkbox.className = "todo-checkbox"; // класс для стиля

    const info = document.createElement("div"); // блок с текстом задачи
    info.className = "todo-info"; // класс для стиля
    const title = document.createElement("span"); // название задачи
    title.className = "todo-title"; // класс для стиля
    title.textContent = todo.title; // вставляем название как обычный текст
    const details = document.createElement("small"); // мелкая подпись
    details.textContent = "Priority: " + priority + (todo.deadline ? ", deadline: " + todo.deadline : ""); // приоритет и дата
    info.append(title, details); // кладём название и подпись в блок

    const editBtn = document.createElement("button"); // кнопка редактирования
    editBtn.className = "todo-edit-btn"; // класс для стиля
    editBtn.textContent = "Edit"; // надпись на кнопке

    checkbox.addEventListener("change", () => { // при клике на галочку
      todo.completed = checkbox.checked; // запоминаем новое состояние
      saveToLocalStorage(); // сохраняем
      renderTodos(); // перерисовываем список и статистику
    }); // конец обработчика

    editBtn.addEventListener("click", () => startEditTodo(todo, info, editBtn)); // клик по Edit

    li.append(checkbox, info, editBtn); // собираем строку из трёх частей
    todoList.appendChild(li); // добавляем строку в список
  }); // конец перебора задач

  if (!localTodos.length) setStatus("No todos yet. Use buttons above."); // подсказка для пустого списка
  updateDashboard(); // обновляем статистику
} // конец функции

function startEditTodo(todo, info, editBtn) { // режим редактирования названия
  const input = document.createElement("input"); // создаём поле
  input.type = "text"; // текстовое поле
  input.value = todo.title; // подставляем старое название
  input.className = "todo-edit-input"; // класс для стиля
  info.replaceWith(input); // ставим поле вместо текста
  editBtn.style.display = "none"; // прячем кнопку Edit
  input.focus(); // ставим курсор в поле
  let finished = false; // защита от двойного завершения

  const finish = (save) => { // завершает редактирование
    if (finished) return; // если уже завершили, выходим
    finished = true; // отмечаем, что завершили
    const newTitle = input.value.trim(); // убираем лишние пробелы
    if (save && newTitle) todo.title = newTitle; // меняем название, если оно не пустое
    saveToLocalStorage(); // сохраняем
    renderTodos(); // перерисовываем
  }; // конец finish

  input.addEventListener("keydown", (e) => { // при нажатии клавиши
    if (e.key === "Enter") finish(true); // Enter сохраняет
    if (e.key === "Escape") finish(false); // Escape отменяет
  }); // конец обработчика
  input.addEventListener("blur", () => finish(true)); // клик мимо поля тоже сохраняет
} // конец функции

async function loadRandomTodo() { // получает задачу из API (GET)
  showError(""); // убираем старую ошибку
  setStatus("Loading random task..."); // сообщаем о загрузке

  try { // пробуем выполнить запрос
    const randomId = Math.floor(Math.random() * 200) + 1; // случайный номер от 1 до 200
    const res = await fetch(API_URL + "/" + randomId); // запрашиваем задачу и ждём ответ
    if (!res.ok) throw new Error("Network error: " + res.status); // ошибка сервера
    const data = await res.json(); // превращаем ответ в объект
    const title = niceTitles[Math.floor(Math.random() * niceTitles.length)]; // случайное название
    localTodos.unshift({ // добавляем задачу в начало массива
      title: title, // название из нашего списка
      completed: data.completed, // статус из API
      priority: prioritySelect.value, // выбранный приоритет
      deadline: deadlineInput.value // выбранная дата
    }); // конец объекта
    saveToLocalStorage(); // сохраняем
    renderTodos(); // показываем
    setStatus("Random task added!"); // сообщаем об успехе
  } catch (err) { // если что-то пошло не так
    console.error(err); // пишем ошибку в консоль
    showError("Failed to load random task."); // показываем пользователю
    setStatus(""); // убираем статус загрузки
  } // конец try/catch
} // конец функции

async function addTodo() { // добавляет свою задачу (POST)
  showError(""); // убираем старую ошибку
  const title = newTodoInput.value.trim(); // читаем название без лишних пробелов
  if (!title) { // если поле пустое
    showError("Please enter todo title."); // просим ввести название
    return; // дальше не идём
  } // конец проверки

  const newTodo = { // объект новой задачи
    title: title, // название
    completed: false, // пока не выполнена
    priority: prioritySelect.value, // приоритет
    deadline: deadlineInput.value // дедлайн
  }; // конец объекта
  setStatus("Sending new todo..."); // сообщаем об отправке

  try { // пробуем отправить
    const res = await fetch(API_URL, { // запрос на сервер
      method: "POST", // метод создания
      headers: { "Content-Type": "application/json" }, // говорим, что отправляем JSON
      body: JSON.stringify(newTodo) // задача в виде строки
    }); // конец запроса
    if (!res.ok) throw new Error("Network error: " + res.status); // ошибка сервера
    localTodos.unshift(newTodo); // добавляем задачу в начало списка
    saveToLocalStorage(); // сохраняем
    renderTodos(); // показываем
    newTodoInput.value = ""; // очищаем поле названия
    deadlineInput.value = ""; // очищаем дату
    setStatus("Todo added!"); // сообщаем об успехе
  } catch (err) { // если что-то пошло не так
    console.error(err); // пишем ошибку в консоль
    showError("Failed to add todo."); // показываем пользователю
    setStatus(""); // убираем статус отправки
  } // конец try/catch
} // конец функции

randomBtn.addEventListener("click", loadRandomTodo); // клик по кнопке случайной задачи
addBtn.addEventListener("click", addTodo); // клик по кнопке Add
newTodoInput.addEventListener("keydown", (e) => { // нажатие клавиши в поле
  if (e.key === "Enter") addTodo(); // Enter добавляет задачу
}); // конец обработчика

loadFromLocalStorage(); // при открытии страницы загружаем задачи