let posts = [];
let currentUser = null;

// Publicaciones de ejemplo para motivar a los usuarios
const examplePosts = [
    {
        title: "Susurros del alma",
        type: "Poema",
        tags: "amor, melancolía",
        content: "En el silencio de la noche, las palabras danzan como mariposas de luz, tejiendo historias que solo el corazón puede entender. Cada verso es un suspiro, cada línea un latido que resuena en la eternidad del sentimiento humano.",
        author: "María García",
        authorInitial: "MG",
        date: new Date(Date.now() - 2 * 60 * 60 * 1000),
        likes: 234,
        comments: 45
    },
    {
        title: "Entre sombras y luz",
        type: "Cuento",
        tags: "misterio, reflexión",
        content: "Caminando por el sendero de mis pensamientos, descubrí que la vida no es más que un lienzo en blanco esperando ser pintado con los colores de nuestras experiencias. Cada paso es una pincelada, cada decisión un matiz que define nuestra obra maestra.",
        author: "Carlos Mendoza",
        authorInitial: "CM",
        date: new Date(Date.now() - 5 * 60 * 60 * 1000),
        likes: 189,
        comments: 32
    },
    {
        title: "Versos de medianoche",
        type: "Poesía",
        tags: "noche, inspiración",
        content: "La luna me cuenta secretos que el sol desconoce. En la quietud de la madrugada, las estrellas escriben poemas en el firmamento, y yo, humilde observador, intento descifrar su mensaje ancestral de esperanza y eternidad.",
        author: "Ana Ruiz",
        authorInitial: "AR",
        date: new Date(Date.now() - 8 * 60 * 60 * 1000),
        likes: 312,
        comments: 58
    },
    {
        title: "Ecos del pasado",
        type: "Relato",
        tags: "memoria, nostalgia",
        content: "Los recuerdos son fotografías del alma que nunca se desvanecen. Cada momento vivido queda impreso en el corazón como una huella digital del tiempo, recordándonos quiénes fuimos y guiándonos hacia quiénes queremos ser.",
        author: "Jorge Santos",
        authorInitial: "JS",
        date: new Date(Date.now() - 12 * 60 * 60 * 1000),
        likes: 156,
        comments: 28
    },
    {
        title: "Despertar del horizonte",
        type: "Poema",
        tags: "esperanza, nuevo comienzo",
        content: "Con cada amanecer nace una nueva oportunidad de ser mejores. El sol sale no solo para iluminar el mundo, sino para recordarnos que después de cada noche oscura, siempre llega la luz que disipa las sombras del ayer.",
        author: "Laura Pérez",
        authorInitial: "LP",
        date: new Date(Date.now() - 24 * 60 * 60 * 1000),
        likes: 421,
        comments: 67
    },
    {
        title: "Melodía silenciosa",
        type: "Novela corta",
        tags: "música, vida",
        content: "La vida es una sinfonía compuesta de momentos fugaces. Cada experiencia es una nota musical que contribuye a la melodía de nuestra existencia. A veces desafinamos, pero eso solo hace que nuestra canción sea más auténtica y humana.",
        author: "David Torres",
        authorInitial: "DT",
        date: new Date(Date.now() - 36 * 60 * 60 * 1000),
        likes: 289,
        comments: 41
    }
];

// Función para mostrar notificaciones
function showNotification(message, type = 'success') {
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.textContent = message;
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.remove();
    }, 4000);
}

// Mostrar la pantalla de bienvenida al cargar
document.addEventListener('DOMContentLoaded', () => {
    showSection('welcome');
    // Cargar publicaciones de ejemplo
    posts = [...examplePosts];
});

function showSection(sectionId) {
    // Ocultar todas las secciones
    document.querySelectorAll('.content > section').forEach(s => {
        s.classList.remove('active');
        s.classList.add('hidden');
    });
    
    // Mostrar la sección seleccionada
    const section = document.getElementById(sectionId);
    if (section) {
        section.classList.remove('hidden');
        section.classList.add('active');
    }
    
    // Mostrar/ocultar navbar
    const navbar = document.getElementById('navbar');
    if (sectionId === 'welcome' || sectionId === 'login') {
        navbar.classList.remove('show');
    } else {
        navbar.classList.add('show');
    }
    
    // Si es la sección de explorar, cargar posts
    if (sectionId === 'explore') {
        renderPosts();
    }
    
    // Si es el perfil, actualizar información
    if (sectionId === 'profile' && currentUser) {
        updateProfileInfo();
    }
}

