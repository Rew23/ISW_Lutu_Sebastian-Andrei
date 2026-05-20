// Element select
const notesList = document.getElementById('notesList');
const noteTitle = document.getElementById('noteTitle');
const noteContent = document.getElementById('noteContent');
const btnNewNote = document.getElementById('btnNewNote');
const btnSaveNote = document.getElementById('btnSaveNote');
const btnDeleteNote = document.getElementById('btnDeleteNote');

if (notesList && noteTitle && noteContent) {
    
    let notes = JSON.parse(localStorage.getItem('myNotesData')) || [];
    let activeNoteIndex = null;

    // Afisare notite
    function renderNotesList()  {
        notesList.innerHTML = '';

        notes.forEach((note, index) => {
            const li = document.createElement('li');
            li.textContent = note.title || 'No title';

            // Adaug clasa din CSS pt notita deschisa
            if (index == activeNoteIndex)   {
                li.classList.add('activeNote');
            }

            li.addEventListener('click', () => {
                openNote(index);
            });

            notesList.appendChild(li);
        });
    }

    function openNote(index) {
        activeNoteIndex = index;
        noteTitle.value = notes[index].title;
        noteContent.value = notes[index].content;
        renderNotesList();
    }

    renderNotesList();
    
    btnSaveNote.addEventListener('click', () => {
        const title = noteTitle.value.trim();
        const content = noteContent.value.trim();

        if (title === '' && content === '') return;

        const noteData = { title, content };

        if (activeNoteIndex !== null) {
            notes[activeNoteIndex] = noteData;
        } else {
            notes.push(noteData);
            activeNoteIndex = notes.length - 1;
        }

        localStorage.setItem('myNotesData', JSON.stringify(notes));
        renderNotesList();
    });

    btnDeleteNote.addEventListener('click', () => {
        if (activeNoteIndex !== null) {
            notes.splice(activeNoteIndex, 1);
            localStorage.setItem('myNotesData', JSON.stringify(notes));
            
            activeNoteIndex = null;
            noteTitle.value = '';
            noteContent.value = '';
            
            renderNotesList();
        } else {
            alert("Nu ai selectat nicio notiță pentru a o șterge.");
        }
    });

    btnNewNote.addEventListener('click', () => {
        activeNoteIndex = null;
        noteTitle.value = '';
        noteContent.value = '';
        renderNotesList();
    });
}