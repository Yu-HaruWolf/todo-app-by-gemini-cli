// 必要なモジュールとCSSをインポート
import React, { useState, useEffect } from 'react';
import { TransitionGroup, CSSTransition } from 'react-transition-group';
import confetti from 'canvas-confetti';
import './App.css';

// バックエンドAPIのベースURL
const API_URL = 'http://localhost:3001/api/todos';

// Appコンポーネント本体
function App() {
  // --- ステート変数の定義 ---
  const [todos, setTodos] = useState([]);
  const [inputValue, setInputValue] = useState('');

  // --- 副作用フック ---
  useEffect(() => {
    fetch(API_URL)
      .then(res => res.json())
      .then(data => setTodos(data))
      .catch(error => console.error('Error fetching todos:', error));
  }, []);

  // --- イベントハンドラ関数 ---
  const handleInputChange = (e) => {
    setInputValue(e.target.value);
  };

  const handleAddTodo = () => {
    if (inputValue.trim()) {
      fetch(API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ text: inputValue }),
      })
        .then(res => res.json())
        .then(newTodo => {
          setTodos([...todos, newTodo]);
          setInputValue('');
        })
        .catch(error => console.error('Error adding todo:', error));
    }
  };

  const handleToggleTodo = (id, e) => {
    const todo = todos.find(t => t.id === id);
    if (todo) {
      // Celebrate only when marking as complete
      if (!todo.completed) {
        const label = e.target.closest('.checkbox-container');
        if (label) {
          const rect = label.getBoundingClientRect();
          const origin = {
            x: (rect.left + rect.right) / 2 / window.innerWidth,
            y: (rect.top + rect.bottom) / 2 / window.innerHeight
          };

          confetti({
            origin: origin,
            angle: 90,
            spread: 35,
            startVelocity: 25,
            particleCount: 30,
            gravity: 1,
            ticks: 50 // Set animation duration
          });
        }
      }

      fetch(`${API_URL}/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ completed: !todo.completed }),
      })
        .then(res => res.json())
        .then(updatedTodo => {
          setTodos(todos.map(t => t.id === id ? updatedTodo : t));
        })
        .catch(error => console.error('Error updating todo:', error));
    }
  };

  const handleDeleteTodo = (id) => {
    fetch(`${API_URL}/${id}`, {
      method: 'DELETE',
    })
      .then(() => {
        setTodos(todos.filter(t => t.id !== id));
      })
      .catch(error => console.error('Error deleting todo:', error));
  };

  // --- レンダリングされるJSX ---
  return (
    <div className="App">
      <h1>Todo App</h1>
      <div className="input-container">
        <input
          type="text"
          value={inputValue}
          onChange={handleInputChange}
          placeholder="Add a new todo"
        />
        <button onClick={handleAddTodo} aria-label="Add todo">
          <span className="material-icons">add</span>
        </button>
      </div>
      <TransitionGroup component="ul">
        {todos.map((todo) => {
          const nodeRef = React.createRef(null);
          return (
            <CSSTransition
              key={todo.id}
              nodeRef={nodeRef}
              timeout={500}
              classNames="todo-item"
            >
              <li ref={nodeRef} className={todo.completed ? 'completed' : ''}>
                <label className="checkbox-container">
                  <input 
                    type="checkbox" 
                    checked={todo.completed}
                    onChange={(e) => handleToggleTodo(todo.id, e)}
                  />
                  <span className="checkmark"></span>
                </label>
                <span className="todo-text">{todo.text}</span>
                <button onClick={() => handleDeleteTodo(todo.id)} aria-label="Delete todo">
                  <span className="material-icons">delete</span>
                </button>
              </li>
            </CSSTransition>
          );
        })}
      </TransitionGroup>
    </div>
  );
}

export default App;