function showLogin() {
    document.getElementById('loginFormContainer').classList.remove('hidden');
    document.getElementById('registerFormContainer').classList.add('hidden');
    showSection('login');
}

function showRegister() {
    document.getElementById('registerFormContainer').classList.remove('hidden');
    document.getElementById('loginFormContainer').classList.add('hidden');
}

// Registro
document.getElementById('registerForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = e.target.querySelector('input[type="text"]').value;
    const email = e.target.querySelector('input[type="email"]').value;
    const password = e.target.querySelector('input[type="password"]').value;

    try {
        const response = await fetch('http://localhost:3000/register', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name, email, password })
        });

        if (response.ok) {
            showNotification('¡Registro exitoso! 🎊 Ahora puedes iniciar sesión');
            showLogin(); // Vuelve a la pantalla del login despues del registro
            e.target.reset();
        } else {
            const errorData = await response.text();
            showNotification('Error en el registro: ' + errorData, 'error');
        }
    } catch (error) {
        console.error('Error:', error);
        showNotification('Error al conectar con el servidor', 'error');
    }
});

// Crear post
document.getElementById('postForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    if (!currentUser) {
        showNotification('Debes iniciar sesión primero', 'error');
        showLogin();
        return;
    }

    const post = {
        title: e.target[0].value,
        type: e.target[1].value,
        tags: e.target[2].value,
        content: e.target[3].value,
        author: currentUser.name,
        authorInitial: currentUser.name.charAt(0).toUpperCase(),
        date: new Date(),
        likes: 0,
        comments: 0,
        userId: currentUser.userId
    };

    try {
        const response = await fetch('http://localhost:3000/posts', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(post)
        });

        if (response.ok) {
            const data = await response.json();
            post._id = data.postId; // Guardamos el ID real de la base de datos
            posts.unshift(post); // Agregar al inicio
            showNotification('¡Publicación creada exitosamente! 📝');
            e.target.reset();
            showSection('explore');
            renderPosts();
        } else {
            showNotification('Error al crear la publicación', 'error');
        }
    } catch (error) {
        console.error('Error:', error);
        showNotification('Error al conectar con el servidor', 'error');
    }
});

// Cargar posts del servidor
async function loadPosts() {
    try {
        const response = await fetch('http://localhost:3000/posts');
        if (response.ok) {
            const serverPosts = await response.json();
            // Combinar posts del servidor con los de ejemplo
            posts = [...serverPosts.map(p => ({
                ...p,
                author: 'Usuario',
                authorInitial: 'U',
                date: new Date(p.date)
            })), ...examplePosts];
            renderPosts();
        }
    } catch (error) {
        console.error('Error al cargar posts:', error);
        // Si hay error, usar solo los posts de ejemplo
        renderPosts();
    }
}

// Renderizar posts
function renderPosts() {
    const postsContainer = document.getElementById('postsContainer');
    postsContainer.innerHTML = '';
    
    if (posts.length === 0) {
        postsContainer.innerHTML = '<p class="empty-state">No hay publicaciones aún. ¡Sé el primero en crear una! ✍️</p>';
        return;
    }
    
    posts.forEach((post, index) => {
        const div = document.createElement('div');
        div.className = 'post-card';
        
        const timeAgo = getTimeAgo(post.date);
        
        div.innerHTML = `
            <div class="post-author">
                <div class="author-avatar">${post.authorInitial}</div>
                <div class="author-info">
                    <h4>${post.author}</h4>
                    <span class="post-time">${timeAgo}</span>
                </div>
            </div>
            <span class="post-type-badge">${post.type}</span>
            <h3>${post.title}</h3>
            <p>${post.content.substring(0, 150)}${post.content.length > 150 ? '...' : ''}</p>
            <div class="post-actions">
                <span class="post-action" onclick="likePost(${index})">
                    ❤️ <span id="likes-${index}">${post.likes}</span>
                </span>
                <span class="post-action">
                    💬 ${post.comments}
                </span>
                <span class="post-action">
                    🔗 Compartir
                </span>
                <span class="post-action">
                    🔖 Guardar
                </span>
            </div>
        `;
        postsContainer.appendChild(div);
    });
}

