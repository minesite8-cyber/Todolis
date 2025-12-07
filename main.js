
    const LS_KEY = 'modern_todo_v1';
    const LS_THEME = 'modern_todo_theme';

    let tasks = [];
    const taskListEl = document.getElementById('taskList');
    const inputEl = document.getElementById('taskInput');
    const addBtn = document.getElementById('addBtn');
    const countEl = document.getElementById('count');
    const themeToggle = document.getElementById('themeToggle');
    const clearAllBtn = document.getElementById('clearAll');
    const appContainer = document.getElementById('app');

    // Load from localStorage
    function load(){
      try{
        const raw = localStorage.getItem(LS_KEY);
        tasks = raw ? JSON.parse(raw) : [];
      }catch(e){ tasks = [] }
      const theme = localStorage.getItem(LS_THEME) || 'light';
      setTheme(theme);
      render();
    }

    function save(){
      localStorage.setItem(LS_KEY, JSON.stringify(tasks));
    }

    function setTheme(t){
      if(t === 'dark'){
        document.documentElement.classList.add('dark');
        themeToggle.textContent = 'Light';
      }else{
        document.documentElement.classList.remove('dark');
        themeToggle.textContent = 'Dark';
      }
      localStorage.setItem(LS_THEME, t);
    }

    themeToggle.addEventListener('click', ()=>{
      const isDark = document.documentElement.classList.contains('dark');
      setTheme(isDark ? 'light' : 'dark');
    });

    // Create task object
    function createTask(text){
      return { id: Date.now()+Math.random().toString(16).slice(2), text: text, done: false };
    }

    addBtn.addEventListener('click', ()=>{
      const v = inputEl.value.trim();
      if(!v) return;
      tasks.unshift(createTask(v));
      inputEl.value = '';
      save(); render();
    });

    // Enter key adds
    inputEl.addEventListener('keydown', (e)=>{ if(e.key === 'Enter') addBtn.click(); });

    // Render list
    function render(){
      taskListEl.innerHTML = '';
      tasks.forEach(task=>{
        const el = document.createElement('div');
        el.className = 'task';
        if(task.done) el.classList.add('completed');

        // checkbox
        const check = document.createElement('div');
        check.className = 'check' + (task.done ? ' checked' : '');
        check.innerHTML = task.done ? '✓' : '';
        check.title = 'Bajarildi';
        check.addEventListener('click', ()=>{ toggleDone(task.id, check, el); });

        // label (editable)
        const labelWrapper = document.createElement('div');
        labelWrapper.style.width = '100%';
        const label = document.createElement('div');
        label.className = 'label';
        label.textContent = task.text;
        label.title = 'Double-click to edit';

        // double click to edit inline
        label.addEventListener('dblclick', ()=>{ startEdit(task.id, label); });

        labelWrapper.appendChild(label);

        // actions
        const actions = document.createElement('div'); actions.className='actions';
        const editBtn = document.createElement('button'); editBtn.className='icon-btn'; editBtn.textContent='Edit';
        editBtn.addEventListener('click', ()=> startEdit(task.id, label));

        const delBtn = document.createElement('button'); delBtn.className='icon-btn'; delBtn.textContent='Del';
        delBtn.addEventListener('click', ()=> removeTask(task.id, el));

        actions.appendChild(editBtn); actions.appendChild(delBtn);

        el.appendChild(check); el.appendChild(labelWrapper); el.appendChild(actions);
        taskListEl.appendChild(el);
      });
      countEl.textContent = `${tasks.length} vazifa`;
    }

    // Toggle done with style change
    function toggleDone(id, checkEl, taskEl){
      const t = tasks.find(x=>x.id===id); if(!t) return;
      t.done = !t.done;
      if(t.done){ checkEl.classList.add('checked'); checkEl.innerHTML='✓'; taskEl.classList.add('completed'); }
      else { checkEl.classList.remove('checked'); checkEl.innerHTML=''; taskEl.classList.remove('completed'); }
      save();
    }

    // Edit flow
    function startEdit(id, labelEl){
      const t = tasks.find(x=>x.id===id); if(!t) return;
      const input = document.createElement('input');
      input.value = t.text; input.className='edit-input';
      labelEl.replaceWith(input);
      input.focus();
      // commit on Enter or blur
      input.addEventListener('keydown', (e)=>{
        if(e.key==='Enter'){ finishEdit(id, input); }
        if(e.key==='Escape'){ cancelEdit(id, input); }
      });
      input.addEventListener('blur', ()=> finishEdit(id, input));
    }
    function finishEdit(id, inputEl){
      const val = inputEl.value.trim();
      const idx = tasks.findIndex(x=>x.id===id); if(idx===-1) return;
      if(val === ''){ // empty => delete
        removeTask(id, inputEl.closest('.task'));
        return;
      }
      tasks[idx].text = val; save(); render();
    }
    function cancelEdit(id, inputEl){ render(); }

    // Remove with animation
    function removeTask(id, el){
      const idx = tasks.findIndex(x=>x.id===id); if(idx===-1) return;
      // animate
      el.classList.add('removing');
      setTimeout(()=>{
        tasks.splice(idx,1); save(); render();
      }, 320);
    }

    clearAllBtn.addEventListener('click', ()=>{
      if(!confirm('Haqiqatan ham hammasini o\'chirmoqchimisiz?')) return;
      // animate all then clear
      const children = Array.from(taskListEl.children);
      children.forEach((c,i)=> setTimeout(()=> c.classList.add('removing'), i*40));
      setTimeout(()=>{ tasks = []; save(); render(); }, 380 + children.length*40);
    });

    // initial load
    load();

    // Expose for debugging
    window.__todo = { tasks, render, save };