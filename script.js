// Importando SDKs do Firebase (Modular)
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import { getAnalytics } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-analytics.js";
import { 
    getFirestore, collection, addDoc, onSnapshot, query, 
    orderBy, doc, deleteDoc, updateDoc, setDoc, getDocs, where, getDoc
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";
import { 
    getAuth, signInWithEmailAndPassword, createUserWithEmailAndPassword, 
    signOut, onAuthStateChanged, setPersistence, browserSessionPersistence, browserLocalPersistence, sendPasswordResetEmail
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";

// CONFIGURAÇÃO DO FIREBASE CONECTADA: dashvenda-824ea
const firebaseConfig = {
  apiKey: "AIzaSyDE5ejWHX46rWJn0xYxuHPFylObHKETZUw",
  authDomain: "dashvenda-824ea.firebaseapp.com",
  projectId: "dashvenda-824ea",
  storageBucket: "dashvenda-824ea.firebasestorage.app",
  messagingSenderId: "222990126707",
  appId: "1:222990126707:web:83c3b05d8750f671d1a406",
  measurementId: "G-P21ZJFRCZK"
};

const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);
const db = getFirestore(app);
const auth = getAuth(app);

// Registrar o plugin de labels globalmente
Chart.register(ChartDataLabels);

// Lista de e-mails que serão administradores automáticos (Master Admins)
const MASTER_ADMINS = ['jeronimo.lima_@outlook.com']; 

// Configura persistência local para a senha/login ficar salva
setPersistence(auth, browserLocalPersistence); // Alterado para LOCAL para evitar deslogar ao atualizar

document.addEventListener('DOMContentLoaded', async () => {
    // Captura erros globais de JavaScript e exibe no Toast
    window.onerror = function(message, source, lineno, colno, error) {
        showToast(`Erro crítico: ${message} (Linha: ${lineno})`, 'error');
        return false;
    };

    // Captura erros de Promessas (comum no Firebase) não tratadas
    window.onunhandledrejection = function(event) {
        showToast(`Erro de Rede/Firebase: ${event.reason.message || event.reason}`, 'error');
    };

    const salesForm = document.getElementById('salesForm');
    const attendanceForm = document.getElementById('attendanceForm');
    const salesTableBody = document.getElementById('salesTableBody');
    const totalSalesEl = document.getElementById('totalSales');
    const dailyGoalProgressEl = document.getElementById('dailyGoalProgress');
    const goalBar = document.getElementById('goal-bar');
    const countSalesEl = document.getElementById('countSales');
    const startDateInput = document.getElementById('startDate');
    const endDateInput = document.getElementById('endDate');
    const filterMonthInput = document.getElementById('filterMonth');
    const btnFilter = document.getElementById('btnFilter');
    const btnClearFilter = document.getElementById('btnClearFilter');
    const saleDateInput = document.getElementById('saleDate');
    const totalAttendanceInput = document.getElementById('totalAttendance');
    const avgTicketDayEl = document.getElementById('avgTicketDay');
    const avgTicketMonthEl = document.getElementById('avgTicketMonth');
    const conversionRateEl = document.getElementById('conversionRate');
    const navLinks = document.querySelectorAll('.nav-link');
    const views = document.querySelectorAll('.view');
    const editIndexInput = document.getElementById('editIndex');
    const btnSubmitForm = document.getElementById('btnSubmitForm');
    const attDateInput = document.getElementById('attDate');
    const attCountInput = document.getElementById('attCount');
    const toastContainer = document.getElementById('toast-container');
    const salesSearch = document.getElementById('salesSearch');
    const syncIndicator = document.getElementById('sync-indicator');
    
    // Inicialização das variáveis de gráficos (Movidas para o topo do escopo)
    let salesChart = null;
    let clientTypeChart = null;
    let paymentMethodChart = null;
    let userPerformanceChart = null;
    let attendanceDailyChart = null;
    let salesDailyChart = null;
    let revenueComparisonChart = null;

    // Elementos de Itens Múltiplos
    const btnAddItem = document.getElementById('btn-add-item');
    const itemsListBody = document.getElementById('items-list-body');
    const itemsTable = document.getElementById('items-table');
    const itemNameInput = document.getElementById('item-name');
    const itemQtyInput = document.getElementById('item-qty');
    const itemPriceInput = document.getElementById('item-price');
    const totalValueInput = document.getElementById('value');
    const shippingInput = document.getElementById('shipping');

    let currentSaleItems = [];
    
    // Elementos de Autenticação
    const authForm = document.getElementById('auth-form');
    const authUser = document.getElementById('auth-user');
    const authPass = document.getElementById('auth-pass');
    const authTitle = document.getElementById('auth-title');
    const authToggle = document.getElementById('toggle-auth');
    const btnAuthSubmit = document.getElementById('btn-auth-submit');
    const btnLogout = document.getElementById('btn-logout');
    const userTableBody = document.getElementById('userTableBody');
    const authSubtitle = document.getElementById('auth-subtitle');
    const changePassForm = document.getElementById('change-pass-form');
    const profileInfoForm = document.getElementById('profile-info-form');
    const avatarInput = document.getElementById('avatar-input');
    const btnRemoveAvatar = document.getElementById('btn-remove-avatar');
    const avatarSidebar = document.getElementById('user-avatar-sidebar');
    const avatarHeader = document.getElementById('user-avatar-header');
    const avatarProfile = document.getElementById('user-avatar-profile');
    const sidebar = document.getElementById('sidebar');
    const mobileMenuToggle = document.getElementById('mobile-menu-toggle');
    const sidebarOverlay = document.getElementById('sidebar-overlay');
    const themeToggle = document.getElementById('theme-toggle');
    
    const btnTogglePass = document.getElementById('toggle-password');
    const linkForgotPass = document.getElementById('link-forgot-pass');
    const btnBackLogin = document.getElementById('btn-back-login');
    const passGroup = document.getElementById('pass-group');
    const authOptions = document.getElementById('auth-options');
    const backToLoginContainer = document.getElementById('back-to-login-container');
    const authToggleContainer = document.querySelector('.auth-toggle');

    // Elementos de Carregamento dos Gráficos
    const salesChartLoading = document.getElementById('salesChartLoading');
    const clientTypeChartLoading = document.getElementById('clientTypeChartLoading');
    const paymentMethodChartLoading = document.getElementById('paymentMethodChartLoading');
    const userPerformanceChartLoading = document.getElementById('userPerformanceChartLoading');
    const attendanceDailyChartLoading = document.getElementById('attendanceDailyChartLoading');
    const salesDailyChartLoading = document.getElementById('salesDailyChartLoading');
    const revenueComparisonChartLoading = document.getElementById('revenueComparisonChartLoading');

    // Elementos do Modal de Edição de Usuário
    const userEditModal = document.getElementById('user-edit-modal');
    const userEditForm = document.getElementById('user-edit-form');
    const editUserId = document.getElementById('edit-user-id');
    const editUserName = document.getElementById('edit-user-name');
    const editUserEmail = document.getElementById('edit-user-email');
    const editUserRole = document.getElementById('edit-user-role');
    const editUserActive = document.getElementById('edit-user-active');

    // Elementos de Paginação
    const prevPageBtn = document.getElementById('prevPage');
    const nextPageBtn = document.getElementById('nextPage');
    const pageIndicator = document.getElementById('pageIndicator');

    let users = [];
    let sales = [];
    let attendanceDb = [];
    let authMode = 'login'; 
    let currentUser = null;
    let dailyGoal = 12000; // Valor padrão inicial
    let goalReachedNotified = false; // Evita que o efeito dispare repetidamente
    
    // Variáveis de controle de carga inicial
    let initialUsersLoaded = false;
    let initialSalesLoaded = false;
    let initialAttendanceLoaded = false;
    let initialSettingsLoaded = false;
    let isAuthInitialCheck = true;
    
    let currentPage = 1;
    const rowsPerPage = 10;

    let syncTimeoutId = null; // Controle para evitar que a mensagem suma antes da hora

    // Função para verificar se todos os dados iniciais foram carregados
    function checkInitialLoadComplete() {
        if (initialUsersLoaded && initialSalesLoaded && initialAttendanceLoaded && initialSettingsLoaded) {
            hideChartLoading(salesChartLoading);
            hideChartLoading(clientTypeChartLoading);
            hideChartLoading(paymentMethodChartLoading);
            hideChartLoading(attendanceDailyChartLoading);
            hideChartLoading(salesDailyChartLoading);
            hideChartLoading(revenueComparisonChartLoading);
            document.body.classList.remove('app-loading');
            if (isAuthInitialCheck) {
                isAuthInitialCheck = false;
                restoreLastTab();
                updateChartsTheme(); // Aplica o tema aos gráficos após a inicialização e carga inicial
            }
        }
    }

    // Helper para calcular total de páginas (Crucial para evitar ReferenceError)
    function getTotalPages(filteredData) {
        return Math.ceil(filteredData.length / rowsPerPage) || 1;
    }

    // Funções auxiliares para estado de carregamento dos gráficos
    function showChartLoading(loadingElement) {
        if (loadingElement) {
            loadingElement.classList.add('active');
        }
    }

    function hideChartLoading(loadingElement) {
        if (loadingElement) {
            loadingElement.classList.remove('active');
        }
    }

    // Lógica de Alternância de Tema
    if (themeToggle) {
        const savedTheme = localStorage.getItem('theme');
        if (savedTheme === 'dark') {
            document.body.classList.add('dark-mode');
            updateThemeIcon(true);
        }

        themeToggle.addEventListener('click', () => {
            const isDark = document.body.classList.toggle('dark-mode');
            localStorage.setItem('theme', isDark ? 'dark' : 'light');
            updateThemeIcon(isDark);
            updateChartsTheme();
        });
    }

    function updateThemeIcon(isDark) {
        const icon = themeToggle.querySelector('.icon');
        const text = themeToggle.querySelector('.theme-text');
        if (icon) icon.innerText = isDark ? '☀️' : '🌓';
        if (text) text.innerText = isDark ? 'Modo Claro' : 'Modo Escuro';
    }

    // Função auxiliar para formatar valores nos Cards (exibe o valor completo)
    function formatKPIValue(value, isCurrency = true) {
        const fullValue = isCurrency ? value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }) : value.toLocaleString('pt-BR');
        return { formatted: fullValue, title: fullValue };
    }

    function updateChartsTheme() {
        const isDark = document.body.classList.contains('dark-mode');
        const textColor = isDark ? '#cbd5e1' : '#475569'; 
        const gridColor = isDark ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.05)';
        const secondaryBg = isDark ? 'rgba(255, 255, 255, 0.05)' : 'rgba(71, 85, 105, 0.1)'; // Cor para o segundo dataset (mês anterior)

        const chartsToUpdate = [salesChart, clientTypeChart, paymentMethodChart, userPerformanceChart, attendanceDailyChart, salesDailyChart, revenueComparisonChart];
        chartsToUpdate.forEach(chart => {
            if (chart) {
                // Atualizar cores dos labels de dados
                if (chart.options.plugins.datalabels) {
                    chart.options.plugins.datalabels.color = textColor;
                }

                // Proteção contra erro de 'grid' em gráficos sem eixos (Pizza/Rosca)
                if (chart.options.scales) {
                    if (chart.options.scales.y) {
                        chart.options.scales.y.grid.color = gridColor;
                        chart.options.scales.y.ticks.color = textColor;
                    }
                    if (chart.options.scales.x) {
                        chart.options.scales.x.ticks.color = textColor;
                    }
                }

                // Centralização e cor das legendas para todos os gráficos
                if (chart.options.plugins.legend) {
                    chart.options.plugins.legend.align = 'center';
                    chart.options.plugins.legend.labels.color = textColor;
                }

                chart.update();
            }
        });

        // Ajustes específicos para gráficos circulares em Modo Escuro e Claro
        [clientTypeChart, paymentMethodChart, revenueComparisonChart].forEach(chart => {
            if (chart) {
                if (isDark) {
                    chart.options.plugins.datalabels.color = '#ffffff'; // Contraste máximo no dark
                    chart.data.datasets[0].borderColor = '#020617'; // Combina com o fundo do card dark
                } else {
                    chart.options.plugins.datalabels.color = textColor; // Usa a cor geral do texto para o modo claro
                    chart.data.datasets[0].borderColor = '#ffffff'; // Borda mais escura para contraste no modo claro
                }

                chart.update();
            }
        });
    }

    // Função para disparar efeito visual de atualização
    function triggerUpdateEffect() {
        if (syncIndicator) {
            syncIndicator.classList.add('active');
            if (syncTimeoutId) clearTimeout(syncTimeoutId);
            
            syncTimeoutId = setTimeout(() => syncIndicator.classList.remove('active'), 2000);
        }
        
        const kpiCards = document.querySelectorAll('.kpis .card');
        kpiCards.forEach(card => {
            card.classList.add('card-updating');
            setTimeout(() => {
                card.classList.remove('card-updating');
            }, 800);
        });
    }

    // Função para restaurar a última aba visitada
    function restoreLastTab() {
        const lastTab = localStorage.getItem('activeTab') || 'dashboard-view';
        const targetLink = document.querySelector(`.nav-link[data-target="${lastTab}"]`);
        if (targetLink) {
            targetLink.click();
        }
    }

    // Observador do Estado de Autenticação (Essencial para funcionamento profissional)
    onAuthStateChanged(auth, async (user) => {
        try {
            if (user) {
                const userDoc = await getDoc(doc(db, "users", user.uid));
                const userData = userDoc.exists() ? userDoc.data() : { 
                    username: user.email.split('@')[0], 
                    role: 'user' 
                };
                currentUser = { uid: user.uid, email: user.email, ...userData };
                startDatabaseListeners();
            } else {
                currentUser = null;
                document.body.classList.add('login-pending');
                document.body.classList.remove('app-loading');
                isAuthInitialCheck = false;
            }
            updateAuthState();
        } catch (error) {
            console.error("Erro na inicialização de autenticação:", error);
            document.body.classList.remove('app-loading');
        }
    });

    function startDatabaseListeners() {
        // Listener em Tempo Real para Usuários
        onSnapshot(collection(db, "users"), (snapshot) => {
            users = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
            
            if (currentUser) {
                const updatedData = users.find(u => u.id === currentUser.uid);
                if (updatedData) {
                    currentUser = { ...currentUser, ...updatedData };
                    updateAuthState();
                }
            }
            updateSellersDropdown();
            updateDashboard(); // Atualiza o dashboard quando os dados de usuários mudam
            initialUsersLoaded = true;
            checkInitialLoadComplete();
            if (currentUser && currentUser.role === 'admin') renderUsers();
        }, (error) => {
            console.error("Erro ao carregar usuários:", error);
            initialUsersLoaded = true; 
            checkInitialLoadComplete();
        });

        // Listener para Vendas
        onSnapshot(query(collection(db, "sales"), orderBy("date", "desc")), (snapshot) => {
            sales = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
            
            // Só dispara o efeito visual se não for a carga inicial
            if (initialSalesLoaded) {
                triggerUpdateEffect();
            }
            initialSalesLoaded = true;
            updateDashboard(); // Atualiza o dashboard quando os dados de vendas mudam
            checkInitialLoadComplete();
            // Os loadings são escondidos em checkInitialLoadComplete()
            // hideChartLoading(salesChartLoading);
            // hideChartLoading(clientTypeChartLoading);
            // hideChartLoading(salesDailyChartLoading);
        }, (error) => {
            console.error("Erro ao carregar vendas:", error);
            initialSalesLoaded = true;
            checkInitialLoadComplete();
        });

        // Listener para Atendimento
        onSnapshot(collection(db, "attendance"), (snapshot) => {
            attendanceDb = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
            
            // Só dispara o efeito visual se não for a carga inicial
            if (initialAttendanceLoaded) {
                triggerUpdateEffect();
            }
            initialAttendanceLoaded = true;
            updateDashboard(); // Atualiza o dashboard quando os dados de atendimento mudam
            checkInitialLoadComplete();
            // O loading é escondido em checkInitialLoadComplete()
        }, (error) => {
            console.error("Erro ao carregar atendimentos:", error);
            initialAttendanceLoaded = true;
            checkInitialLoadComplete();
        });

        // Listener para Configurações Globais (Meta) - MOVIDO PARA CÁ
        onSnapshot(doc(db, "settings", "dashboard"), (docSnap) => {
            if (docSnap.exists()) {
                dailyGoal = parseFloat(docSnap.data().dailyGoal) || 12000;
                const inputGoal = document.getElementById('input-daily-goal');
                if (inputGoal) inputGoal.value = dailyGoal;
                
                updateDashboard(); // Atualiza o dashboard quando a meta diária muda
                // Atualiza o texto do card de meta
                const metaTitle = document.getElementById('meta-title');
                if (metaTitle) metaTitle.innerText = `Meta do Dia (R$ ${dailyGoal.toLocaleString('pt-BR')})`;
            }
            initialSettingsLoaded = true;
            checkInitialLoadComplete();
        }, (error) => {
            console.error("Erro ao carregar configurações:", error);
            initialSettingsLoaded = true;
            checkInitialLoadComplete();
        });
    }

    function updateAuthState() {
        try {
            if (currentUser) {
                // Verificação de segurança adicional na interface
                if (auth.currentUser && auth.currentUser.email && MASTER_ADMINS.includes(auth.currentUser.email.trim().toLowerCase())) {
                    currentUser.role = 'admin';
                }

                document.body.classList.remove('login-pending');
                document.getElementById('logged-user-name').innerText = currentUser.username;
                document.getElementById('logged-user-role').innerText = currentUser.role;
                
                // Atualizar Avatar (Foto ou Inicial)
                const updateAvatarUI = (el) => {
                    if (!el) return;
                    if (currentUser.avatar) {
                        el.style.backgroundImage = `url("${currentUser.avatar}")`;
                        el.innerText = '';
                    } else {
                        const initial = (currentUser.username || currentUser.email || '?')
                            .charAt(0).toUpperCase();
                        el.style.backgroundImage = 'none';
                        el.innerText = initial;
                    }
                };

                if (avatarSidebar) updateAvatarUI(avatarSidebar);
                if (avatarHeader) updateAvatarUI(avatarHeader);
                if (avatarProfile) updateAvatarUI(avatarProfile);
                
                // Preenche o campo de vendedor com o nome do usuário logado por padrão, 
                // mas permite que ele seja alterado manualmente no formulário.
                const sellerInput = document.getElementById('seller');
                if (sellerInput && !sellerInput.value) sellerInput.value = currentUser.username;

                if(document.getElementById('profile-username')) {
                    document.getElementById('profile-username').value = currentUser.username;
                    document.getElementById('profile-role').value = currentUser.role;
                    if (document.getElementById('profile-personal-goal')) {
                        document.getElementById('profile-personal-goal').value = currentUser.personalGoal || '';
                    }
                    // Atualizar textos de resumo
                    document.getElementById('profile-display-name').innerText = currentUser.username;
                    const profileDisplayRoleEl = document.getElementById('profile-display-role');
                    profileDisplayRoleEl.innerText = currentUser.role.toUpperCase();
                    profileDisplayRoleEl.className = `badge badge-${currentUser.role}`; // Define a classe dinâmica do badge
                    
                    // Estatísticas do usuário (vendas lançadas por ele)
                    const userSalesCount = sales.filter(s => s.seller === currentUser.username).length;
                    const userSalesEl = document.getElementById('user-sales-count');
                    if (userSalesEl) userSalesEl.innerText = userSalesCount;
                }
                
                if (currentUser.role === 'admin') {
                    document.body.classList.add('is-admin');
                    
                    // Garantir que o documento de meta existe se o usuário for admin
                    const settingsRef = doc(db, "settings", "dashboard");
                    getDoc(settingsRef).then(snap => {
                        if (!snap.exists()) {
                            setDoc(settingsRef, { dailyGoal: 12000 }, { merge: true });
                        }
                    });
                } else {
                    document.body.classList.remove('is-admin');
                }
                updateDashboard();
                if (currentUser.role === 'admin') renderUsers();
            } else {
                document.body.classList.add('login-pending');
            }
        } catch (e) { console.error("Erro no AuthState:", e); }
    }

    // Preenche os dropdowns de vendedores e filtros com os usuários cadastrados
    function updateSellersDropdown() {
        const sellerSelect = document.getElementById('seller');
        const filterSeller = document.getElementById('filterSeller');
        const filterUser = document.getElementById('filterUser');

        const currentSeller = sellerSelect?.value;
        const currentFilterSeller = filterSeller?.value;
        const currentFilterUser = filterUser?.value;

        if (sellerSelect) sellerSelect.innerHTML = '<option value="">Selecione o vendedor...</option>';
        if (filterSeller) filterSeller.innerHTML = '<option value="">Todos os Vendedores</option>';
        if (filterUser) filterUser.innerHTML = '<option value="">Todos os Usuários (Lançador)</option>';
        
        // Filtra apenas usuários ativos e ordena por nome
        const sortedUsers = [...users]
            .filter(u => u.isActive !== false) 
            .sort((a, b) => (a.username || '').localeCompare(b.username || ''));

        sortedUsers.forEach(u => {
            if (sellerSelect) sellerSelect.add(new Option(u.username, u.username));
            if (filterSeller) filterSeller.add(new Option(u.username, u.username));
            if (filterUser) filterUser.add(new Option(u.username, u.uid)); // Filtro de usuário usa o UID
        });

        if (sellerSelect) {
            if (currentSeller) sellerSelect.value = currentSeller;
            else if (currentUser && !sellerSelect.value) sellerSelect.value = currentUser.username;
        }
        if (filterSeller && currentFilterSeller) filterSeller.value = currentFilterSeller;
        if (filterUser && currentFilterUser) filterUser.value = currentFilterUser;
    }

    function switchAuthMode(mode) {
        authMode = mode;
        // Reset de visibilidade
        passGroup.style.display = authMode === 'recovery' ? 'none' : 'block';
        authOptions.style.display = authMode === 'login' ? 'flex' : 'none';
        authToggleContainer.style.display = authMode === 'recovery' ? 'none' : 'block';
        backToLoginContainer.style.display = authMode === 'recovery' ? 'block' : 'none';
        
        document.getElementById('auth-pass').required = authMode !== 'recovery';

        if (authMode === 'login') {
            authTitle.innerText = 'Bem-vindo de volta';
            authSubtitle.innerText = 'Insira suas credenciais para acessar o painel';
            btnAuthSubmit.innerText = 'Acessar Sistema';
            document.getElementById('auth-msg').innerText = 'Ainda não tem acesso?';
            authToggle.innerText = 'Cadastre-se';
        } else if (authMode === 'signup') {
            authTitle.innerText = 'Crie sua conta';
            authSubtitle.innerText = 'Preencha os dados abaixo para se registrar';
            btnAuthSubmit.innerText = 'Finalizar Cadastro';
            document.getElementById('auth-msg').innerText = 'Já possui uma conta?';
            authToggle.innerText = 'Voltar ao Login';
        } else if (authMode === 'recovery') {
            authTitle.innerText = 'Recuperar Senha';
            authSubtitle.innerText = 'Enviaremos um link de redefinição para o seu e-mail';
            btnAuthSubmit.innerText = 'Enviar Link de Recuperação';
        }
    }

    authToggle.addEventListener('click', (e) => {
        e.preventDefault();
        switchAuthMode(authMode === 'login' ? 'signup' : 'login');
    });

    linkForgotPass.addEventListener('click', (e) => {
        e.preventDefault();
        switchAuthMode('recovery');
    });

    btnBackLogin.addEventListener('click', (e) => {
        e.preventDefault();
        switchAuthMode('login');
    });

    btnTogglePass.addEventListener('click', () => {
        const type = authPass.type === 'password' ? 'text' : 'password';
        authPass.type = type;
        
        // Ícones SVG para Olho Aberto/Fechado
        const eyeOpen = `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>`;
        const eyeClosed = `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path><line x1="1" y1="1" x2="23" y2="23"></line></svg>`;
        
        btnTogglePass.innerHTML = type === 'password' ? eyeOpen : eyeClosed;
    });

    authForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = authUser.value.trim();
        const pass = authPass.value.trim();
        const rememberMe = document.getElementById('remember-me')?.checked || false;
        const authCard = document.querySelector('.auth-card');

        try {
            if (authMode === 'login') {
                const persistence = rememberMe ? browserLocalPersistence : browserSessionPersistence;
                await setPersistence(auth, persistence);
                
                await signInWithEmailAndPassword(auth, email, pass);
                showToast('Login realizado!');
            } else if (authMode === 'signup') {
                const userCredential = await createUserWithEmailAndPassword(auth, email, pass);
                const user = userCredential.user;
                
                const userRole = MASTER_ADMINS.includes(email.trim().toLowerCase()) ? 'admin' : 'user';

                // Cria o perfil no Firestore vinculado ao UID do Auth
                await setDoc(doc(db, "users", user.uid), {
                    username: email.split('@')[0],
                    email: email,
                    role: userRole,
                    avatar: null
                });
                
                showToast('Conta criada com sucesso!');
                switchAuthMode('login');
            } else if (authMode === 'recovery') {
                if (!email) {
                    showToast('Por favor, insira seu e-mail para recuperar a senha.', 'error');
                    return;
                }
                await sendPasswordResetEmail(auth, email);
                showToast('E-mail de recuperação enviado! Verifique sua caixa de entrada.');
                switchAuthMode('login');
            }
        } catch (error) {
            console.error("Erro na autenticação:", error.code);
            
            if (authCard) {
                authCard.classList.add('shake-error');
                setTimeout(() => authCard.classList.remove('shake-error'), 400);
            }

            let errorMessage = 'Ocorreu um erro inesperado.';
            
            if (error.code === 'auth/user-not-found') errorMessage = 'Este e-mail não está cadastrado.';
            else if (error.code === 'auth/wrong-password') errorMessage = 'Senha incorreta.';
            else if (error.code === 'auth/invalid-email') errorMessage = 'Formato de e-mail inválido.';
            else if (error.code === 'auth/too-many-requests') errorMessage = 'Muitas tentativas. Tente mais tarde.';
            
            showToast(errorMessage, 'error');
        }
        authForm.reset();
    });

    // Salvar alteração de nome de exibição
    if (profileInfoForm) profileInfoForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const newName = document.getElementById('profile-username').value.trim();
        const newGoal = parseFloat(document.getElementById('profile-personal-goal').value) || 0;
        
        if (newName && currentUser) {
            try {
                await updateDoc(doc(db, "users", currentUser.uid), { 
                    username: newName,
                    personalGoal: newGoal
                });
                showToast('Perfil atualizado com sucesso!');
            } catch (error) {
                showToast('Erro ao Salvar Nome: ' + error.message, 'error');
            }
        }
    });

    if (changePassForm) changePassForm.addEventListener('submit', (e) => {
        e.preventDefault();
        // Para atualizar senha com Firebase Auth, usa-se updatePassword(auth.currentUser, newPass)
        // Aqui mantemos a lógica de aviso, mas em Auth real exige-se reautenticação recente.
        showToast('Use a função de redefinição do Firebase para alterar senhas com segurança.', 'error');
        
    });

    // Remover foto de perfil
    if (btnRemoveAvatar) btnRemoveAvatar.addEventListener('click', async () => {
        if (confirm('Deseja remover sua foto de perfil?')) {
            try {
                await updateDoc(doc(db, "users", currentUser.uid), { avatar: null });
                showToast('Foto removida!');
            } catch (error) {
                showToast('Erro ao Remover Foto: ' + error.message, 'error');
            }
        }
    });

    // Lógica de Upload de Foto de Perfil
    if (avatarInput) avatarInput.addEventListener('change', async (e) => {
        const file = e.target.files[0];
        if (file) {
            try {
                const compressedBase64 = await compressImage(file, 400, 0.7); // Máximo 400px, 70% de qualidade
                
                await updateDoc(doc(db, "users", currentUser.uid), { 
                    avatar: compressedBase64 
                });
                
                showToast('Foto de perfil atualizada!');
                avatarInput.value = ''; // Limpa o input para permitir reenviar a mesma foto se necessário
            } catch (err) {
                console.error("Erro ao processar/salvar foto:", err);
                showToast('Erro ao processar imagem', 'error');
            }
        }
    });

    // Salvar Configurações do Sistema (Meta)
    const systemSettingsForm = document.getElementById('system-settings-form');
    if (systemSettingsForm) systemSettingsForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const newGoal = parseFloat(document.getElementById('input-daily-goal').value);
        
        try {
            await setDoc(doc(db, "settings", "dashboard"), { dailyGoal: newGoal }, { merge: true });
            showToast('Meta global atualizada!');
        } catch (error) {
            showToast('Erro ao atualizar meta: ' + error.message, 'error');
        }
    });

    // Tenta marcar offline se o usuário fechar a aba/janela
    window.addEventListener('beforeunload', () => {
        if (currentUser) {
            updateDoc(doc(db, "users", currentUser.uid), { isOnline: false });
        }
    });

    // Função Auxiliar para Compressão de Imagem
    function compressImage(file, maxWidth, quality) {
        return new Promise((resolve) => {
            const reader = new FileReader();
            reader.readAsDataURL(file);
            reader.onload = (event) => {
                const img = new Image();
                img.src = event.target.result;
                img.onload = () => {
                    const canvas = document.createElement('canvas');
                    const scale = maxWidth / img.width;
                    canvas.width = maxWidth;
                    canvas.height = img.height * scale;
                    const ctx = canvas.getContext('2d');
                    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
                    resolve(canvas.toDataURL('image/jpeg', quality));
                };
            };
        });
    }

    btnLogout.addEventListener('click', async () => {
        try {
            if (currentUser) {
                // Tenta marcar como offline, mas não trava o logout se falhar
                await updateDoc(doc(db, "users", currentUser.uid), { isOnline: false });
            }
        } catch (e) {
            console.error("Erro ao atualizar status offline:", e);
        } finally {
            // Garante o logout independente de erros no Firestore
            await signOut(auth);
        }
    });

    // Funções do Modal de Edição
    window.openEditUserModal = (id) => {
        const user = users.find(u => u.id === id);
        if (!user) return;
        
        editUserId.value = user.id;
        editUserName.value = user.username || '';
        editUserEmail.value = user.email || '';
        editUserRole.value = user.role || 'user';
        if (editUserActive) editUserActive.checked = user.isActive !== false;
        
        userEditModal.style.display = 'flex';
    };

    document.getElementById('btn-close-edit-modal').addEventListener('click', () => {
        userEditModal.style.display = 'none';
    });

    userEditForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const id = editUserId.value;
        try {
            await updateDoc(doc(db, "users", id), {
                username: editUserName.value.trim(),
                role: editUserRole.value,
                isActive: editUserActive.checked
            });
            showToast('Cadastro atualizado com sucesso!');
            userEditModal.style.display = 'none';
        } catch (error) {
            showToast('Erro ao atualizar: ' + error.message, 'error');
        }
    });

    document.getElementById('btn-send-reset-pass').addEventListener('click', async () => {
        const email = editUserEmail.value;
        if (confirm(`Enviar e-mail de redefinição de senha para ${email}?`)) {
            try {
                await sendPasswordResetEmail(auth, email);
                showToast('E-mail de redefinição enviado!');
            } catch (error) {
                showToast('Erro ao enviar e-mail: ' + error.message, 'error');
            }
        }
    });

    function renderUsers() {
        userTableBody.innerHTML = '';
        const SUPER_ADMIN = 'jeronimo.lima_@outlook.com';
        const isLoggedAsSuper = currentUser && currentUser.email === SUPER_ADMIN;

        users.forEach((u, index) => {
            // Impede que qualquer usuário (mesmo o Super Admin) exclua a si mesmo da lista para evitar lockout
            if (currentUser && u.id === currentUser.uid) return;

            // Se NÃO for o Super Admin logado, aplica as travas de proteção para esconder outros Master Admins
            if (!isLoggedAsSuper) {
                if (u.username.toLowerCase() === 'admin' || (u.email && MASTER_ADMINS.includes(u.email.toLowerCase()))) return;
            }
            
            const avatarHtml = u.avatar ? 
                `<div class="user-avatar table-sm" style="background-image: url('${u.avatar}')"></div>` : 
                `<div class="user-avatar table-sm">${u.username.charAt(0).toUpperCase()}</div>`;

            const statusHtml = u.isOnline ? 
                `<span><span class="status-dot status-online"></span><span class="status-text">Online</span></span>` : 
                `<span><span class="status-dot status-offline"></span><span class="status-text">Offline</span></span>`;

            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${avatarHtml}</td>
                <td style="word-break: break-all;">${u.username}</td>
                <td>${statusHtml}</td>
                <td><span class="badge badge-${u.role}">${u.role}</span></td>
                <td class="actions-cell">
                    <button class="btn-edit" onclick="window.openEditUserModal('${u.id}')" title="Editar Cadastro">
                        <span class="btn-icon">✏️</span>
                    </button>
                    <button class="btn-delete" onclick="removeUser('${u.id}')" title="Remover">
                        <span class="btn-icon">🗑️</span>
                    </button>
                </td>
            `;
            userTableBody.appendChild(row);
        });

        if (userTableBody.innerHTML === '') {
            userTableBody.innerHTML = `<tr><td colspan="5" style="text-align:center; padding: 2rem; color: var(--text-muted);">Nenhum outro usuário cadastrado.</td></tr>`;
        }
    }

    window.toggleRole = async (id) => {
        try {
            const u = users.find(user => user.id === id);
            await updateDoc(doc(db, "users", id), { role: u.role === 'admin' ? 'user' : 'admin' });
            showToast('Permissão alterada');
        } catch (error) {
            showToast('Erro de Permissão: ' + error.message, 'error');
        }
    };

    window.removeUser = async (id) => {
        if(confirm('Remover este usuário?')) {
            try {
                await deleteDoc(doc(db, "users", id));
                showToast('Usuário removido');
            } catch (error) {
                showToast('Erro ao Remover: ' + error.message, 'error');
            }
        }
    };

    // Função de Notificação Moderna
    function showToast(message, type = 'success') {
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        toast.innerHTML = `
            <span>${type === 'success' ? '✅' : '⚠️'}</span>
            <span>${message}</span>
        `;
        toastContainer.appendChild(toast);

        setTimeout(() => {
            toast.style.opacity = '0';
            setTimeout(() => toast.remove(), 300);
        }, 3000);
    }

    // Navegação entre abas
    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const target = link.getAttribute('data-target');
            
            // Salva a aba atual para persistência no F5
            localStorage.setItem('activeTab', target);

            navLinks.forEach(l => l.classList.remove('active'));
            link.classList.add('active');

            // Fechar sidebar no mobile após clicar
            if (window.innerWidth <= 1024) {
                sidebar.classList.remove('active');
            }

            // Garante que a lista de usuários carregue ao clicar na aba
            if (target === 'user-view' && currentUser?.role === 'admin') {
                renderUsers();
            }
            
            // Mostra o loading para o gráfico de desempenho do usuário ao ativar a aba de perfil
            if (target === 'profile-view') {
                showChartLoading(userPerformanceChartLoading);
            }
            
            // Garante que o vendedor padrão seja o usuário logado ao entrar na aba de lançamento
            if (target === 'entry-view' && currentUser && editIndexInput.value === "-1") {
                const sellerInput = document.getElementById('seller');
                if (sellerInput && !sellerInput.value) sellerInput.value = currentUser.username;
            }

            // Atualiza o dashboard explicitamente quando a aba de perfil é ativada
            if (target === 'profile-view') {
                updateDashboard();
            }

            views.forEach(view => {
                view.style.display = view.id === target ? 'block' : 'none';
            });
        });
    });

    // Toggle Menu Mobile
    if (mobileMenuToggle) {
        mobileMenuToggle.addEventListener('click', () => {
            toggleSidebar();
        });
    }

    if (sidebarOverlay) {
        sidebarOverlay.addEventListener('click', () => {
            toggleSidebar();
        });
    }

    function toggleSidebar() {
        sidebar.classList.toggle('active');
    }

    // Definir data de hoje como padrão no formulário
    saleDateInput.value = new Date().toISOString().split('T')[0];
    attDateInput.value = new Date().toISOString().split('T')[0];
    if (filterMonthInput) {
        filterMonthInput.value = new Date().toISOString().slice(0, 7);
    }

    // Inicializar Gráfico
    const salesChartCanvas = document.getElementById('salesChart');
    
    if (salesChartCanvas) salesChart = new Chart(salesChartCanvas.getContext('2d'), {
        type: 'bar',
        data: {
            labels: [],
            datasets: [
                {
                    label: 'Mês Atual (R$)',
                    data: [],
                    backgroundColor: '#f97316', // Laranja Vivo
                    borderRadius: 4
                },
                {
                    label: 'Mês Anterior (R$)',
                    data: [],
                    backgroundColor: 'rgba(251, 191, 36, 0.4)', // Âmbar Transparente
                    borderRadius: 4
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { labels: { color: '#64748b', font: { family: "'Inter', sans-serif", weight: '500' } } },
                datalabels: {
                    anchor: 'end',
                    align: 'top',
                    color: '#cbd5e1',
                    font: { weight: 'bold', size: 10 },
                    formatter: (value) => value > 0 ? 'R$ ' + Math.round(value) : ''
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    grid: { color: 'rgba(0, 0, 0, 0.08)' },
                    ticks: {
                        color: '#64748b',
                        callback: (value) => value >= 1000 ? 'R$ ' + (value/1000).toFixed(1).replace('.', ',') + 'k' : 'R$ ' + value.toLocaleString('pt-BR'),
                        font: { family: "'Inter', sans-serif" }
                    }
                },
                x: {
                    grid: { display: false },
                    ticks: { color: '#94a3b8', font: { family: "'Inter', sans-serif" } }
                }
            }
        }
    });

    // Inicializar Gráfico de Pizza (Tipo de Cliente)
    const clientTypeChartCanvas = document.getElementById('clientTypeChart');

    if (clientTypeChartCanvas) clientTypeChart = new Chart(clientTypeChartCanvas.getContext('2d'), {
        type: 'pie',
        data: {
            labels: [],
            datasets: [{
                data: [],
                // Paleta Quente Diversificada: Rosa, Laranja, Âmbar, Coral, Vermelho
                backgroundColor: ['#f43f5e', '#fb923c', '#f59e0b', '#ec4899', '#e11d48'],
                borderWidth: 2,
                borderColor: '#ffffff'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'bottom',
                    align: 'center',
                    labels: { 
                        color: '#64748b', 
                        padding: 15,
                        usePointStyle: true,
                        font: { family: "'Inter', sans-serif", size: 11 } 
                    }
                },
                datalabels: {
                    color: '#fff',
                    font: { weight: 'bold', size: 12 },
                    formatter: (value, ctx) => {
                        let sum = 0;
                        let dataArr = ctx.chart.data.datasets[0].data;
                        dataArr.map(data => sum += data);
                        let percentage = (value * 100 / sum).toFixed(1) + "%";
                        return percentage;
                    }
                }
            }
        }
    });

    // Inicializar Gráfico de Forma de Pagamento
    const paymentMethodChartCanvas = document.getElementById('paymentMethodChart');
    if (paymentMethodChartCanvas) paymentMethodChart = new Chart(paymentMethodChartCanvas.getContext('2d'), {
        type: 'doughnut',
        data: {
            labels: [],
            datasets: [{
                data: [],
                // Paleta Quente: Laranja, Âmbar, Coral, Vermelho, Rosa
                backgroundColor: ['#f97316', '#fbbf24', '#fb7185', '#e11d48', '#f43f5e'],
                borderWidth: 2,
                borderColor: '#ffffff'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: { 
                        color: '#64748b',
                        padding: 15,
                        usePointStyle: true,
                        font: { family: "'Inter', sans-serif", size: 11 }
                    }
                },
                datalabels: {
                    color: '#fff',
                    font: { weight: 'bold', size: 11 },
                    formatter: (value, ctx) => {
                        let sum = 0;
                        let dataArr = ctx.chart.data.datasets[0].data;
                        dataArr.map(data => sum += data);
                        if (sum === 0) return "";
                        let percentage = (value * 100 / sum).toFixed(1) + "%";
                        // Exibe o valor em R$ e a porcentagem
                        return value > 0 ? `R$ ${Math.round(value)}\n(${percentage})` : "";
                    }
                }
            }
        }
    });

    // Inicializar Gráfico de Desempenho do Usuário (Perfil)
    const userPerformanceChartCanvas = document.getElementById('userPerformanceChart');
    if (userPerformanceChartCanvas && !userPerformanceChart) {
        userPerformanceChart = new Chart(userPerformanceChartCanvas.getContext('2d'), {
            type: 'line',
            data: {
                labels: [],
                datasets: [{
                    label: 'Minhas Vendas (R$)',
                    data: [],
                    borderColor: '#fb7185', // Rose 400
                    backgroundColor: 'rgba(251, 113, 133, 0.1)',
                    fill: true,
                    tension: 0.4,
                    borderWidth: 3,
                    pointBackgroundColor: '#fb7185',
                    pointRadius: 4
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { display: false } },
                scales: {
                    y: {
                        beginAtZero: true,
                        grid: { color: 'rgba(0, 0, 0, 0.08)' },
                        ticks: { color: '#64748b', callback: (v) => v >= 1000 ? 'R$ ' + (v/1000).toFixed(1).replace('.', ',') + 'k' : 'R$ ' + v.toLocaleString('pt-BR'), font: { family: "'Inter', sans-serif" } }
                    },
                    x: {
                        grid: { display: false },
                        ticks: { color: '#64748b', font: { family: "'Inter', sans-serif" } }
                    }
                }
            }
        });
    }

    // Inicializar Gráfico de Atendimentos Diários
    const attendanceDailyCanvas = document.getElementById('attendanceDailyChart');
    if (attendanceDailyCanvas) attendanceDailyChart = new Chart(attendanceDailyCanvas.getContext('2d'), {
        type: 'line',
        data: { labels: [], datasets: [{ label: 'Atendimentos', data: [], borderColor: '#fbbf24', backgroundColor: 'rgba(251, 191, 36, 0.1)', fill: true, tension: 0.3 }] },
        options: { 
            responsive: true, maintainAspectRatio: false, 
            plugins: { 
                legend: { display: false },
                datalabels: {
                    align: 'top',
                    color: '#22d3ee',
                    font: { weight: '600' }
                }
            },
            scales: { 
                y: { grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: '#cbd5e1', callback: (v) => v >= 1000 ? (v/1000).toFixed(1).replace('.', ',') + 'k' : v } },
                x: { grid: { display: false }, ticks: { color: '#cbd5e1' } }
            }
        }
    });

    // Inicializar Gráfico de Vendas Diárias
    const salesDailyCanvas = document.getElementById('salesDailyChart');
    if (salesDailyCanvas) salesDailyChart = new Chart(salesDailyCanvas.getContext('2d'), {
        type: 'line',
        data: { labels: [], datasets: [{ label: 'Vendas (R$)', data: [], borderColor: '#f43f5e', backgroundColor: 'rgba(244, 63, 94, 0.1)', fill: true, tension: 0.3 }] },
        options: { 
            responsive: true, maintainAspectRatio: false, 
            plugins: { 
                legend: { display: false },
                datalabels: {
                    align: 'top',
                    color: '#fb923c',
                    formatter: (value) => 'R$ ' + Math.round(value)
                }
            },
            scales: { 
                y: { grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: '#cbd5e1', callback: (v) => v >= 1000 ? 'R$ ' + (v/1000).toFixed(1).replace('.', ',') + 'k' : 'R$ ' + v.toLocaleString('pt-BR') } },
                x: { grid: { display: false }, ticks: { color: '#cbd5e1' } }
            }
        }
    });

    // Inicializar Gráfico de Faturamento vs Frete
    const revenueComparisonCanvas = document.getElementById('revenueComparisonChart');
    if (revenueComparisonCanvas) revenueComparisonChart = new Chart(revenueComparisonCanvas.getContext('2d'), {
        type: 'doughnut',
        data: {
            labels: ['Produtos', 'Frete'],
            datasets: [{
                data: [0, 0],
                backgroundColor: ['#f97316', '#fbbf24'], // Laranja vs Âmbar
                borderWidth: 2,
                borderColor: '#ffffff'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { 
                    position: 'bottom', 
                    align: 'center',
                    labels: { 
                        color: '#64748b',
                        padding: 15,
                        usePointStyle: true,
                        font: { family: "'Inter', sans-serif", size: 11 }
                    } 
                },
                datalabels: {
                    color: '#fff',
                    font: { weight: 'bold' },
                    formatter: (value, ctx) => {
                        let sum = 0;
                        let dataArr = ctx.chart.data.datasets[0].data;
                        dataArr.map(data => sum += data);
                        return sum > 0 ? (value * 100 / sum).toFixed(1) + "%" : "";
                    }
                }
            }
        }
    });

    function updateDailyCharts(filteredSales) {
        const start = startDateInput.value;
        const end = endDateInput.value;
        const selectedMonth = filterMonthInput?.value || '';

        // Criar um mapa de todos os dias no intervalo para garantir que dias sem venda apareçam como 0
        const dailySalesMap = {};
        const dailyAttMap = {};

        // Filtra atendimentos do banco pelo período
        attendanceDb.forEach(att => {
            if (selectedMonth && !att.date.startsWith(selectedMonth)) return;
            if ((!start || att.date >= start) && (!end || att.date <= end)) {
                dailyAttMap[att.date] = (dailyAttMap[att.date] || 0) + parseInt(att.count);
            }
        });

        filteredSales.forEach(sale => {
            dailySalesMap[sale.date] = (dailySalesMap[sale.date] || 0) + parseFloat(sale.value);
        });

        // Ordenar as datas para os eixos
        const allDates = [...new Set([...Object.keys(dailySalesMap), ...Object.keys(dailyAttMap)])].sort();
        const labels = allDates.map(d => d.split('-').reverse().slice(0, 2).join('/')); // DD/MM

        if (attendanceDailyChart) {
            attendanceDailyChart.data.labels = labels;
            attendanceDailyChart.data.datasets[0].data = allDates.map(d => dailyAttMap[d] || 0);
            attendanceDailyChart.update();
        }

        if (salesDailyChart) {
            salesDailyChart.data.labels = labels;
            salesDailyChart.data.datasets[0].data = allDates.map(d => dailySalesMap[d] || 0);
            salesDailyChart.update();
        }
    }

    // LISTENERS EM TEMPO REAL PARA VENDAS E ATENDIMENTO (Movidos para DEPOIS da inicialização dos gráficos)
    // Mostra o loading para os gráficos do dashboard principal no início
    showChartLoading(salesChartLoading);
    showChartLoading(clientTypeChartLoading);
    showChartLoading(paymentMethodChartLoading);
    showChartLoading(attendanceDailyChartLoading);
    showChartLoading(salesDailyChartLoading);
    showChartLoading(revenueComparisonChartLoading);

    // Função para atualizar o painel
    function updateDashboard() {
        salesTableBody.innerHTML = '';
        let total = 0;
        const today = new Date().toISOString().split('T')[0];
        
        const selectedMonth = filterMonthInput?.value || ''; // Formato YYYY-MM
        const currentMonth = selectedMonth || today.slice(0, 7); 

        let dailyTotal = 0, dailyCount = 0;
        let monthlyTotal = 0, monthlyCount = 0;

        // Lógica de Ticket Médio (Processa todos os dados para os KPIs globais)
        sales.forEach(sale => {
            if (sale.date === today) {
                dailyTotal += parseFloat(sale.value || 0);
                dailyCount++;
            }
            if (sale.date.startsWith(currentMonth)) {
                monthlyTotal += parseFloat(sale.value || 0);
                monthlyCount++;
            }
        });

        const start = startDateInput.value;
        const end = endDateInput.value;
        const searchTerm = (salesSearch?.value || '').toLowerCase().trim();
        const sellerFilterValue = document.getElementById('filterSeller')?.value;
        const userFilterValue = document.getElementById('filterUser')?.value;

        // Filtrar vendas por período
        const filteredSales = sales.filter(sale => {
            if (selectedMonth && !sale.date.startsWith(selectedMonth)) return false;
            if (start && sale.date < start) return false;
            if (end && sale.date > end) return false;
            if (sellerFilterValue && sale.seller !== sellerFilterValue) return false;
            if (userFilterValue && sale.userId !== userFilterValue) return false;
            
            if (searchTerm) {
                const searchableText = [
                    sale.product, sale.patientName, sale.seller, sale.clientType, sale.paymentMethod, sale.doctor, 
                    sale.date.split('-').reverse().join('/')
                ].join(' ').toLowerCase();
                return searchTerm.split(/\s+/).every(word => searchableText.includes(word));
            }
            return true;
        });

        // Soma o total do período filtrado antes de paginar
        total = filteredSales.reduce((acc, sale) => acc + parseFloat(sale.value || 0), 0);

        // Lógica de Paginação (Correção: Fatiar os dados para exibição)
        const totalPages = getTotalPages(filteredSales);
        if (currentPage > totalPages) currentPage = totalPages;
        const startIndex = (currentPage - 1) * rowsPerPage;
        const paginatedSales = filteredSales.slice(startIndex, startIndex + rowsPerPage);

        // Atualizar UI de Paginação
        if (pageIndicator) pageIndicator.innerText = `Página ${currentPage} de ${totalPages}`;
        if (prevPageBtn) prevPageBtn.disabled = currentPage === 1;
        if (nextPageBtn) nextPageBtn.disabled = currentPage === totalPages;

        // Renderizar apenas as vendas da página atual
        paginatedSales.forEach((sale) => {
            // Formatar data para exibição (AAAA-MM-DD para DD/MM/AAAA)
            const displayDate = sale.date.split('-').reverse().join('/');

            // Busca o nome de quem lançou baseado no userId da venda
            const launcher = users.find(u => u.id === sale.userId);
            const launcherName = launcher ? launcher.username : 'Sistema';

            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${displayDate}</td>
                <td>${sale.product}</td>
                <td>${sale.patientName || '-'}</td>
                <td>${sale.seller}</td>
                <td>${sale.clientType}</td>
                <td>${sale.paymentMethod || '-'}</td>
                <td>${sale.doctor || '-'}</td>
                <td>${launcherName}</td>
                <td>R$ ${parseFloat(sale.shipping || 0).toFixed(2)}</td>
                <td><strong>R$ ${parseFloat(sale.value || 0).toFixed(2)}</strong></td>
                <td class="actions-cell">
                    <button class="btn-edit" onclick="window.editSale('${sale.id}')" title="Editar">
                        <span class="btn-icon">✏️</span>
                    </button>
                    <button class="btn-delete" onclick="window.deleteSale('${sale.id}')" title="Excluir">
                        <span class="btn-icon">🗑️</span>
                    </button>
                </td>
            `;
            salesTableBody.appendChild(row);
        });

        if (filteredSales.length === 0) {
            salesTableBody.innerHTML = `<tr><td colspan="11" style="text-align:center; padding: 2rem; color: var(--text-muted);">Nenhuma venda encontrada para este período.</td></tr>`;
        }
        
        const fmtdTotal = formatKPIValue(total);
        totalSalesEl.innerText = fmtdTotal.formatted;
        totalSalesEl.title = fmtdTotal.title;
        
        countSalesEl.innerText = filteredSales.length.toLocaleString('pt-BR');

        // Lógica da Meta Diária
        const goalPercent = Math.min((dailyTotal / dailyGoal) * 100, 100).toFixed(1);
        dailyGoalProgressEl.innerText = `${goalPercent}% (R$ ${dailyTotal.toFixed(2)})`;
        
        if (goalBar) {
            goalBar.style.width = `${goalPercent}%`;
        }
        
        const metaCard = document.getElementById('meta-card');
        if (dailyTotal >= dailyGoal) {
            metaCard.classList.add('meta-reached');
            if (!goalReachedNotified) {
                triggerCelebration(dailyGoal);
                goalReachedNotified = true;
            }
        } else {
            metaCard.classList.remove('meta-reached');
            goalReachedNotified = false;
        }

        // Atualizar KPIs de Ticket Médio
        const fmtdTicketDay = formatKPIValue(dailyCount > 0 ? (dailyTotal / dailyCount) : 0);
        avgTicketDayEl.innerText = fmtdTicketDay.formatted;
        avgTicketDayEl.title = fmtdTicketDay.title;

        const fmtdTicketMonth = formatKPIValue(monthlyCount > 0 ? (monthlyTotal / monthlyCount) : 0);
        avgTicketMonthEl.innerText = fmtdTicketMonth.formatted;
        avgTicketMonthEl.title = fmtdTicketMonth.title;

        // Somar atendimentos do período filtrado (Corrigido para respeitar o mês selecionado)
        const periodAttendance = attendanceDb
            .filter(a => {
                if (selectedMonth && !a.date.startsWith(selectedMonth)) return false;
                if (start && a.date < start) return false;
                if (end && a.date > end) return false;
                return true;
            })
            .reduce((acc, curr) => acc + (parseInt(curr.count) || 0), 0);

        totalAttendanceInput.value = periodAttendance;
        const conversion = periodAttendance > 0 ? ((filteredSales.length / periodAttendance) * 100).toFixed(1) : 0;
        conversionRateEl.innerText = `${conversion}%`;

        // --- Lógica de Rankings (Top Clientes e Médicos) ---
        const patientRanking = {};
        const doctorRanking = {};
        const ignoredDoctors = ['Amanda Santos', 'Ueldon Lopes', 'Jones Machado'];

        filteredSales.forEach(sale => {
            if (sale.patientName && sale.patientName.trim() !== '' && sale.patientName !== '-') {
                patientRanking[sale.patientName] = (patientRanking[sale.patientName] || 0) + parseFloat(sale.value || 0);
            }
            const docName = sale.doctor ? sale.doctor.trim() : '';
            if (docName !== '' && docName !== '-' && !ignoredDoctors.some(d => d.toLowerCase() === docName.toLowerCase())) {
                doctorRanking[docName] = (doctorRanking[docName] || 0) + parseFloat(sale.value || 0);
            }
        });

        const topPatients = Object.entries(patientRanking).sort((a, b) => b[1] - a[1]).slice(0, 10);
        const topDoctors = Object.entries(doctorRanking).sort((a, b) => b[1] - a[1]).slice(0, 10);

        renderRankingList('topPatientsList', topPatients);
        renderRankingList('topDoctorsList', topDoctors);

        // Atualizar Dados do Gráfico
        updateChart(filteredSales);
        updateDailyCharts(filteredSales);

        // Atualizar Gráfico de Desempenho Individual
        if (userPerformanceChart && currentUser) {
            const last7Days = [];
            for (let i = 6; i >= 0; i--) {
                const d = new Date();
                d.setDate(d.getDate() - i);
                last7Days.push(d.toISOString().split('T')[0]);
            }

            const userSales = sales.filter(s => s.seller === currentUser.username);
            const dataValues = last7Days.map(day => {
                return userSales
                    .filter(s => s.date === day)
                    .reduce((sum, s) => sum + parseFloat(s.value || 0), 0);
            });

            userPerformanceChart.data.labels = last7Days.map(day => {
                const [y, m, d] = day.split('-');
                return `${d}/${m}`;
            });
            userPerformanceChart.data.datasets[0].data = dataValues;
            userPerformanceChart.update();
            hideChartLoading(userPerformanceChartLoading); // Esconde o loading após a atualização
        }

        // Atualizar KPIs Pessoais no Perfil
        if (currentUser) {
            // Filtra as vendas globais onde o nome do vendedor corresponde ao nome do perfil atual
            const userSales = sales.filter(s => s.seller === currentUser.username);
            
            const userMonthlyTotal = userSales
                .filter(s => s.date.startsWith(currentMonth))
                .reduce((sum, s) => sum + parseFloat(s.value || 0), 0);

            const userSalesCountEl = document.getElementById('user-sales-count');
            const userMonthTotalEl = document.getElementById('user-month-total');
            const userGoalBar = document.getElementById('user-goal-bar');
            const userGoalPercentEl = document.getElementById('user-goal-percent');

            if (userSalesCountEl) userSalesCountEl.innerText = userSales.length;
            if (userMonthTotalEl) userMonthTotalEl.innerText = `R$ ${userMonthlyTotal.toFixed(2)}`;

            const personalGoal = currentUser.personalGoal || 0;
            if (personalGoal > 0) {
                const percent = Math.min((userMonthlyTotal / personalGoal) * 100, 100).toFixed(1);
                if (userGoalBar) userGoalBar.style.width = `${percent}%`;
                if (userGoalPercentEl) userGoalPercentEl.innerText = `${percent}% da meta de R$ ${personalGoal.toLocaleString('pt-BR')}`;
            } else {
                if (userGoalBar) userGoalBar.style.width = '0%';
                if (userGoalPercentEl) userGoalPercentEl.innerText = 'Defina sua meta mensal abaixo';
            }
        }
    }

    // Função auxiliar para renderizar rankings de texto/valor
    function renderRankingList(elementId, data) {
        const listEl = document.getElementById(elementId);
        if (!listEl) return;

        if (data.length === 0) {
            listEl.innerHTML = '<li class="ranking-empty">Nenhum dado no período</li>';
            return;
        }

        listEl.innerHTML = data.map(([name, value], index) => `
            <li class="ranking-item">
                <span class="ranking-pos">${index + 1}º</span>
                <span class="ranking-name" title="${name}">${name}</span>
                <span class="ranking-val">R$ ${value.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
            </li>
        `).join('');
    }

    function triggerCelebration(goalValue) {
        const overlay = document.getElementById('celebration-overlay');
        const content = overlay.querySelector('.celebration-content');
        if (content) {
            content.innerHTML = `
                <h1>🎉META ATINGIDA! 🎉</h1>
                <p>Parabéns equipe! Batemos a meta do dia.</p>
                <p style="font-size: 1.2rem; margin-top: 1rem; font-weight: 500;">Foco no resultado final! Vamos pra cima!!</p>
            `;
        }
        overlay.classList.add('active');
        showToast(`🚀 PARABÉNS! A meta de R$ ${goalValue.toLocaleString('pt-BR')} foi atingida!`, 'success');
        
        // Remove o overlay após 5 segundos
        setTimeout(() => {
            overlay.classList.remove('active');
        }, 5000);
    }

    function updateChart(dataToChart) {
        const now = new Date();
        const currentMonthStr = now.toISOString().slice(0, 7);
        const lastMonthDate = new Date(now.getFullYear(), now.getMonth() - 1, 1);
        const lastMonthStr = lastMonthDate.toISOString().slice(0, 7);

        // Identificar vendedores que tiveram vendas no mês atual ou anterior
        const sellers = [...new Set(
            sales.filter(s => (s.date.startsWith(currentMonthStr) || s.date.startsWith(lastMonthStr)))
                 .map(s => s.seller)
        )];

        // Calcular totais por vendedor para cada mês
        const currentMonthValues = sellers.map(seller => {
            return sales
                .filter(s => s.seller === seller && s.date.startsWith(currentMonthStr))
                .reduce((sum, s) => sum + parseFloat(s.value || 0), 0);
        });

        const lastMonthValues = sellers.map(seller => {
            return sales
                .filter(s => s.seller === seller && s.date.startsWith(lastMonthStr))
                .reduce((sum, s) => sum + parseFloat(s.value || 0), 0);
        });

        // Calcular variação global para a legenda principal
        const totalCurrent = currentMonthValues.reduce((a, b) => a + b, 0);
        const totalLast = lastMonthValues.reduce((a, b) => a + b, 0);
        let globalVar = "";
        if (totalLast > 0) {
            const diff = ((totalCurrent - totalLast) / totalLast) * 100;
            globalVar = ` (${diff >= 0 ? '+' : ''}${diff.toFixed(1)}%)`;
        }

        // Criar labels individuais para cada vendedor com sua variação
        const labelsWithVariation = sellers.map((seller, i) => {
            const current = currentMonthValues[i];
            const last = lastMonthValues[i];
            if (last > 0) {
                const diff = ((current - last) / last) * 100;
                return `${seller} (${diff >= 0 ? '+' : ''}${diff.toFixed(1)}%)`;
            }
            return current > 0 ? `${seller} (Novo)` : seller;
        });

        if (salesChart) {
            salesChart.data.labels = labelsWithVariation;
            salesChart.data.datasets[0].label = `Mês Atual${globalVar} (R$)`;
            salesChart.data.datasets[0].data = currentMonthValues;
            salesChart.data.datasets[1].data = lastMonthValues;
            salesChart.update();
        }

        // Gráfico de Pizza (Tipo de Cliente)
        const totalsByClientType = dataToChart.reduce((acc, sale) => {
            acc[sale.clientType] = (acc[sale.clientType] || 0) + parseFloat(sale.value || 0);
            return acc;
        }, {});

        if (clientTypeChart) {
            clientTypeChart.data.labels = Object.keys(totalsByClientType);
            clientTypeChart.data.datasets[0].data = Object.values(totalsByClientType);
            clientTypeChart.update();
        }

        // Gráfico de Forma de Pagamento
        const totalsByPaymentMethod = dataToChart.reduce((acc, sale) => {
            const method = sale.paymentMethod || 'Não Informado';
            acc[method] = (acc[method] || 0) + parseFloat(sale.value || 0);
            return acc;
        }, {});

        if (paymentMethodChart) {
            paymentMethodChart.data.labels = Object.keys(totalsByPaymentMethod);
            paymentMethodChart.data.datasets[0].data = Object.values(totalsByPaymentMethod);
            paymentMethodChart.update();
        }

        // Gráfico de Faturamento vs Frete
        let totalShipping = 0;
        let totalProducts = 0;

        dataToChart.forEach(sale => {
            const shipping = parseFloat(sale.shipping || 0);
            totalShipping += shipping;
            totalProducts += (parseFloat(sale.value || 0) - shipping);
        });

        if (revenueComparisonChart) {
            revenueComparisonChart.data.datasets[0].data = [totalProducts, totalShipping];
            revenueComparisonChart.update();
        }
    }

    // Função para renderizar a tabela de itens temporários
    function renderItemsList() {
        itemsListBody.innerHTML = '';
        let itemsSubtotal = 0;
        
        currentSaleItems.forEach((item, index) => {
            const subtotal = item.qty * item.price;
            itemsSubtotal += subtotal;
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${item.name}</td>
                <td>${item.qty}x</td>
                <td>R$ ${subtotal.toFixed(2)}</td>
                <td><button type="button" class="btn-remove-item" onclick="window.removeItemFromSale(${index})">✕</button></td>
            `;
            itemsListBody.appendChild(row);
        });

        const shippingValue = parseFloat(shippingInput?.value || 0);
        const totalWithShipping = itemsSubtotal + shippingValue;

        itemsTable.style.display = currentSaleItems.length > 0 ? 'table' : 'none';
        totalValueInput.value = totalWithShipping.toFixed(2);
    }

    // Adiciona listener para recalcular o total quando o frete mudar
    if (shippingInput) {
        shippingInput.addEventListener('input', renderItemsList);
    }

    btnAddItem.addEventListener('click', () => {
        const name = itemNameInput.value.trim();
        const qty = parseInt(itemQtyInput.value) || 0;
        const price = parseFloat(itemPriceInput.value) || 0;

        if (name && qty > 0 && price > 0) {
            currentSaleItems.push({ name, qty, price });
            itemNameInput.value = '';
            itemQtyInput.value = '';
            itemPriceInput.value = '';
            renderItemsList();
        } else {
            showToast('Preencha os dados do produto corretamente', 'error');
        }
    });

    window.removeItemFromSale = (index) => {
        currentSaleItems.splice(index, 1);
        renderItemsList();
    };

    // Adicionar venda
    salesForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        if (currentSaleItems.length === 0) {
            showToast('Adicione pelo menos um produto à venda', 'error');
            return;
        }

        try {
            const editId = editIndexInput.value;
            
            // Criar resumo dos produtos para manter compatibilidade com tabelas existentes
            const productSummary = currentSaleItems.map(i => `${i.qty}x ${i.name}`).join(', ');

            const newSale = {
                product: productSummary, // Texto para visualização rápida
                items: currentSaleItems,  // Array detalhado
                patientName: document.getElementById('patientName').value,
                value: parseFloat(totalValueInput.value) || 0,
                shipping: parseFloat(shippingInput.value) || 0,
                seller: document.getElementById('seller').value,
                date: saleDateInput.value,
                clientType: document.getElementById('clientType').value,
                paymentMethod: document.getElementById('paymentMethod').value,
                doctor: document.getElementById('doctor').value,
                userId: currentUser ? currentUser.uid : null,
                createdAt: new Date().toISOString()
            };

            if (editId === "-1") {
                await addDoc(collection(db, "sales"), newSale);
            } else {
                await updateDoc(doc(db, "sales", editId), newSale);
                editIndexInput.value = "-1";
                btnSubmitForm.innerText = "Registrar Venda";
            }

            showToast(editId === "-1" ? 'Venda registrada!' : 'Lançamento atualizado!');
            salesForm.reset();
            currentSaleItems = [];
            renderItemsList();
            saleDateInput.value = new Date().toISOString().split('T')[0];
            if (currentUser) document.getElementById('seller').value = currentUser.username;
        } catch (error) {
            showToast('Erro ao Salvar Venda: ' + error.message, 'error');
        }
    });

    // Registrar Atendimento (Fluxo)
    attendanceForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        try {
            const date = attDateInput.value;
            const count = attCountInput.value;

            const existing = attendanceDb.find(a => a.date === date);
            if (existing) {
                await updateDoc(doc(db, "attendance", existing.id), { 
                    count,
                    updatedBy: currentUser ? currentUser.uid : null 
                });
            } else {
                await addDoc(collection(db, "attendance"), { 
                    date, 
                    count,
                    userId: currentUser ? currentUser.uid : null,
                    createdAt: new Date().toISOString()
                });
            }

            showToast('Fluxo de atendimento salvo com sucesso!');
        } catch (error) {
            showToast('Erro ao Salvar Fluxo: ' + error.message, 'error');
        }
    });

    // Controles de Paginação
    if (prevPageBtn) {
        prevPageBtn.addEventListener('click', () => {
            if (currentPage > 1) {
                currentPage--;
                updateDashboard();
            }
        });
    }

    if (nextPageBtn) {
        nextPageBtn.addEventListener('click', () => {
            if (!nextPageBtn.disabled) {
                currentPage++;
                updateDashboard();
            }
        });
    }

    // Listener para o campo de busca inteligente (filtra enquanto digita)
    if (salesSearch) {
        salesSearch.addEventListener('input', () => {
            currentPage = 1; // Volta para a primeira página ao buscar
            updateDashboard();
        });
    }

    btnFilter.addEventListener('click', () => {
        currentPage = 1; // Volta para a primeira página ao filtrar
        updateDashboard();
    });
    
    btnClearFilter.addEventListener('click', () => {
        startDateInput.value = '';
        endDateInput.value = '';
        if (filterMonthInput) filterMonthInput.value = '';
        if (document.getElementById('filterSeller')) document.getElementById('filterSeller').value = '';
        if (document.getElementById('filterUser')) document.getElementById('filterUser').value = '';
        currentPage = 1;
        updateDashboard();
    });

    window.deleteSale = async (id) => {
        if(confirm('Deseja excluir este lançamento?')) {
            try {
                await deleteDoc(doc(db, "sales", id));
                showToast('Lançamento excluído!');
            } catch (error) {
                showToast('Erro ao Excluir: ' + error.message, 'error');
            }
        }
    };

    window.editSale = (id) => {
        const sale = sales.find(s => s.id === id);
        if (!sale) return;

        // Preencher formulário e salvar o ID do Firestore no campo oculto
        document.getElementById('patientName').value = sale.patientName || '';
        document.getElementById('value').value = sale.value;
        if (shippingInput) shippingInput.value = sale.shipping || 0;
        document.getElementById('seller').value = sale.seller;
        document.getElementById('saleDate').value = sale.date;
        document.getElementById('clientType').value = sale.clientType;
        if (document.getElementById('paymentMethod')) document.getElementById('paymentMethod').value = sale.paymentMethod || '';
        document.getElementById('doctor').value = sale.doctor || '';
        
        // Preencher itens da venda se existirem
        currentSaleItems = sale.items || [
            { name: sale.product, qty: 1, price: sale.value }
        ];
        renderItemsList();

        editIndexInput.value = sale.id;
        btnSubmitForm.innerText = "Atualizar Lançamento";

        // Mudar para a aba de lançamento
        const entryNavLink = document.querySelector('[data-target="entry-view"]');
        entryNavLink.click();
    };

    // --- EFEITOS INTERATIVOS FUTURISTAS (RIPPLE EFFECT) ---
    function createRipple(event) {
        const button = event.currentTarget;
        const circle = document.createElement("span");
        const diameter = Math.max(button.clientWidth, button.clientHeight);
        const radius = diameter / 2;

        circle.style.width = circle.style.height = `${diameter}px`;
        circle.style.left = `${event.clientX - button.getBoundingClientRect().left - radius}px`;
        circle.style.top = `${event.clientY - button.getBoundingClientRect().top - radius}px`;
        circle.classList.add("ripple");

        const ripple = button.getElementsByClassName("ripple")[0];
        if (ripple) { ripple.remove(); }
        button.appendChild(circle);
    }

    // Aplica o efeito de ripple em todos os botões do projeto
    document.body.addEventListener('click', (e) => {
        if (e.target.tagName === 'BUTTON' || e.target.closest('button') || e.target.classList.contains('btn-auth')) {
            createRipple(e);
        }
    });
}); // FIM DO DOMContentLoaded

// --- FIM DOS EFEITOS --