// Función para dar like
function likePost(index) {
    if (!currentUser) {
        showNotification('Debes iniciar sesión para dar like', 'error');
        return;
    }
    posts[index].likes++;
    document.getElementById(`likes-${index}`).textContent = posts[index].likes;
    showNotification('¡Te gustó esta publicación! ❤️');
}

// Calcular tiempo transcurrido
function getTimeAgo(date) {
    const seconds = Math.floor((new Date() - date) / 1000);
    
    if (seconds < 60) return 'hace unos momentos';
    if (seconds < 3600) return `hace ${Math.floor(seconds / 60)} minutos`;
    if (seconds < 86400) return `hace ${Math.floor(seconds / 3600)} horas`;
    if (seconds < 2592000) return `hace ${Math.floor(seconds / 86400)} días`;
    
    return date.toLocaleDateString();
}

// Actualizar información del perfil
function updateProfileInfo() {
    if (!currentUser) return;
    
    document.getElementById('profileName').textContent = currentUser.name;
    document.getElementById('profileInitial').textContent = currentUser.name.charAt(0).toUpperCase();
    
    // Contar posts del usuario
    const userPosts = posts.filter(p => p.userId === currentUser.userId);
    document.getElementById('userPosts').textContent = userPosts.length;
    
    // Calcular total de likes
    const totalLikes = userPosts.reduce((sum, post) => sum + post.likes, 0);
    document.getElementById('userLikes').textContent = totalLikes;
    
    // Renderizar posts del usuario
    const userPostsContainer = document.getElementById('userPostsContainer');
    if (userPosts.length === 0) {
        userPostsContainer.innerHTML = '<p class="empty-state">Aún no has publicado nada. ¡Comienza a escribir! ✍️</p>';
    } else {
        userPostsContainer.innerHTML = '';
        userPosts.forEach(post => {
            const div = document.createElement('div');
            div.className = 'post-card';
            div.innerHTML = `
                <span class="post-type-badge">${post.type}</span>
                <h3>${post.title}</h3>
                <p>${post.content.substring(0, 100)}${post.content.length > 100 ? '...' : ''}</p>
                <div class="post-actions">
                    <span class="post-action">❤️ ${post.likes}</span>
                    <span class="post-action">💬 ${post.comments}</span>
                </div>
            `;
            userPostsContainer.appendChild(div);
        });
    }
}

// Guardar borrador
function saveDraft() {
    const post = {
        title: document.querySelector('#postForm input').value,
        content: document.querySelector('#postForm textarea').value,
        draft: true
    };
    console.log('Borrador guardado:', post);
    showNotification('💾 Borrador guardado localmente');
}

// Formulario de contacto
document.getElementById('contactForm').addEventListener('submit', (e) => {
    e.preventDefault();
    showNotification('📧 Mensaje enviado exitosamente. Te contactaremos pronto.');
    e.target.reset();
});

// Event listeners para navegación
document.querySelector('.btn-start')?.addEventListener('click', showLogin);

document.querySelector('.btn-write')?.addEventListener('click', () => {
    if (!currentUser) {
        showNotification('Debes iniciar sesión primero', 'error');
        showLogin();
    } else {
        showSection('create');
    }
});

document.querySelector('.btn-explore')?.addEventListener('click', () => {
    showSection('explore');
    renderPosts();
});

// Navegación del navbar
document.querySelectorAll('.nav-links a').forEach(link => {
    link.addEventListener('click', (e) => {
        e.preventDefault();
        const section = e.target.getAttribute('data-section');
        
        if (!currentUser && section !== 'home' && section !== 'contact') {
            showNotification('Debes iniciar sesión primero', 'error');
            showLogin();
        } else {
            showSection(section);
        }
    });
});

// Tabs de explorar
document.querySelectorAll('.tab').forEach(tab => {
    tab.addEventListener('click', function() {
        document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
        this.classList.add('active');
        
        const tabType = this.getAttribute('data-tab');
        
        // Aquí puedes filtrar los posts según el tab
        if (tabType === 'popular') {
            posts.sort((a, b) => b.likes - a.likes);
        } else if (tabType === 'recent') {
            posts.sort((a, b) => b.date - a.date);
        }
        
        renderPosts();
    });
});

// Toggle password visibility
document.querySelectorAll('.toggle-password').forEach(toggle => {
    toggle.addEventListener('click', function() {
        const input = this.previousElementSibling;
        if (input.type === 'password') {
            input.type = 'text';
            this.textContent = '🙈';
        } else {
            input.type = 'password';
            this.textContent = '👁️';
        }
    });
});

// ==================== INICIALIZACIÓN FINAL - FUNCIONA SÍ O SÍ ====================
document.addEventListener('DOMContentLoaded', () => {
    console.log('App inicializada');

    // 1. Botón Comenzar → siempre abre login (esto es lo que faltaba)
    const btnStart = document.querySelector('.btn-start');
    if (btnStart) {
        btnStart.onclick = () => showLogin();
    }

    // 2. Ocultar navbar al cargar la página de bienvenida
    const navbar = document.getElementById('navbar');
    if (navbar) navbar.classList.remove('show');

    // 3. Actualizar saludo si ya hay usuario logueado (para cuando recargues la página)
    updateUserGreeting();
});

// ==================== SALUDO Y CERRAR SESIÓN (funciona perfecto) ====================
function updateUserGreeting() {
    if (currentUser && currentUser.name) {
        document.getElementById('greeting-name').textContent = `¡Hola, ${currentUser.name}!`;
        document.getElementById('user-info').classList.remove('hidden');
    } else {
        document.getElementById('user-info').classList.add('hidden');
    }
}

// Cerrar sesión
document.getElementById('logout-btn').onclick = () => {
    currentUser = null;
    updateUserGreeting();
    showNotification('Sesión cerrada');
    showSection('welcome');
};

// Corregir el login para que muestre el nombre (solo cambia esta parte)
const loginForm = document.getElementById('loginForm');
if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = e.target.querySelector('input[type="email"]').value;
        const password = e.target.querySelector('input[type="password"]').value;

        try {
            const response = await fetch('http://localhost:3000/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password })
            });

            if (response.ok) {
                const data = await response.json();
                currentUser = {
                    userId: data.userId,
                    name: data.name
                };
                showNotification(`¡Bienvenido/a, ${data.name}! 🎉`);
                updateUserGreeting();  // ← Esto hace que aparezca el nombre
                showSection('home');
                loadPosts();
            } else {
                showNotification('Credenciales inválidas', 'error');
            }
        } catch (error) {
            showNotification('Error de conexión', 'error');
        }
    });
}

// ==================== FUNCIONES CRUD - AGREGAR AL FINAL DEL SCRIPT.JS ====================

let postToDelete = null; // Para almacenar el ID del post a eliminar

// ==================== ACTUALIZAR renderPosts en el PERFIL ====================
// Modifica la función updateProfileInfo para incluir botones de editar/eliminar

function updateProfileInfo() {
    if (!currentUser) return;
    
    document.getElementById('profileName').textContent = currentUser.name;
    document.getElementById('profileInitial').textContent = currentUser.name.charAt(0).toUpperCase();
    
    // Contar posts del usuario
    const userPosts = posts.filter(p => p.userId === currentUser.userId);
    document.getElementById('userPosts').textContent = userPosts.length;
    
    // Calcular total de likes
    const totalLikes = userPosts.reduce((sum, post) => sum + post.likes, 0);
    document.getElementById('userLikes').textContent = totalLikes;
    
    // Renderizar posts del usuario CON BOTONES DE EDITAR/ELIMINAR
    const userPostsContainer = document.getElementById('userPostsContainer');
    if (userPosts.length === 0) {
        userPostsContainer.innerHTML = '<p class="empty-state">Aún no has publicado nada. ¡Comienza a escribir! ✍️</p>';
    } else {
        userPostsContainer.innerHTML = '';
        userPosts.forEach((post, index) => {
            const div = document.createElement('div');
            div.className = 'post-card';
            div.innerHTML = `
                <span class="post-type-badge">${post.type}</span>
                <h3>${post.title}</h3>
                <p>${post.content.substring(0, 100)}${post.content.length > 100 ? '...' : ''}</p>
                <div class="post-actions">
                    <span class="post-action">❤️ ${post.likes}</span>
                    <span class="post-action">💬 ${post.comments}</span>
                </div>
                <div class="post-card-actions">
                    <button class="btn-edit" onclick="openEditModal('${post._id || index}')">✏️ Editar</button>
                    <button class="btn-delete" onclick="openDeleteModal('${post._id || index}', '${post.title}')">🗑️ Eliminar</button>
                </div>
            `;
            userPostsContainer.appendChild(div);
        });
    }
}

// ==================== MODAL DE EDICIÓN ====================

function openEditModal(postId) {
    const post = posts.find(p => (p._id || posts.indexOf(p)) == postId);
    
    if (!post) {
        showNotification('Publicación no encontrada', 'error');
        return;
    }
    
    // Llenar el formulario con los datos actuales
    document.getElementById('editPostId').value = postId;
    document.getElementById('editTitle').value = post.title;
    document.getElementById('editType').value = post.type;
    document.getElementById('editTags').value = post.tags;
    document.getElementById('editContent').value = post.content;
    
    // Mostrar el modal
    document.getElementById('editModal').classList.remove('hidden');
    document.getElementById('editModal').classList.add('show');
}

function closeEditModal() {
    document.getElementById('editModal').classList.remove('show');
    document.getElementById('editModal').classList.add('hidden');
    document.getElementById('editPostForm').reset();
}

// Manejar el envío del formulario de edición
document.getElementById('editPostForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const postId = document.getElementById('editPostId').value;
    const updatedPost = {
        title: document.getElementById('editTitle').value,
        type: document.getElementById('editType').value,
        tags: document.getElementById('editTags').value,
        content: document.getElementById('editContent').value
    };
    
    try {
        const response = await fetch(`http://localhost:3000/posts/${postId}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(updatedPost)
        });
        
        if (response.ok) {
            // Actualizar el post en el array local
            const postIndex = posts.findIndex(p => (p._id || posts.indexOf(p)) == postId);
            if (postIndex !== -1) {
                posts[postIndex] = { ...posts[postIndex], ...updatedPost };
            }
            
            showNotification('✅ Publicación actualizada exitosamente');
            closeEditModal();
            updateProfileInfo(); // Refrescar el perfil
            renderPosts(); // Refrescar explorar
        } else {
            showNotification('Error al actualizar la publicación', 'error');
        }
    } catch (error) {
        console.error('Error:', error);
        showNotification('Error al conectar con el servidor', 'error');
    }
});

// ==================== MODAL DE ELIMINACIÓN ====================

function openDeleteModal(postId, postTitle) {
    postToDelete = postId;
    document.getElementById('deletePostTitle').textContent = `"${postTitle}"`;
    
    document.getElementById('deleteModal').classList.remove('hidden');
    document.getElementById('deleteModal').classList.add('show');
}

function closeDeleteModal() {
    document.getElementById('deleteModal').classList.remove('show');
    document.getElementById('deleteModal').classList.add('hidden');
    postToDelete = null;
}

async function confirmDelete() {
    if (!postToDelete) return;
    
    try {
        const response = await fetch(`http://localhost:3000/posts/${postToDelete}`, {
            method: 'DELETE'
        });
        
        if (response.ok) {
            // Eliminar del array local
            const postIndex = posts.findIndex(p => (p._id || posts.indexOf(p)) == postToDelete);
            if (postIndex !== -1) {
                posts.splice(postIndex, 1);
            }
            
            showNotification('🗑️ Publicación eliminada exitosamente');
            closeDeleteModal();
            updateProfileInfo(); // Refrescar el perfil
            renderPosts(); // Refrescar explorar
        } else {
            showNotification('Error al eliminar la publicación', 'error');
        }
    } catch (error) {
        console.error('Error:', error);
        showNotification('Error al conectar con el servidor', 'error');
    }
}

// ==================== CERRAR MODALES AL HACER CLIC EN EL OVERLAY ====================

document.addEventListener('click', (e) => {
    if (e.target.classList.contains('modal-overlay')) {
        closeEditModal();
        closeDeleteModal();
    }
});

// Cerrar modales con la tecla ESC
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        closeEditModal();
        closeDeleteModal();
    }
});

